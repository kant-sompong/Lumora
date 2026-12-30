# Lumora desktop compatibility and effect traceability

Phase 1, Wave 1. Baseline: modern Chromium-based WebView (WebView2 on Windows,
WebKitGTK on Linux once the spike review lands). No WebKitGTK-specific
assumptions are in this package.

## Non-baseline web features used

| Feature | Where used | Why it is listed | Fallback / guard |
| --- | --- | --- | --- |
| `backdrop-filter` | `Modal.svelte` scrim only (`backdrop-filter: blur(var(--lumora-layout-space2))`) | Not Baseline in every target engine; needs prefix or fallback on older engines | Exactly one layer on screen. The `.blur` class is removed in the low tier and with `prefers-reduced-motion`. The scrim still has `--lumora-surface-scrim` background, so the dialog works without it. |
| CSS custom properties (runtime `--spot-x`, `--spot-y`, `--modal-scale-from`, `--reveal-index`) | Effects components | Baseline, but listed because effects write CSS variables at runtime | Values are set from tokens or JS limits; none are token copies. |

Features checked and NOT used: View Transitions API, `transition: all`,
`filter: blur(...)`, OS-specific title bars or appearance, custom window
frames, layout-animating properties (`width`, `height`, `top`, `left`).
All CSS durations come from `design/tokens/tokens.css` motion tokens (`--lumora-motion-*`).
The single JS animation timer (`will-change` cleanup) uses `tokens.json`
`motion.base.durationMs`. Motion is transform/opacity only.

## Ten-effect traceability

| # | Effect | Component | Demo | Automated test | Limit / cost guard |
| --- | --- | --- | --- | --- | --- |
| 1 | 3D poster tilt | `PosterCard.svelte` (`tiltEnabled`) | Home, Effects 1 & 3 | `posterCard.test.ts` | Max 8°, pointer only, shared transform, off in low tier and reduced motion |
| 2 | Mouse spotlight | `Spotlight.svelte` | Home, Effect 2 | `spotlight.test.ts` | One rAF loop, stops on leave, CSS variables, off in low tier and reduced motion |
| 3 | Poster hover lift | `PosterCard.svelte` (`liftEnabled`) | Home, Effects 1 & 3 | `posterCard.test.ts` | One transform with tilt; shadow is an opacity layer; no `filter: blur` |
| 4 | Hero parallax | `HeroParallax.svelte` | Home, Effect 4 | `heroParallax.test.ts` | 2 layers, scroll-linked, disabled in low tier and reduced motion |
| 5 | Page transitions | `PageTransition.svelte` | Layout wraps every route | `pageTransition.test.ts` | 220ms from `--lumora-motion-base`, fade + slide, no layout animation; instant in the low tier and with reduced motion |
| 6 | Hover trailer (PARTIAL) | `HoverTrailer.svelte` | Home, Effect 6 | `hoverTrailer.test.ts` | **PARTIAL**: logic only in Phase 1. 500ms intent, one at a time, pauses on blur/scroll, media element behind `TrailerMediaElement` interface; no `<video>` is created; the 520ms UI sync timeout is tracked and cleared on cancel and destroy |
| 7 | Magnetic buttons | `Magnetic.svelte` | Home, Effect 7 | `magnetic.test.ts` | Max 6px vector length, pointer only, off in the low tier and with reduced motion; offsets reset when disabled; no transition under reduced motion |
| 8 | Ambient lighting | `Ambient.svelte` | Home, Effect 8; Detail | `ambient.test.ts` | 3-color gradient precomputed per title from tokens; no live blur |
| 9 | Detail reveal | `Reveal.svelte` | Home, Effect 9; Detail | `reveal.test.ts` | 40ms steps (fast token / 3), max 6 items, once per navigation; instant in the low tier and with reduced motion; each key includes the index |
| 10 | Modals | `Modal.svelte` | Home, Effect 10 | `modal.test.ts`, `effects.test.ts` | Scale 0.96 to 1, scrim fade, `will-change` only during animation, at most one backdrop-filter layer, none in low tier; focus enters the dialog, stays inside while open, returns to the trigger; Escape closes; instant with reduced motion |

## Effect 6 status: PARTIAL

HoverTrailer is **PARTIAL** in Phase 1. The intent timer, single-active-trailer
rule, blur/scroll pause, and muted media interface are implemented and tested.
Real media loading/playback is deferred to a later phase.

### Real media playback rejection

When a real `<video>` replaces the mock, `play()` returns a promise. The
manager attaches a rejection handler, but the real integration must keep these
rules:

- Ignore `AbortError` when a pause, a new intent or a `src` change interrupts
  playback.
- Keep the element muted so autoplay policy does not cause `NotAllowedError`.
- For any other rejection, clear the active trailer and keep the UI idle.

## Correction pass notes (Phase 1, Wave 1)

- **Perf store**: `sample()` shares one in-flight promise, so calls cannot
  overlap. `cancelSample()` and the `start()` cleanup cancel scheduled frames.
  `try/finally`-style cleanup clears `sampling` after an error and rejects the
  probe. Invalid frame times (NaN, negative, infinite) are ignored; if a probe
  has no valid samples, the probe tier does not change.
- **`pushFrameTime()`**: feeds a rolling window of up to `sampleCount` valid
  frames. A single frame does not change the probe tier; the tier updates only
  after `PERF_THRESHOLDS.minProbeSamples` (5, PROVISIONAL) valid frames.
- **Perf tier and motion changes**: PosterCard resets tilt and hover, Spotlight
  clears the active state and pending frame work, HeroParallax drops pending
  scroll frames and resets offsets, Magnetic resets offsets, and Reveal and
  PageTransition go instant in the low tier. Transitions are off with reduced
  motion in PosterCard, Magnetic and Modal.
- **PosterCard lift token**: uses `tokens.desktop.spacing[0]` (4px), not
  `tokens.mobile.spacing.xs`. Both are 4px today, and the desktop component
  should not change if the mobile token changes. The one-transform
  implementation is unchanged; `liftPx` is clamped to a finite value >= 0.
- **Modal accessibility**: `role="dialog"`, `aria-modal="true"`,
  `aria-labelledby` on the title, focus moves to the dialog on open, Tab and
  Shift+Tab stay inside, Escape closes, and focus returns to the trigger after
  close. Under reduced motion open/close apply immediately with no transition.
- **HoverTrailer**: tracks and clears the 520ms UI sync timeout on cancel,
  pause, blur/scroll and destroy; rejected `play()` promises clear the active
  trailer.

## Token and dependency notes

- `design/tokens/tokens.css` and `design/tokens/tokens.json` are consumed
  read-only through the `@tokens` Vite/TS alias. No copies exist here.
- Missing tokens are requested in `docs/redesign/requests/agent1-*.md`:
  scrim blur radius, reveal stagger, hover trailer intent delay.
- Perf tier thresholds are PROVISIONAL in `src/lib/perf/constants.ts`.
- Effect limits are PROVISIONAL in `src/lib/effects/constants.ts`.
