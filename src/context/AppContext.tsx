"use client";

/* eslint-disable react-hooks/purity --
 * Every function below (beginSession, tick, finishSession, etc.) is only ever
 * invoked from event handlers or a setInterval timer callback — never during
 * render — so reading the clock / random praise messages here is safe. The
 * lint rule can't statically prove that, since the functions are declared
 * inside the provider's render body (to close over refs/setters).
 */

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type {
  HistoryEntry,
  PlanItem,
  Preset,
  SessionSegment,
  SessionState,
  SessionSummary,
  SummaryNameDetail,
} from "@/types";
import { findStretch } from "@/data/stretches";
import { seedHistory } from "@/data/presets";
import { DONE_MESSAGES, PRAISE } from "@/data/phrases";
import { TIMING } from "@/lib/history";
import { keyOf } from "@/lib/date";
import { readStorage, writeStorage, STORAGE_KEYS } from "@/lib/storage";
import { useSyncedState } from "@/lib/useSyncedState";
import { voicePlayer } from "@/voice/player";
import {
  INTRO_CLIP_ID,
  REST_TRANSITION_CLIP_ID,
  SESSION_COMPLETE_CLIP_ID,
  doneClipId,
  holdCueClipId,
  instructionClipId,
  nameClipId,
  numberClipId,
  praiseClipId,
  repsCueClipId,
  setComboClipId,
} from "@/voice/script";

const { SECONDS_PER_REP, REST_SECONDS, PREP_SECONDS } = TIMING;

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

function buildSegments(plan: PlanItem[]): SessionSegment[] {
  const segs: SessionSegment[] = [];
  plan.forEach((p) => {
    const stretch = findStretch(p.id);
    if (!stretch) return;
    for (let k = 0; k < p.sets; k++) {
      segs.push({
        id: p.id,
        name: stretch.name,
        instruction: stretch.instruction,
        type: p.type,
        value: p.value,
        setNo: k + 1,
        sets: p.sets,
      });
    }
  });
  return segs;
}

interface AppContextValue {
  plan: PlanItem[];
  planName: string;
  history: HistoryEntry[];
  session: SessionState | null;
  summary: SessionSummary | null;
  voiceOn: boolean;
  toggleStretch: (id: string) => void;
  adjustValue: (id: string, dir: 1 | -1) => void;
  adjustSets: (id: string, dir: 1 | -1) => void;
  startPreset: (preset: Preset) => void;
  startSession: () => void;
  togglePause: () => void;
  skip: () => void;
  prevStretch: () => void;
  quitSession: () => void;
  toggleVoice: () => void;
  repeatSession: () => void;
  doneSummary: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [plan, setPlan, planRef] = useSyncedState<PlanItem[]>([]);
  const [planName, setPlanName, planNameRef] = useSyncedState<string>(
    "Custom session",
  );
  const [history, setHistory, historyRef] = useSyncedState<HistoryEntry[]>(() =>
    seedHistory(),
  );
  const [voiceOn, setVoiceOn, voiceOnRef] = useSyncedState<boolean>(true);
  const [session, setSession, sessionRef] = useSyncedState<SessionState | null>(
    null,
  );
  const [summary, setSummary] = useSyncedState<SessionSummary | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const skipFirstHistoryWrite = useRef(true);
  const skipFirstVoiceWrite = useRef(true);

