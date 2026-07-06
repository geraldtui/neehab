# Neehab

A voice-guided knee rehab / mobility app. Build a stretching session from a
library of moves (or pick a guided routine), follow along with a spoken,
timed walkthrough, and track your consistency over time.

This is a TypeScript port of an interactive prototype, rebuilt as a
production-shaped Next.js app.

## Stack

- **[Next.js](https://nextjs.org) (App Router)** + TypeScript
- **Tailwind CSS v4** for styling
- **Pre-rendered voice clips** for spoken session guidance (see [Voice
  guidance](#voice-guidance) below) — the app only ever plays static mp3
  files, no TTS API calls or keys at runtime
- **localStorage** for persisting session history/streak across reloads
  (everything else — the in-progress plan and active session — is
  intentionally in-memory only, matching the ephemeral nature of "what am I
  doing right now")

No backend/database — this is a fully client-side app.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build           # production build
npm run start           # run the production build
npm run lint             # eslint
npm run voice:generate   # (re)generate the spoken voice clips — see below
```

## App structure

| Route       | Screen                                                             |
| ----------- | ------------------------------------------------------------------- |
| `/`         | Home — greeting, guided routine presets, recent activity            |
| `/build`    | Session builder — filter the stretch library, tune reps/sets        |
| `/session`  | Active session — voice-guided timer with a progress ring            |
| `/summary`  | Post-session recap and stats                                        |
| `/history`  | Streaks, an activity heatmap, and a session log                     |

Code layout:

```
src/
  app/                # routes (App Router)
  components/         # presentational components (Sidebar, cards, icons, ...)
  context/AppContext.tsx  # app state machine: plan, session engine, history
  data/               # stretch library + guided routine presets
  lib/                # pure helpers (date formatting, streaks, heatmap, storage)
  types.ts            # shared domain types
```

`AppContext` lives above the router in the root layout, so the in-progress
plan and an active session survive client-side navigation between screens —
the same way the original single-page prototype behaved, just split across
real routes.

## Voice guidance

Session guidance used to be read aloud by the browser's built-in
`SpeechSynthesisUtterance` API, which sounds robotic and varies a lot by OS
and browser. Instead, the app now plays pre-rendered mp3 clips from
`public/voice/`:

- `src/voice/script.ts` is the single source of truth for every phrase the
  app can ever speak (stretch names/instructions, rep/hold cues, praise,
  countdown numbers, etc.) — it's a small, fully enumerable vocabulary
  (~120 clips), not free-form text.
- `src/voice/player.ts` is a tiny audio queue that plays a sequence of clip
  ids back to back (e.g. `["name-quadset", "instruction-quadset",
  "reps-cue-12"]`), so a single spoken "sentence" is actually 2-4 short
  natural clips played in a row.
- `src/context/AppContext.tsx` builds the right clip-id sequence for each
  moment in a session (start, per-stretch cue, rest/praise transition,
  countdown, session complete) instead of constructing raw text.

**The clips aren't committed** (`public/voice/` starts empty). Generate them
once with:

```bash
cp .env.example .env.local   # add your OPENAI_API_KEY
npm run voice:generate
```

This calls OpenAI's TTS API (`gpt-4o-mini-tts`, tuned via the `instructions`
parameter for a calm, encouraging PT tone) for each line in the vocabulary
and writes `public/voice/<id>.mp3`. It's a one-time cost (~120 short clips)
— rerun it any time the vocabulary in `script.ts` changes, or pass
`--force` to regenerate everything, or `--voice=<name>` to try a different
base OpenAI voice.

If the clips haven't been generated yet, the app still works — missing
clips are skipped silently (with a console warning in dev) rather than
breaking the session.
