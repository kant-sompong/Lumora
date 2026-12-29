# Lumora redesign: shared contract

Source: Section 6 of the redesign plan. Every agent reads this file first.

## Tokens

`tokens.json` extends the existing Eclipse values (surfaces `#0C0B12` to `#272238`, purple ramp, ink colors, spacing 4/8/16/24/32/48, radii 4 to 20 and pill). Added in Phase 0:

- Elevation steps.
- Ambient-glow strength.
- Motion tokens: `fast 120ms`, `base 220ms`, `slow 420ms`, `ease-out (0.22, 1, 0.36, 1)`.
- A type scale with a display face for titles.
- Rating, badge and chip styles.

## Effects and where each applies

| Effect | Desktop | Mobile | Cost guard |
| --- | --- | --- | --- |
| 3D poster tilt | max 8°, pointer only | press scale 0.97, no tilt | transform only, one card active |
| Mouse spotlight | radial gradient via CSS variables | none | one rAF loop, stops on leave |
| Poster hover | lift plus shadow | press feedback | no `filter: blur` |
| Hero parallax | 2 layers, scroll-linked | 1 layer | disabled in the low tier |
| Page transitions | 220 ms fade or slide | native route | no layout animation |
| Hover trailer | after 500 ms intent, muted, one at a time | long-press only | pauses on blur or scroll |
| Magnetic buttons | primary CTAs only, max 6 px | none | pointer only |
| Ambient lighting | 3-color gradient precomputed per title | same | no live blur of full images |
| Detail reveal | staggered, 40 ms steps, max 6 items | same | runs once per navigation |
| Modals | scale 0.96 to 1 plus scrim fade | bottom sheet | `will-change` only during the animation |

## Performance rules

- Animate only `transform` and `opacity`.
- At most one `backdrop-filter` layer on screen, and none in the low tier.
- Rows are virtualized, and images come from TMDB at the smallest sufficient size, lazy-loaded.
- A frame-time probe picks the tier (low, mid or high), and the same hardware gets the same tier on any OS.
- `prefers-reduced-motion` turns effects off.
- Idle CPU should be near zero when the window is unfocused.
- Numeric budgets are calibrated against the current apps in Phase 1, not guessed now.

## Parity rule

Windows and Linux run the same frontend. OS-specific code is allowed only in `src-tauri/src/platform/*` (window chrome, paths, packaging, engine workarounds) and must not change appearance. CI compares screenshots of the same screens on both OSes.

## Common rules for every agent

- Read this contract first.
- Commit as `kantsompong <kantsmphngs53@gmail.com>`, with no agent names or Co-Authored-By trailers.
- No force-push, no PR, no merge into `main`.
- Work on your own branch, and edit only the paths you own.
- Never claim a test passed unless you ran it. Paste raw output.
- Every report must list changed files, the actual diff, new dependencies, commands run with output, and known limitations.
- Stop at the end of each phase and wait for review.
