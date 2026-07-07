"use client";

/**
 * Plays pre-rendered voice clips (see `src/voice/script.ts` for the full
 * manifest and `scripts/generate-voice.ts` for how they're generated) back
 * to back, mimicking a single spoken sentence made of several short natural
 * phrases with a small pause between them.
 *
 * This intentionally replaces the old `SpeechSynthesisUtterance`-based
 * engine: instead of asking the browser's (often robotic, device-dependent)
 * built-in TTS to read raw text, the app now just plays static mp3 files.
 */

const VOICE_BASE_PATH = "/voice";
const GAP_MS = 130;

class VoiceQueuePlayer {
  private queue: string[] = [];
  private current: HTMLAudioElement | null = null;
  private advanceTimer: ReturnType<typeof setTimeout> | null = null;
  // Bumped on every stop()/interrupt. Lets async callbacks (ended/error/play
  // rejection) from an audio element that has since been abandoned detect
  // that they're stale and no-op, instead of scheduling a phantom advance()
  // that would fire mid-playback of whatever plays next and overlap it.
  private generation = 0;

  /**
   * Play a sequence of clip ids. When `interrupt` is true (the default for
   * full phrases), anything currently playing/queued is stopped first. When
   * false, the ids are appended after whatever is already playing — used
   * for the live rep/countdown numbers, which should never cut each other
   * off mid-session.
   */
  play(ids: string[], interrupt = true) {
    if (typeof window === "undefined" || ids.length === 0) return;
    if (interrupt) {
      this.stop();
      this.queue = [...ids];
      this.advance();
    } else {
      this.queue.push(...ids);
      if (!this.current) this.advance();
    }
  }

  stop() {
    this.generation++;
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
    if (this.current) {
      this.current.pause();
      this.current.src = "";
      this.current = null;
    }
    this.queue = [];
  }

  private advance() {
    const id = this.queue.shift();
    if (!id) {
      this.current = null;
      return;
    }
    const generation = this.generation;
    const isStale = () => generation !== this.generation;

    const audio = new Audio(`${VOICE_BASE_PATH}/${id}.mp3`);
    this.current = audio;
    const next = () => {
      if (isStale()) return;
      this.advanceTimer = setTimeout(() => this.advance(), GAP_MS);
    };
    audio.addEventListener("ended", next, { once: true });
    audio.addEventListener("error", () => {
      if (isStale()) return;
      // Clip missing (e.g. voice files haven't been generated yet) — skip it
      // rather than breaking the rest of the session's guidance.
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[voice] missing or unplayable clip: ${id}.mp3`);
      }
      next();
    }, { once: true });
    audio.play().catch(() => {
      if (isStale()) return;
      next();
    });
  }
}

export const voicePlayer = new VoiceQueuePlayer();
