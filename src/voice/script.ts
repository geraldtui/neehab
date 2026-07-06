/**
 * The full manifest of spoken voice clips the app needs. Every phrase
 * actually spoken at runtime is composed by concatenating one or more of
 * these clip ids (see `src/voice/player.ts` and the speech call sites in
 * `src/context/AppContext.tsx`).
 *
 * This module has no "use client"/React dependency on purpose — it's
 * imported both by the app and by the Node-based generation script
 * (scripts/generate-voice.ts) that pre-renders each line with a TTS API.
 */
import { STRETCHES } from "@/data/stretches";
import {
  DONE_MESSAGES,
  INTRO_TEXT,
  PRAISE,
  REST_TRANSITION_TEXT,
  SESSION_COMPLETE_TEXT,
} from "@/data/phrases";

export interface VoiceLine {
  id: string;
  text: string;
}

// Matches the min/max/step bounds in AppContext's adjustValue().
const HOLD_VALUES = Array.from({ length: 18 }, (_, i) => 5 + i * 5); // 5,10,...,90
const REPS_VALUES = Array.from({ length: 29 }, (_, i) => 2 + i); // 2,3,...,30
const MAX_SETS = 4; // matches adjustSets()'s max
const MAX_SPOKEN_NUMBER = 30; // covers rep counting (up to 30) and 3-2-1 countdowns

export const INTRO_CLIP_ID = "intro";
export const REST_TRANSITION_CLIP_ID = "rest-transition";
export const SESSION_COMPLETE_CLIP_ID = "session-complete";

export function nameClipId(stretchId: string): string {
  return `name-${stretchId}`;
}

export function instructionClipId(stretchId: string): string {
  return `instruction-${stretchId}`;
}

export function setComboClipId(setNo: number, sets: number): string {
  return `set-${setNo}-of-${sets}`;
}

export function holdCueClipId(value: number): string {
  return `hold-cue-${value}`;
}

export function repsCueClipId(value: number): string {
  return `reps-cue-${value}`;
}

export function praiseClipId(index: number): string {
  return `praise-${index}`;
}

export function doneClipId(index: number): string {
  return `done-${index}`;
}

export function numberClipId(n: number): string {
  return `number-${n}`;
}

/** Enumerates every clip that needs to be pre-rendered by the TTS generator. */
export function buildVoiceScript(): VoiceLine[] {
  const lines: VoiceLine[] = [
    { id: INTRO_CLIP_ID, text: INTRO_TEXT },
    { id: REST_TRANSITION_CLIP_ID, text: REST_TRANSITION_TEXT },
    { id: SESSION_COMPLETE_CLIP_ID, text: SESSION_COMPLETE_TEXT },
  ];

  STRETCHES.forEach((s) => {
    lines.push({ id: nameClipId(s.id), text: `${s.name}.` });
    lines.push({ id: instructionClipId(s.id), text: s.instruction });
  });

  for (let sets = 2; sets <= MAX_SETS; sets++) {
    for (let setNo = 1; setNo <= sets; setNo++) {
      lines.push({ id: setComboClipId(setNo, sets), text: `Set ${setNo} of ${sets}.` });
    }
  }

  HOLD_VALUES.forEach((v) =>
    lines.push({ id: holdCueClipId(v), text: `Hold for ${v} seconds.` }),
  );
  REPS_VALUES.forEach((v) => lines.push({ id: repsCueClipId(v), text: `${v} reps.` }));

  PRAISE.forEach((text, i) => lines.push({ id: praiseClipId(i), text }));
  DONE_MESSAGES.forEach((text, i) => lines.push({ id: doneClipId(i), text }));

  for (let n = 1; n <= MAX_SPOKEN_NUMBER; n++) {
    lines.push({ id: numberClipId(n), text: String(n) });
  }

  return lines;
}
