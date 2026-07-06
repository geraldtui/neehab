/**
 * Every fixed phrase spoken during a session. Kept separate from
 * AppContext so both the app and the offline voice-clip generation script
 * (scripts/generate-voice.ts) can share a single source of truth.
 */

export const INTRO_TEXT = "Let's begin. Get ready for your first stretch.";
export const REST_TRANSITION_TEXT = "Rest now. Next up,";
export const SESSION_COMPLETE_TEXT = "Session complete.";

export const PRAISE = [
  "Nice work.",
  "Beautiful.",
  "Well done.",
  "Stay with it.",
  "That's it.",
  "Great control.",
  "Keep breathing.",
];

export const DONE_MESSAGES = [
  "Every session is progress. Your knees thank you.",
  "Consistency is the real work — and you showed up.",
  "Strong and steady. That's how knees rebuild.",
  "One more day of showing up for yourself.",
];
