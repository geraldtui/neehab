/**
 * One-time (well, re-run-when-vocabulary-changes) script that pre-renders
 * every voice line in `src/voice/script.ts` into an mp3 using OpenAI's TTS
 * API, and writes them to `public/voice/<id>.mp3`.
 *
 * The app itself never calls OpenAI — it just plays these static files (see
 * `src/voice/player.ts`), so there's no API key, cost, or network
 * dependency at runtime.
 *
 * Requests are throttled to stay under your account's requests-per-minute
 * limit for the model, and automatically retried (with backoff) on 429s —
 * new OpenAI accounts start on fairly low rate-limit tiers, so this is
 * expected to take a while the first time you run it.
 *
 * Usage (reads OPENAI_API_KEY from .env.local if present, or the shell env):
 *   npm run voice:generate
 *   npm run voice:generate -- --force              (regenerate everything)
 *   npm run voice:generate -- --voice=shimmer
 *   VOICE_GEN_RPM=10 npm run voice:generate         (match your account's rate limit)
 *   VOICE_GEN_MODEL=gpt-4o-mini-tts npm run voice:generate  (more expressive, lower daily quota)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { buildVoiceScript, type VoiceLine } from "../src/voice/script";

// This script runs standalone via `tsx`, outside Next.js's runtime, so
// `.env.local` isn't auto-loaded the way it is for `next dev`/`next build`.
// Load it (and `.env` as a fallback) ourselves.
for (const envFile of [".env.local", ".env"]) {
  if (existsSync(path.join(process.cwd(), envFile))) {
    process.loadEnvFile(envFile);
  }
}

const OUTPUT_DIR = path.join(process.cwd(), "public", "voice");
// tts-1 has a much more permissive Tier 1 daily quota than gpt-4o-mini-tts,
// at the cost of not supporting free-form delivery `instructions` and having
// a smaller, less expressive voice set. Override with
// VOICE_GEN_MODEL=gpt-4o-mini-tts once your account reaches a higher tier.
const MODEL = process.env.VOICE_GEN_MODEL ?? "tts-1";
const SUPPORTS_INSTRUCTIONS = MODEL === "gpt-4o-mini-tts";
const DEFAULT_VOICE = SUPPORTS_INSTRUCTIONS ? "sage" : "nova";

// New OpenAI accounts are commonly capped at 10 requests/min for this model.
// Stay comfortably under whatever limit applies; override with env var once
// your account's tier increases.
const REQUESTS_PER_MINUTE = Number(process.env.VOICE_GEN_RPM ?? 8);
const MIN_INTERVAL_MS = Math.ceil(60_000 / REQUESTS_PER_MINUTE);
// Some accounts are limited to a small requests-PER-DAY bucket (e.g. 50/day)
// for this model, which drains almost instantly and then refills one slot
// roughly every ~29 minutes. Rather than fail, we honor the server's
// Retry-After and just wait — so a single run can take a while (up to ~2
// days for a from-scratch generation) but will steadily make progress
// unattended. Safe to Ctrl+C and resume later; completed files are skipped.
const MAX_RETRIES = 200;

// Steers the model's delivery — gpt-4o-mini-tts supports free-form style
// instructions in addition to picking a base voice.
const VOICE_INSTRUCTIONS =
  "Speak like a warm, calm, encouraging physical therapist gently guiding a " +
  "patient through knee rehab exercises. Unhurried pace, reassuring and " +
  "steady tone, clear diction. Not overly energetic or performative.";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseArgs() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const voiceArg = args.find((a) => a.startsWith("--voice="));
  const voice = voiceArg ? voiceArg.split("=")[1] : DEFAULT_VOICE;
  return { force, voice };
}

class RateLimitError extends Error {
  retryAfterMs: number | null;
  constructor(message: string, retryAfterMs: number | null) {
    super(message);
    this.retryAfterMs = retryAfterMs;
  }
}

function parseRetryAfterMs(headerValue: string | null, body: string): number | null {
  if (headerValue) {
    const seconds = Number(headerValue);
    if (!Number.isNaN(seconds)) return Math.ceil(seconds * 1000);
  }
  const match = body.match(/try again in ([\d.]+)s/i);
  if (match) return Math.ceil(parseFloat(match[1]) * 1000);
  return null;
}

async function generateClip(apiKey: string, voice: string, text: string): Promise<Buffer> {
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      voice,
      input: text,
      ...(SUPPORTS_INSTRUCTIONS ? { instructions: VOICE_INSTRUCTIONS } : {}),
      response_format: "mp3",
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (res.status === 429) {
      const retryAfterMs = parseRetryAfterMs(res.headers.get("retry-after"), body);
      throw new RateLimitError(`OpenAI TTS rate limited (429): ${body}`, retryAfterMs);
    }
    throw new Error(`OpenAI TTS request failed (${res.status}): ${body}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function generateClipWithRetry(apiKey: string, voice: string, line: VoiceLine): Promise<Buffer> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await generateClip(apiKey, voice, line.text);
    } catch (err) {
      const isRateLimit = err instanceof RateLimitError;
      if (!isRateLimit || attempt >= MAX_RETRIES) throw err;
      const backoff = Math.min(30_000, 1_500 * 2 ** attempt);
      const delay = err.retryAfterMs ?? backoff;
      console.warn(
        `\n  [${line.id}] rate limited, retrying in ${(delay / 1000).toFixed(1)}s ` +
          `(attempt ${attempt + 1}/${MAX_RETRIES})...`,
      );
      await sleep(delay);
    }
  }
}

async function main() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error(
      "Missing OPENAI_API_KEY. Add it to .env.local, or run e.g.:\n" +
        "  OPENAI_API_KEY=sk-... npm run voice:generate\n",
    );
    process.exit(1);
  }

  const { force, voice } = parseArgs();
  const lines = buildVoiceScript();
  await mkdir(OUTPUT_DIR, { recursive: true });

  const pending = lines.filter(
    (line) => force || !existsSync(path.join(OUTPUT_DIR, `${line.id}.mp3`)),
  );

  const etaMin = ((pending.length * MIN_INTERVAL_MS) / 60_000).toFixed(1);
  console.log(
    `Voice script has ${lines.length} lines; ${pending.length} need generating ` +
      `(voice="${voice}", model="${MODEL}", throttled to ~${REQUESTS_PER_MINUTE}/min, ` +
      `est. ${etaMin} min).`,
  );

  let done = 0;
  let failed = 0;
  for (const line of pending) {
    const start = Date.now();
    try {
      const audio = await generateClipWithRetry(apiKey, voice, line);
      await writeFile(path.join(OUTPUT_DIR, `${line.id}.mp3`), audio);
      done++;
      process.stdout.write(`\r  generated ${done}/${pending.length} (failed: ${failed})`);
    } catch (err) {
      failed++;
      console.error(`\nFailed on "${line.id}" ("${line.text}"):`, err);
    }
    const elapsed = Date.now() - start;
    if (elapsed < MIN_INTERVAL_MS) await sleep(MIN_INTERVAL_MS - elapsed);
  }

  console.log(
    `\nDone. ${done} generated, ${failed} failed, ${lines.length - pending.length} already existed.`,
  );
  if (failed > 0) process.exit(1);
}

main();