  useEffect(() => {
    const stored = readStorage<HistoryEntry[] | null>(STORAGE_KEYS.history, null);
    if (stored && stored.length) setHistory(stored);
    const storedVoice = readStorage<boolean | null>(STORAGE_KEYS.voiceOn, null);
    if (storedVoice !== null) setVoiceOn(storedVoice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (skipFirstHistoryWrite.current) {
      skipFirstHistoryWrite.current = false;
      return;
    }
    writeStorage(STORAGE_KEYS.history, history);
  }, [history]);

  useEffect(() => {
    if (skipFirstVoiceWrite.current) {
      skipFirstVoiceWrite.current = false;
      return;
    }
    writeStorage(STORAGE_KEYS.voiceOn, voiceOn);
  }, [voiceOn]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      voicePlayer.stop();
    };
  }, []);

  function clearTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function playVoice(ids: string[], interrupt = true) {
    if (!voiceOnRef.current) return;
    voicePlayer.play(ids, interrupt);
  }

  function toggleStretch(id: string) {
    const existing = planRef.current.find((p) => p.id === id);
    if (existing) {
      setPlan(planRef.current.filter((p) => p.id !== id));
      return;
    }
    const stretch = findStretch(id);
    if (!stretch) return;
    setPlan([...planRef.current, { id, type: stretch.type, value: stretch.def, sets: 1 }]);
    setPlanName("Custom session");
  }

  function adjustValue(id: string, dir: 1 | -1) {
    setPlan(
      planRef.current.map((p) => {
        if (p.id !== id) return p;
        const step = p.type === "hold" ? 5 : 1;
        const min = p.type === "hold" ? 5 : 2;
        const max = p.type === "hold" ? 90 : 30;
        return { ...p, value: Math.max(min, Math.min(max, p.value + dir * step)) };
      }),
    );
  }

  function adjustSets(id: string, dir: 1 | -1) {
    setPlan(
      planRef.current.map((p) =>
        p.id === id ? { ...p, sets: Math.max(1, Math.min(4, p.sets + dir)) } : p,
      ),
    );
  }

  function beginSession(planItems: PlanItem[]) {
    if (!planItems.length) return;
    const segs = buildSegments(planItems);
    const next: SessionState = {
      segs,
      i: 0,
      phase: "prep",
      timeLeft: PREP_SECONDS,
      rep: 0,
      paused: false,
      startedAt: Date.now(),
    };
    setSession(next);
    router.push("/session");
    playVoice([INTRO_CLIP_ID]);
    clearTimer();
    timerRef.current = setInterval(() => tick(), 1000);
  }

  function startPreset(preset: Preset) {
    const planItems: PlanItem[] = preset.ids.map((id) => {
      const stretch = findStretch(id)!;
      return { id, type: stretch.type, value: stretch.def, sets: 1 };
    });
    setPlan(planItems);
    setPlanName(preset.name);
    beginSession(planItems);
  }

  function startSession() {
    beginSession(planRef.current);
  }

  function beginWork() {
    const s = sessionRef.current;
    if (!s) return;
    const seg = s.segs[s.i];
    const timeLeft = seg.type === "hold" ? seg.value : seg.value * SECONDS_PER_REP;
    const cueId = seg.type === "hold" ? holdCueClipId(seg.value) : repsCueClipId(seg.value);
    const ids = [nameClipId(seg.id)];
    if (seg.sets > 1) ids.push(setComboClipId(seg.setNo, seg.sets));
    ids.push(instructionClipId(seg.id), cueId);
    playVoice(ids);
    setSession({ ...s, phase: "work", timeLeft, rep: 0 });
  }

  function afterWork() {
    const s = sessionRef.current;
    if (!s) return;
    const nextIndex = s.i + 1;
    if (nextIndex >= s.segs.length) {
      finishSession();
      return;
    }
    const nextSeg = s.segs[nextIndex];
    playVoice([
      praiseClipId(randomIndex(PRAISE.length)),
      REST_TRANSITION_CLIP_ID,
      nameClipId(nextSeg.id),
    ]);
    setSession({ ...s, i: nextIndex, phase: "rest", timeLeft: REST_SECONDS });
  }

  function tick() {
    const s = sessionRef.current;
    if (!s || s.paused) return;
    const t = s.timeLeft - 1;

    if (s.phase === "prep") {
      if (t <= 0) {
        beginWork();
        return;
      }
      setSession({ ...s, timeLeft: t });
      return;
    }

    if (s.phase === "rest") {
      if (t <= 0) {
        beginWork();
        return;
      }
      if (t <= 3 && t > 0) playVoice([numberClipId(t)], false);
      setSession({ ...s, timeLeft: t });
      return;
    }

    const seg = s.segs[s.i];
    if (seg.type === "hold") {
      if (t <= 0) {
        afterWork();
        return;
      }
      if (t <= 3 && t > 0) playVoice([numberClipId(t)], false);
      setSession({ ...s, timeLeft: t });
    } else {
      const newRep = seg.value - Math.ceil(t / SECONDS_PER_REP);
      if (t <= 0) {
        playVoice([numberClipId(seg.value)], false);
        afterWork();
        return;
      }
      if (newRep > s.rep && newRep > 0) playVoice([numberClipId(newRep)], false);
      setSession({ ...s, timeLeft: t, rep: Math.max(0, newRep) });
    }
  }

  function togglePause() {
    const s = sessionRef.current;
    if (!s) return;
    const next = { ...s, paused: !s.paused };
    if (next.paused) voicePlayer.stop();
    setSession(next);
  }

  function skip() {
    const s = sessionRef.current;
    if (!s) return;
    if (s.phase === "prep") {
      beginWork();
      return;
    }
    const nextIndex = s.i + 1;
    if (nextIndex >= s.segs.length) {
      finishSession();
      return;
    }
    setSession({ ...s, i: nextIndex });
    beginWork();
  }

  function prevStretch() {
    if (sessionRef.current) beginWork();
  }

  function quitSession() {
    clearTimer();
    voicePlayer.stop();
    setSession(null);
    router.push("/");
  }

  function finishSession() {
    clearTimer();
    const s = sessionRef.current;
    if (!s) return;
    const plan = planRef.current;
    const planNameValue = planNameRef.current;
    const mins = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
    const uniqueIds = new Set(s.segs.map((g) => g.id));
    const names: SummaryNameDetail[] = plan.map((p) => {
      const stretch = findStretch(p.id)!;
      return {
        name: stretch.name,
        detail:
          p.type === "hold" ? `${p.value}s × ${p.sets}` : `${p.value} reps × ${p.sets}`,
      };
    });
    const doneIndex = randomIndex(DONE_MESSAGES.length);
    const encouragement = DONE_MESSAGES[doneIndex];
    const newSummary: SessionSummary = {
      minutes: mins,
      stretches: uniqueIds.size,
      sets: s.segs.length,
      names,
      name: planNameValue,
      encouragement,
    };
    const rec: HistoryEntry = {
      date: keyOf(new Date()),
      minutes: mins,
      stretches: newSummary.stretches,
      sets: s.segs.length,
      name: planNameValue,
    };
    playVoice([SESSION_COMPLETE_CLIP_ID, doneClipId(doneIndex)]);
    setSession(null);
    setSummary(newSummary);
    setHistory([...historyRef.current, rec]);
    router.push("/summary");
  }

  function toggleVoice() {
    const next = !voiceOnRef.current;
    if (!next) voicePlayer.stop();
    setVoiceOn(next);
  }

  function repeatSession() {
    beginSession(planRef.current);
  }

  function doneSummary() {
    setSummary(null);
    router.push("/");
  }

  const value: AppContextValue = {
    plan,
    planName,
    history,
    session,
    summary,
    voiceOn,
    toggleStretch,
    adjustValue,
    adjustSets,
    startPreset,
    startSession,
    togglePause,
    skip,
    prevStretch,
    quitSession,
    toggleVoice,
    repeatSession,
    doneSummary,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
