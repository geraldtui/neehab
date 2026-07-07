# Explain Stretch Before Starting

**Last Modified**: 2026-07-06
**Status**: Verified

## Changelog

- 2026-07-06: Initial draft, reviewed, and approved.
- 2026-07-06: Implemented on `feature/session-explain-before-stretch` and verified — all 6 ACs confirmed via automated browser testing (Playwright), no missing voice clips, Clean Code checklist passed. No deviations from spec.

## User Story

As a user doing a guided session, I want to see and hear an exercise's explanation before it starts and start it myself when ready, so that I'm not rushed into position by a short auto-advancing countdown.

## Context

**Why**: The session currently gives only a fixed 6s "prep" countdown before the first stretch (with generic "get ready" text, not the actual exercise instructions), and a fixed 15s auto-advancing "rest" between every other stretch/set. Users don't have enough time to read/understand the exercise or get into position before the timer starts moving.

**Related**: None — first spec in this project.

**Dependencies**:
- Existing voice clip library (`src/voice/script.ts`, `public/voice/*.mp3`) — reuses existing name/instruction/number/praise/transition clips; no new TTS generation needed.
- `src/context/AppContext.tsx` session state machine.

## Technical Specification

**Data Models** (`src/types.ts`):
- `SessionPhase`: change from `"prep" | "work" | "rest"` to `"ready" | "countdown" | "work"`.
  - `"ready"`: untimed, waiting for the user to tap Start. Shows exercise name, instruction, and target (reps/hold duration).
  - `"countdown"`: brief 3-2-1 timed phase after Start is tapped, before work begins.
  - `"work"`: unchanged — the existing timed hold/rep phase.

**State/Configuration** (`src/lib/history.ts`):
- `TIMING`: remove `PREP_SECONDS`/`REST_SECONDS` as enforced runtime timers; add `COUNTDOWN_SECONDS = 3` (used by the new countdown phase). Keep a session-length estimate constant (e.g. `ASSUMED_TRANSITION_SECONDS`) for `estimateSeconds()` / `estimatePresetSeconds()` to approximate real-world pause time per segment, since transitions are no longer fixed-duration.

**Context/State Machine** (`src/context/AppContext.tsx`):
- `beginSession`: start segment 0 in `"ready"` phase (no timer). Voice: `[INTRO_CLIP_ID, ...explainIds(seg)]`.
- New helper `explainIds(seg)`: returns `[nameClipId, setComboClipId? (if sets>1), instructionClipId]` for a segment — shared by session start, post-work transition, and skip.
- New action `startCountdown()`: only valid from `"ready"` phase; sets phase to `"countdown"` with `timeLeft = COUNTDOWN_SECONDS`, announces the first number immediately.
- `tick()`: `"ready"` phase is a no-op (nothing decrements). `"countdown"` phase decrements and announces 3/2/1 (reusing `numberClipId`), then calls `beginWork()` at 0. `"work"` phase logic unchanged except it no longer replays name/instruction (only the reps/hold target cue) since that was already announced during `"ready"`.
- `afterWork()`: on completing a segment, advance to the next segment's `"ready"` phase (no more timed `"rest"`); voice: `[praiseClip, REST_TRANSITION_CLIP_ID, ...explainIds(nextSeg)]`. If no next segment, `finishSession()` as today.
- `skip()`: unify to always advance to the next segment's `"ready"` phase regardless of current phase (`"ready"`, `"countdown"`, or `"work"`), playing `explainIds(nextSeg)`. If no next segment, `finishSession()`.
- `prevStretch()`: now returns the **current** segment to `"ready"` phase (instead of immediately restarting the timer), replaying `explainIds(seg)`.
- `togglePause()`: only meaningful during `"countdown"`/`"work"`; no-op (or guarded) during `"ready"`.
- `AppContextValue`: add `startCountdown: () => void`.

**Components** (`src/app/session/page.tsx`):
- New UI branch for `"ready"` phase: shows step label, exercise name, full instruction text, target (e.g. "12 reps" / "Hold 30s"), and a prominent **Start** button in place of the countdown ring. Bottom controls: Skip + Start (no Pause/Restart, since nothing is running yet).
- New UI branch for `"countdown"` phase: reuses the existing ring UI showing 3/2/1.
- `"work"` phase UI: unchanged, still shows Prev/Pause/Skip controls.

## Acceptance Criteria

- [ ] **AC1**: Starting a session shows the explain screen (name, instruction, target) for the first stretch instead of an auto-advancing 6s countdown.
  - Given a user starts a session
  - When the session page loads
  - Then it shows segment 1's name, instruction, and target with a Start button, and does not auto-advance

- [ ] **AC2**: Tapping Start runs a 3-2-1 countdown then begins the timed work phase.
  - Given the explain screen is showing for a segment
  - When the user taps Start
  - Then a 3-2-1 countdown plays (voice + visual), and the work timer begins automatically afterward

- [ ] **AC3**: Every segment transition (new exercise or repeated set) shows the explain screen instead of an auto-advancing rest timer.
  - Given a work segment finishes
  - When the app transitions to the next segment (including a repeated set of the same exercise)
  - Then the explain screen for that segment is shown and does not auto-advance until Start is tapped

- [ ] **AC4**: The Restart ("Prev") control returns to the current segment's explain screen rather than immediately restarting the timer.
  - Given a segment is in the countdown or work phase
  - When the user taps the restart control
  - Then the explain screen for that same segment is shown again, awaiting Start

- [ ] **AC5**: The Skip control always advances to the next segment's explain screen, regardless of current phase.
  - Given the session is in the explain, countdown, or work phase for segment N
  - When the user taps Skip
  - Then segment N+1's explain screen is shown (or the summary screen if N was the last segment)

- [ ] **AC6**: Voice guidance announces the exercise name and instruction once when the explain screen appears, and the reps/hold target once work begins (no duplicate announcements).
  - Given voice guidance is enabled
  - When a segment's explain screen appears, then Start is tapped
  - Then the name+instruction are heard on the explain screen, and the reps/hold target cue is heard only when work begins
