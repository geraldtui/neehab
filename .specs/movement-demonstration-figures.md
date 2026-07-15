# Movement Demonstration Figures

**Last Modified**: 2026-07-08
**Status**: Verified

## Changelog

- 2026-07-08: Initial draft, self-reviewed, and approved. Trimmed the reference-design description in Dependencies for conciseness.
- 2026-07-08: Implemented on `feature/movement-demonstration-figures`. Verified all ACs via Playwright screenshots of all 10 stretches' ready screens and the build page; typecheck and lint pass. No deviations.
- 2026-07-08: Replaced the hand-authored `FigureSpec`/rendering-engine approach with an exact copy of the original Neehab prototype's figure implementation (per user request, from the source `Neehab.dc.html` prototype). Each stretch's SVG markup is now a verbatim string (extracted programmatically from the prototype's JS to guarantee byte-for-byte parity) rendered via `dangerouslySetInnerHTML`, with matching CSS keyframes ported 1:1 (`nh-fg`, `nh-slr`, `nh-qs`, `nh-hl`, `nh-hlk`, `nh-ke`, `nh-su1`–`nh-su5`, `nh-suh`, `nh-suk`, `nh-br1`–`nh-br3`, `nh-hs`, `nh-cf`, `nh-qt`, `nh-ws`). The caption/legend card was replaced by the prototype's simpler in-video-card overlay chips (muscle color bar + cue ring, bottom-left of the "Demonstration" card), and the build-page thumbnail was changed from an always-visible small icon to a 150px hover-reveal preview, both matching the prototype exactly. ACs re-verified against the new implementation; AC3 and AC5 wording updated to reflect the new (simpler, prototype-exact) UI rather than removed functionality.

## Acceptance Criteria Verification

- [x] **AC1**: Verified — ready screen shows the "Demonstration" video card (badge, figure, muscle/cue overlay) plus name and target/measure badges in place of the ring, for all 10 stretches.
- [x] **AC2**: Verified — each figure's animated group(s) rotate/translate/morph the correct limb around its anatomical pivot on an infinite CSS loop, using the exact keyframes from the source prototype.
- [x] **AC3**: Verified — the video card's bottom-left overlay shows the working muscle (color bar, color-matched to the animated highlight) and the key form cue (teal ring), exactly matching the reference's visual language.
- [x] **AC4**: Verified — hold-type figures (e.g. Wall Sit, Calf Stretch) dwell in the held/active pose for a visibly longer share of the loop than reps-type figures (e.g. Straight-Leg Raise, Quad Sets), per the source prototype's per-exercise keyframe timing.
- [x] **AC5**: Verified — `StretchCard` reveals a `<MovementFigure variant="compact">` 150px preview (no caption card, just the overlay chips) on hover, matching the prototype's hover-to-preview build page behavior.
- [x] **AC6**: Verified — `seg.instruction` is still rendered below the figure/badges on the ready screen.

## User Story

As a user doing a guided session, I want to see an animated line-art figure demonstrating each exercise's movement, so that I understand exactly how to perform it before I start.

## Context

**Why**: Users currently only get a text instruction (e.g. "Keep your knee locked straight and lift the leg...") before each stretch. A visual demonstration — an anatomical line-art figure animating the actual movement, with the working muscle and key joint form highlighted — makes the correct form far easier to grasp at a glance than text alone.

**Related**: `.specs/session-explain-before-stretch.md` (introduced the untimed "ready" explain screen this feature replaces the center content of).

**Dependencies**:
- `src/data/stretches.ts` (`STRETCHES`, `CATEGORY_COLORS`) for per-exercise category coloring.
- `src/app/session/page.tsx` "ready" phase UI.
- `src/components/StretchCard.tsx` (build page exercise browser).

Reference design: the original Neehab prototype (`Neehab.dc.html`) — thin-stroke line-art figures, one or more limbs animating around an anatomical pivot via CSS keyframes (including `d:path(...)` morphing for multi-segment limbs), a glowing "working muscle" highlight, joint markers, dashed motion-arc guides, in a "Demonstration" video card with a bottom-left overlay showing the muscle + form cue. Figures are copied verbatim from that prototype (hand-authored SVG + CSS, no AI image generation or external assets) — extracted programmatically from the prototype's source JS to guarantee an exact, transcription-error-free match.

## Technical Specification

**Data Models** (new, no framework dependency):
- `src/illustrations/figures.ts`: `FigureData` interface (`muscle`, `cue`, `svg` — a self-contained animated SVG markup string) and a `FIGURES: Record<string, FigureData>` with one entry per stretch id in `STRETCHES` (10 total), copied verbatim from the source prototype.

**Components**:
- `src/components/MovementFigure.tsx`: renders the stretch's SVG figure via `dangerouslySetInnerHTML` (developer-authored, fixed content — not user input) inside a category-tinted card, plus the "Demonstration" badge and the muscle/cue overlay chips. `variant="full"` (16:9 video card + badge) also renders the name and target/measure/sets badges below; `variant="compact"` renders just the video card at a fixed 150px height (no badge, no name/badges below) for the build-page hover preview.
- `src/app/session/page.tsx`: during the `"ready"` phase only, replace the `ProgressRing` + `seg.name` + `seg.instruction` block with `<MovementFigure variant="full" .../>` (keeping the existing instruction text below, so `.specs/session-explain-before-stretch.md`'s AC1 still holds). `"countdown"`/`"work"` phases are unchanged.
- `src/components/StretchCard.tsx`: tracks hover state and reveals `<MovementFigure variant="compact" .../>` above the existing name/badge row only while hovered, matching the prototype's hover-to-preview behavior.

**CSS**: `src/app/globals.css` — the exact keyframes referenced by the copied SVG markup (`nh-fg`, `nh-arc2`, `nh-slr`, `nh-qs`, `nh-hl`, `nh-hlk`, `nh-ke`, `nh-su1`–`nh-su5`, `nh-suh`, `nh-suk`, `nh-br1`–`nh-br3`, `nh-hs`, `nh-cf`, `nh-qt`, `nh-ws`), ported 1:1 from the prototype's `<style>` block.

**State/Configuration**: `StretchCard`'s hover flag (local `useState`, no app state).

## Acceptance Criteria

- [x] **AC1**: The session "ready" screen shows an animated figure instead of the plain ring/number for the current segment.
  - Given the session is showing a segment's "ready" (explain) screen
  - When the screen renders
  - Then a "Demonstration" video card with an animated line-art figure matching that stretch's movement is shown in place of the progress ring, with the exercise name and category/measure/sets badges below it

- [x] **AC2**: The figure animates the correct limb around the correct anatomical pivot, continuously looping.
  - Given the demonstration figure for a given stretch is visible
  - When the animation plays
  - Then the moving limb(s) animate between the stretch's relaxed and active pose around their pivot joint(s), and the loop repeats indefinitely without manual interaction

- [x] **AC3**: The working muscle and key joint form are visually highlighted and explained.
  - Given the demonstration figure is visible
  - When the user looks at the video card
  - Then a bottom-left overlay shows the working muscle (color bar, color-matched to the animated highlight) and the key form cue (teal ring + label), consistent with the reference prototype's visual language

- [x] **AC4**: Hold-type stretches visibly dwell in the held position longer than reps-type stretches.
  - Given a hold-type stretch (e.g. Wall Sit) vs. a reps-type stretch (e.g. Straight-Leg Raise)
  - When comparing their animation timing
  - Then the hold-type figure spends noticeably more of its loop duration in the "active/held" pose than the reps-type figure's even back-and-forth motion

- [x] **AC5**: The exercise browser (build page) shows a compact version of the same figure per stretch.
  - Given the user is browsing stretches on the build page
  - When they hover over a stretch card
  - Then a 150px-tall looping preview of that stretch's figure (with the muscle/cue overlay, no name/badges) appears above the card's existing content

- [x] **AC6**: The required instruction text from the existing explain-before-stretch spec is still shown on the ready screen.
  - Given the "ready" screen now shows the demonstration figure instead of `seg.name`/`seg.instruction`
  - When the screen renders
  - Then the exercise's instruction sentence is still visible below the figure and badges
