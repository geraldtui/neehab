"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { TIMING } from "@/lib/history";
import { ProgressRing, RING_CIRCUMFERENCE } from "@/components/ProgressRing";
import { MovementFigure } from "@/components/MovementFigure";
import {
  CloseIcon,
  VoiceIcon,
  PrevIcon,
  PauseIcon,
  SkipIcon,
  PlayIcon,
} from "@/components/icons";

const { COUNTDOWN_SECONDS } = TIMING;

export default function SessionPage() {
  const router = useRouter();
  const {
    session,
    voiceOn,
    startCountdown,
    togglePause,
    skip,
    prevStretch,
    quitSession,
    toggleVoice,
  } = useApp();

  // Only guard against landing here directly with no active session (e.g. a
  // hard refresh). Deliberately empty deps: this must run once at mount and
  // never again, otherwise it races with the navigation that `finishSession`
  // / `quitSession` already trigger when they clear the session themselves.
  useEffect(() => {
    if (!session) router.replace("/");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!session) return null;

  const seg = session.segs[session.i];
  const isReady = session.phase === "ready";
  const isCountdown = session.phase === "countdown";
  const isWork = session.phase === "work";

  let frac = 0;
  if (isWork) {
    frac = seg.type === "hold" ? 1 - session.timeLeft / seg.value : session.rep / seg.value;
  } else if (isCountdown) {
    frac = 1 - session.timeLeft / COUNTDOWN_SECONDS;
  }
  const ringOffset = RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, frac)));

  const stepLabel = `Stretch ${Math.min(session.i + 1, session.segs.length)} of ${session.segs.length}`;
  const progressPct = Math.round(
    (session.i / session.segs.length) * 100 + (isWork ? frac * (100 / session.segs.length) : 0),
  );

  const phaseLabel = isReady
    ? "Get ready"
    : isCountdown
      ? "Starting…"
      : seg.sets > 1
        ? `Set ${seg.setNo} of ${seg.sets}`
        : seg.type === "hold"
          ? "Hold"
          : "Reps";
  const phaseColor = isReady || isCountdown ? "#f5a544" : "#9b7fd6";

  let bigValue: string;
  let bigUnit: string;
  if (isReady) {
    bigValue = String(seg.value);
    bigUnit = seg.type === "hold" ? "seconds to hold" : "target reps";
  } else if (isCountdown) {
    bigValue = String(session.timeLeft);
    bigUnit = "get ready";
  } else if (seg.type === "hold") {
    bigValue = String(session.timeLeft);
    bigUnit = "seconds";
  } else {
    bigValue = String(session.rep);
    bigUnit = `of ${seg.value} reps`;
  }

  return (
    <div
      className="flex-1 flex flex-col min-h-0 nh-animate-fade"
      style={{
        background: "radial-gradient(120% 60% at 50% 15%,#1a1330 0%,#08080b 60%)",
      }}
    >
      <div className="px-5 pt-5 md:px-[22px] max-w-[640px] mx-auto w-full flex items-center gap-3.5">
        <button
          onClick={quitSession}
          aria-label="Quit session"
          className="w-10 h-10 rounded-[13px] border border-white/[.09] bg-[rgba(20,15,30,.6)] flex items-center justify-center cursor-pointer flex-none"
        >
          <CloseIcon />
        </button>
        <div className="flex-1 h-[7px] rounded-[4px] bg-white/[.08] overflow-hidden">
          <div
            className="h-full rounded-[4px] transition-[width] duration-500 ease-out"
            style={{
              background: "linear-gradient(90deg,#a394fb,#7b46e8)",
              width: `${progressPct}%`,
            }}
          />
        </div>
        <button
          onClick={toggleVoice}
          aria-label={voiceOn ? "Mute voice guidance" : "Unmute voice guidance"}
          className="w-10 h-10 rounded-[13px] border border-white/[.09] bg-[rgba(20,15,30,.6)] flex items-center justify-center cursor-pointer flex-none"
        >
          <VoiceIcon on={voiceOn} />
        </button>
      </div>

      <div className="text-center mt-2.5 font-semibold text-xs tracking-[1.5px] uppercase text-[#9b7fd6]">
        {stepLabel}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-[30px]">
        <div
          className="font-bold text-[13px] tracking-[1px] uppercase mb-6 nh-animate-pulse"
          style={{ color: phaseColor }}
        >
          {phaseLabel}
        </div>

        {isReady ? (
          <div className="w-full max-w-[420px]">
            <MovementFigure stretchId={seg.id} variant="full" value={seg.value} sets={seg.sets} />
            <div
              className="font-medium text-[15px] leading-[1.65] text-[#a9a5b8] mt-4"
              style={{ textWrap: "pretty" }}
            >
              {seg.instruction}
            </div>
          </div>
        ) : (
          <>
            <ProgressRing offset={ringOffset} animate={isWork && !session.paused}>
              <div className="font-bold text-[66px] md:text-[72px] text-[#f6f2ff] leading-none font-display">
                {bigValue}
              </div>
              <div className="font-semibold text-[13px] tracking-[.5px] text-[#9b93ac] mt-2">
                {bigUnit}
              </div>
            </ProgressRing>

            <div className="font-bold text-2xl text-[#f0eef7] mt-[34px] text-center">
              {seg.name}
            </div>
            <div
              className="font-medium text-[14.5px] leading-[1.55] text-[#8f899e] mt-2.5 text-center max-w-[340px]"
              style={{ textWrap: "pretty" }}
            >
              {seg.instruction}
            </div>
          </>
        )}
      </div>

      <div className="px-10 pb-[calc(30px+env(safe-area-inset-bottom))] flex items-center justify-center gap-6">
        {!isReady && (
          <button
            onClick={prevStretch}
            aria-label="Restart current stretch"
            className="w-14 h-14 rounded-full border border-white/[.1] bg-[rgba(20,15,30,.6)] flex items-center justify-center cursor-pointer"
          >
            <PrevIcon />
          </button>
        )}

        {isReady ? (
          <button
            onClick={startCountdown}
            className="h-16 px-10 rounded-full border-none flex items-center justify-center gap-2.5 cursor-pointer font-bold text-base text-white"
            style={{
              background: "linear-gradient(135deg,#a394fb,#7b46e8)",
              boxShadow: "0 14px 34px -6px rgba(123,70,232,.7)",
            }}
          >
            <PlayIcon size={16} />
            Start
          </button>
        ) : (
          <button
            onClick={togglePause}
            aria-label={session.paused ? "Resume" : "Pause"}
            className="w-20 h-20 rounded-full border-none flex items-center justify-center cursor-pointer"
            style={{
              background: "linear-gradient(135deg,#a394fb,#7b46e8)",
              boxShadow: "0 14px 34px -6px rgba(123,70,232,.7)",
            }}
          >
            <PauseIcon paused={session.paused} />
          </button>
        )}

        <button
          onClick={skip}
          aria-label="Skip to next stretch"
          className="w-14 h-14 rounded-full border border-white/[.1] bg-[rgba(20,15,30,.6)] flex items-center justify-center cursor-pointer"
        >
          <SkipIcon />
        </button>
      </div>
    </div>
  );
}
