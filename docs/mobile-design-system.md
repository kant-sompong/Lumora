# Lumora Mobile — Design System (Stage 1)

Status: written design system and audit. No screen code or Dart file is changed in
this stage. Applies to `lumora/mobile/` only. Desktop GTK and Windows Qt are
untouched.

Branch: `feature/mobile-design-system` (from `origin/main`).

Visual direction: **Eclipse**. Keep the purple crescent and glowing orb from
`lumora/mobile/branding/`. Use a deep near-black canvas with a purple cast,
purple light only at focal points, large cinematic artwork, clear type
hierarchy, calm spacing and short, consistent motion. No heavy glass, no
real-time blur, no new dependencies.

---

## 1. Audit of the existing screens

### 1.1 Shared pieces

**`lib/theme/lumora_theme.dart`**
- Works: one source of truth, ported from the PC `lgl/theme.py`. Has accent
  roles kept apart for contrast (`accent`, `accentFill`, `accentText`),
  `filled()` and `onAccent()` contrast guards, spacing scale 4/8/16/24/32/48,
  radii 6/8/12/999, dark and light themes, Material 3 components styled.
- Weak: colours are flat grey-purple (`#0F1014`, `#16181D`) with no Eclipse
  depth or glow. Typography stops at 22 px and has no hero/display style.
  `darkAccentText` is fixed purple even when the user picks Teal, Amber or
  Rose. No motion tokens, no `pageTransitionsTheme`. `chipTheme` label is
  11 px. Buttons 44 px high, Watch buttons use ad-hoc 48 px.
- Must preserve: `LumoraTheme.accent` (`0xFF8557EA`), `accentFill`
  (`0xFF7C3AED`), `favorite` (`0xFFF5C518`), `LumoraSpace` values, `LumoraRadius`
  values, `contrastRatio`, `onAccent`, `filled`, `accentWash`, `dark()` and
  `light()` signatures, light palette. Tests in
  `test/data/lumora_theme_test.dart` lock the old dark surface hex values; only
  the token slice may update those expectations, on purpose.

**`lib/ui/media/widgets/*` and `state_views.dart`**
- Works: `PosterCard` (2:3, placeholder icon, title, year, gold star rating,
  18+ pill with semantics, compact width), `ShelfRow` (fixed height accounts
  for text scale), `MediaHomeSkeleton` (no spinner, no jump), `MediaDetailSkeleton`,
  `MediaErrorCard` (message, detail, Retry), `MissingApiKeyCard` (opens
  Settings), `MediaEmptyView`, `AdultBadge`, `media_colors.dart`, `media_scale.dart`.
- Weak: no image fade-in, no decode sizing, borderless flat placeholders, no
  shared search field, no shared section header, error card is left-aligned
  text with a right-aligned button (unbalanced on small screens), skeleton
  ignores compact width and `uiScale`, error/skeleton layouts differ between
  pages.
- Must preserve: public constructors used by tests (`PosterCard`, `ShelfRow`,
  `MediaHomeSkeleton`, `MediaDetailSkeleton`, `MediaErrorCard`,
  `MissingApiKeyCard`, `MediaEmptyView`, `AdultBadge.label` = `'18+'`,
  `AdultBadge.semanticsLabel` = `'18 plus'`), `PosterCard.normalWidth` = 120,
  `compactWidth` = 96, `mediaUiScale()` behaviour (1.0 when no provider),
  no double text scaling.

### 1.2 Home — `media_home_page.dart`

- Works: `FutureBuilder` shelves with pull-to-refresh, static skeleton, missing
  key card, error card with Retry, empty state, compact layout setting, UI
  scale, AppBar actions for Episode calendar, Search and Settings, opens detail
  page.
- Weak: plain "Movies & TV" bar with three icon buttons and no identity. No
  hero/focal point, so the home screen does not read as a streaming app.
  Shelf headings are all the same weight and have a naked item count. Cards
  are 120 dp wide and sit at 24 dp margins with 32 dp between shelves; the
  page feels sparse on large phones and crowded on 320–360 dp phones. Text
  metadata is 11 px. No image fade.
- Must preserve: `MediaHomePage()` constructor, pull-to-refresh, copy
  `'Movies & TV'`, `'Nothing to show yet'`, `'Could not load Movies & TV.'`,
  icon tooltips `'Episode calendar'`, `'Search'`, `'Settings'`, icons
  `Icons.search`, `Icons.settings_outlined`, `Icons.calendar_month_outlined`,
  navigation to `MediaSearchPage`, `CalendarPage`, `MediaDetailPage`,
  `MissingApiKeyCard` flow, `compactCards` and `uiScale` behaviour. Tests:
  `test/ui/media/media_home_page_test.dart`, `media_extras_test.dart`,
  goldens.

### 1.3 Search — `media_search_page.dart`

- Works: 400 ms debounce, TMDB-only repository search, All/Movies/TV/Anime
  `ChoiceChip` filters, 3-column grid, empty/no-match states, missing key
  card, error retry, tap to detail, autofocus, search keyboard action.
- Weak: the `TextField` sits bare in the `AppBar` with no visible surface,
  no clear button, and a 48 dp `Center` workaround. Filter chips are small
  (11 px). Grid uses magic `childAspectRatio: 0.46` and is fixed at 3 columns
  on all widths. Loading reuses a one-shelf skeleton that does not match a
  grid.
- Must preserve: `MediaSearchPage.debounce` = 400 ms, `MediaSearchPage()`,
  TMDB-only search (AniList must not be mixed into catalogue search), exact
  result semantics, filter labels `All`, `Movies`, `TV`, `Anime`, copy
  `'Search movies, TV and anime'`, `'No matches for “…”'`, `'Search failed.'`,
  `MissingApiKeyCard`, a 3-column grid on phone widths (tests assert
  `crossAxisCount == 3`; if a responsive grid changes this, update that test
  only in the search slice and keep 3 columns below 600 dp), and `uiScale`.
  Tests: `test/ui/media/media_search_page_test.dart`, `media_extras_test.dart`,
  goldens.

### 1.4 Detail (movie, TV, anime) — `media_detail_page.dart`

- Works: `SliverAppBar` with 220 dp parallax backdrop and gradient scrim,
  title logo with plain-title fallback, meta line (year, runtime, gold star
  rating), genre chips, tagline, overview, full-width Watch / Watch Season N
  button, season poster + dropdown, episode list with 16:9 stills, names and
  descriptions, episode-load failure falls back to a numbered list so playback
  is never lost, per-season episode futures are memoised, missing key card,
  error retry.
- Weak: hero is only 220 dp and the scrim ends in old `#0F1014`. Loading uses
  a generic skeleton and a plain AppBar. Season dropdown is Material default
  with no indicator styling in place. Episode rows are flat `0.45` alpha
  blocks; "Loading episodes…" is plain text; the play icon competes with the
  text. No poster-to-detail transition. No max content width on tablets.
- Must preserve: `MediaDetailPage({required MediaItem item, PlayHandler? onPlay})`
  and `PlayHandler` signature, all copy (`'Episodes'`, `'Watch'`,
  `'Watch Season N'`, `'Loading episodes…'`, `'No episodes listed for this
  season.'`, `'Could not load this title.'`, `'Retry'`), season labels
  `'Season N'` / `'Season N · Name'`, `'S<N>'` fallback, episode row tap
  calling `(season, episode)`, TMDB logo fallback semantics, memoised episode
  fetch, fallback numbered list on episode error, missing-key flow, no
  ratings/trailers/favourites/collections (deliberately absent). Tests:
  `test/ui/media/media_detail_page_test.dart`, `media_extras_test.dart`,
  goldens `detail_movie.png`, `detail_tv_episodes.png`.

### 1.5 Calendar — `calendar_page.dart` (Agent C's active area — do not edit)

- Works: search field with submit and Clear tooltip, grouped results by
  series with source label, S2E4 style label, Confirmed / Estimated /
  Air date unknown statuses, provider error notes kept beside partial results,
  hint text, opens from Home.
- Weak: "Searching…" is plain centered text with no skeleton; error uses a
  plain `_Hint` text (no error card, no Retry button); airing rows are flat
  single lines; badges use M3 seeded `secondaryContainer`/`tertiaryContainer`
  which can drift from the purple palette; hint is a plain paragraph.
- Must preserve: `CalendarPage({EpisodeSearch? search})`, the exact wording
  and rules from `docs/mobile-contract.md` (Confirmed vs Estimated, 90-day
  horizon, AniList exact times, TMDB dates, provider error notes), clear
  tooltip `'Clear'`, `textInputAction.search`, result labels `S2E4`, dates from
  `airingDateLabel`, tests `test/ui/calendar/calendar_page_test.dart`.
- Plan only: redesign is a later slice after Agent C's work merges.

### 1.6 Player and side panel — `player_page.dart`, `player_panel.dart`
(Agent C's active area — do not edit)

- Works: landscape lock + `immersiveSticky` before first frame, restored on
  dispose; one WebView never rebuilt when the panel opens; black cover + white
  spinner until provider paints; left-edge handle (28×96, opacity 0.6 → 0.28
  after 3 s) and 24 dp edge strip; 280 dp panel slide 220 ms `easeOutCubic`;
  scrim closes panel; system back closes panel first; error state with Retry
  and Next provider; provider health dots; autoplay and provider switch logic;
  fullscreen route.
- Weak: panel and handle use hardcoded hex colours (`0xF2101116`,
  `0x99000000`, white alpha text) and raw font sizes 10–15 instead of theme
  tokens. Handle radius 14 is off-scale. Panel contents are tight on small
  landscape heights. No theme consistency with the rest of the app.
- Must preserve: every behavioural rule and test key: `PlayerPage.handleKey`,
  `PlayerPage.edgeStripKey`, `panelLeft` via `AnimatedPositioned`, tooltips
  `'Back'`, `'Close menu'`, sheet width ~280, edge strip ~24, handle 28×96,
  orientation/immersive calls and restore values, no AppBar, no swipe, one
  WebView, PopScope behaviour, `PlayerPanel` constructor fields. Tests:
  `test/ui/player/player_page_test.dart`, `embed_frame_test.dart`,
  `player_policy_test.dart`.

### 1.7 Settings, General and Providers — `settings_page.dart`,
`provider_health_view.dart`

- Works: exactly two tabs; theme System/Dark/Light; six accent swatches with
  tooltips and semantics; Compact layout; UI size slider 80–130 % (5 % steps)
  with live preview and Reset; About/version/TMDB attribution; obscured TMDB
  and MAL fields; Test key / Test with status; Check providers; Use fastest;
  reorderable provider list with drag handle, enable switch, default radio;
  auto/manual provider mode switches kept in sync; default audio; autoplay;
  health dot semantics. All settings persist.
- Weak: long plain paragraphs compete with controls; no visual grouping
  cards; form rows use mixed 16 dp and 24 dp padding; status lines are plain
  text in primary purple even for success; provider tile is dense and the
  switch + radio + drag handle are crowded on narrow phones; section headers
  are accent-coloured small text that reads as a link; buttons wrap without
  consistent width.
- Must preserve: all keys (`tmdbApiKeyField`, `malClientIdField`,
  `autoProviderSwitch`, `manualProviderSwitch`, `defaultAudioField`,
  `autoplaySwitch`), all persisted keys in `AppSettings`, all exact labels and
  test strings, `AccentChoice` list and labels, `tmdbAttribution`,
  `appVersion`, `uiScalePercent()`, obscured secret fields (never show in
  clear, never log), auto/manual mirror behaviour, picking default turns auto
  off, provider reorder and persisted order, no provider is enabled silently,
  shared `ProviderHealthService`. Tests:
  `test/ui/settings/settings_page_test.dart`, `provider_order_test.dart`,
  `tmdb_key_tester_test.dart`, goldens `settings_page_*.png` (local-only).

---

## 2. Design tokens (exact values)

These are the target tokens for the token slice. They are documented here
only; no Dart file adds them in this stage.

### 2.1 Surfaces (dark theme, default)

| Token | Hex | Use |
|---|---|---|
| `surface.canvas` | `#0C0B12` | App background, matches branding background |
| `surface.base` | `#100E18` | App bar, large hero scrim end |
| `surface.card` | `#14121D` | Cards, list groups, search field fill |
| `surface.raised` | `#1B1828` | Sheets, dialogs, episode rows, inputs |
| `surface.high` | `#272238` | Hover, pressed rows, selected base |
| `border.subtle` | `#2E2940` | Dividers, 1 px outlines |
| `border.strong` | `#443B60` | Focused / selected outline |
| `overlay.scrim` | `#A6000000` (black 65 %) | Modal/player scrim |
| `overlay.glass` | none | No glass surfaces |

The Eclipse canvas (`#0C0B12`) comes from `branding/README.md`. It replaces
the old `#0F1014` in the token slice; `lumora_theme_test.dart` expectations
for `darkBackground`/`darkSurface`/`dividerColor` change in that slice only.

### 2.2 Purple accent ramp (from the logo gradient and orb)

| Token | Hex | Use |
|---|---|---|
| `purple.50` | `#F3EEFF` | Highlight ink on purple fill |
| `purple.100` | `#E6DCFF` | Chip ink on deep purple |
| `purple.200` | `#D4C5FF` | Logo stop |
| `purple.300` | `#B9A2FF` | Default dark `accentText` ink |
| `purple.400` | `#A78BFA` | Orb glow, logo stop |
| `purple.500` | `#9B6CFA` | Logo mid stop |
| `purple.600` | `#8557EA` | Default `accent` (selection, focus) |
| `purple.700` | `#7C3AED` | Default `accentFill` (white labels) |
| `purple.800` | `#6D28D9` | Pressed fill |
| `purple.900` | `#5B21B6` | Logo end stop, chip selected fill |
| `purple.950` | `#1F0B47` | Deep glow base, selection wash source |

Notes: `accentText` and `accentFill` are two separate roles with two separate
contrast rules. Do not reuse `filled()` for both.

- **`accentFill(accent)`** makes labels readable on filled controls. It
  darkens the accent in small steps until white (or the `onAccent()` ink)
  reaches at least 4.5:1 on the fill. Default: `#7C3AED` with white at
  5.70:1. It never chooses text ink for an unfilled surface.
- **`accentText(accent)`** makes accent-coloured text readable on the
  surfaces where that text sits. It tests the accent itself and, when that
  fails, moves the colour away from the surface until contrast passes. For the
  dark theme, start from the accent, blend toward white in 2 % steps until it
  reaches at least 4.5:1 against every text surface: `surface.canvas`,
  `surface.card`, `surface.raised`, `surface.high` and the selected-chip wash
  (`#2E234B`). For the light theme, blend toward black in 2 % steps until it
  reaches at least 4.5:1 against `#FFFFFF`, `#F4F5F8` and `#ECEEF2`. It never
  changes the fill colour.
- The default purple maps `accentText` to `purple.300` `#B9A2FF`. That value
  already passes on every dark surface (lowest 6.63:1 on the selected-chip
  wash). A custom accent uses `accentText()` and gets only a value that passes
  the check (decision D3).

### 2.3 Status and semantic colours

| Token | Hex | Use |
|---|---|---|
| `favorite` | `#F5C518` | Rating star (unchanged) |
| `success` | `#34D399` | Health fast, success text |
| `info` | `#60A5FA` | Health ok |
| `warning` | `#FBBF24` | Health slow, warning text |
| `danger.text` | `#F87171` | Error text, unreachable health |
| `danger.fill` | `#DC2626` | Destructive filled button with white label |
| `danger.legacy` | `#EF4444` | Error icon/border only (white on it is 3.76:1, fails AA) |
| `health.unknown` | `#9CA3AF` | Hollow health dot |

### 2.4 Gradients and where each is allowed

| Token | Definition | Allowed on | Not allowed on |
|---|---|---|---|
| `gradient.orbGlow` | Radial, centre `#A78BFA` 22 % → `#A78BFA` 0 %, radius 210/1024 of mark | Brand mark / Home wordmark, empty-state icon glow, selected accent swatch halo | Posters, list rows, player video, text backgrounds |
| `gradient.heroScrim` | Linear top→bottom: `#0C0B12` 0 % → `#0C0B12` 15 % → `#0C0B12` 85 % → `#0C0B12` 100 % with alpha ramp `0x00` → `0x66` → `0xF2` → `0xFF` | Detail backdrop, Home featured header, season header backdrop | Everywhere else |
| `gradient.accentWash` | `accent` at 18 % alpha blended over `surface.raised` (`#1B1828`): `#8557EA` at 18 % over `#1B1828` = `#2E234B` | Selected chip, selected provider row, selected episode | Large page backgrounds |
| `gradient.brandBar` | Horizontal `#5B21B6` 0 % → `#7C3AED` 55 % → `#9B6CFA` 100 % | Only the 2 px active-tab indicator or slim brand accent line | Buttons, cards, app bar backgrounds |

Rule: no gradient on text or on scrollable large surfaces. Filled buttons are
flat `accentFill`. Hero artwork is a dark gradient over the image, never a
blurred copy of the image (see section 5).

### 2.5 Typography

No new font package. Use the platform font (Roboto on Android) via the
existing text theme. Sizes are logical pixels; `uiScale` and the system text
scaler still apply once, through `MaterialApp.builder`, as they do now.

| Token | Size / line height | Weight | Tracking | Colour | Use |
|---|---|---|---|---|---|
| `display` | 28 / 34 | 700 | −0.4 | `text.primary` | Home header brand/page title, large detail fallback title |
| `headlineSmall` | 22 / 28 | 700 | −0.2 | `text.primary` | Kept at 22 (locked test); section heroes |
| `pageTitle` | 20 / 26 | 700 | 0 | `text.primary` | AppBar titles (kept from current 20) |
| `titleLarge` | 18 / 24 | 700 | 0 | `text.primary` | Kept 18; dialogs, sheet titles |
| `titleMedium` | 16 / 22 | 700 | 0 | `text.primary` | Shelf titles, sheet section (size 16 locked) |
| `titleSmall` | 14 / 19 | 600 | 0 | `text.primary` | Poster title, episode title |
| `bodyLarge` | 15 / 22 | 400 | 0 | `text.primary` | Search field, larger body |
| `bodyMedium` | 13 / 19 | 400 | 0 | `text.primary` | Body copy (size 13 locked) |
| `bodySmall` | 11 / 15 | 500 | 0.1 | `text.secondary` | Meta lines, helper text (size 11 locked) |
| `label` | 13 / 16 | 600 | 0.1 | `text.primary` | Buttons, tabs |
| `chipLabel` | 12 / 16 | 600 | 0.1 | `text.primary` | Filter chips, genre chips |
| `overline` | 11 / 14 | 600 | 0.6 | `text.tertiary` | Section overlines, source labels |
| `caption` | 11 / 14 | 400 | 0.1 | `text.secondary` | Helper, status text |

Ink tokens: `text.primary` `#F4F1FA`, `text.secondary` `#B8B2CC`,
`text.tertiary` `#948DAA`, `text.accent` `#B9A2FF` (default purple).
Do not use `text.tertiary` directly on `border.subtle` (4.41:1, fails AA).

### 2.6 Spacing

Base scale stays `LumoraSpace`: `xs 4`, `sm 8`, `md 16`, `lg 24`, `xl 32`,
`xxl 48` (locked test). Add layout-only tokens in the token layer:
`space.2 = 2`, `space.6 = 6`, `space.12 = 12`, `space.40 = 40`, `space.64 = 64`.
Use 16 dp horizontal page padding on phones, 24 dp on tablets; vertical shelf
gap 24 dp (was 32); card inner gap 8 dp; chip gap 8 dp.

### 2.7 Radii

| Token | Value | Use |
|---|---|---|
| `radius.xs` | 4 | Badges (18+) |
| `radius.sm` | 6 | Kept; small blocks, stills |
| `radius.md` | 8 | Kept; inputs, small buttons |
| `radius.lg` | 12 | Kept; posters, episode rows, cards |
| `radius.card` | 16 | Large cards, search field container |
| `radius.sheet` | 20 | Bottom sheets, dialogs |
| `radius.handle` | 12 | Player edge handle (replaces 14) |
| `radius.pill` | 999 | Chips, buttons with pill shape, health dots |

### 2.8 Elevation

Dark UI uses tonal surfaces and borders, not heavy shadows.

| Level | Definition | Use |
|---|---|---|
| `elev.0` | No shadow, border `border.subtle` 1 px | Cards, poster, rows |
| `elev.1` | `surface.raised` + border `border.subtle` | Sheets, inputs, menus |
| `elev.2` | `#000000` 45 % alpha, blur 16, offset (0, 6), plus border | Dialog, snackbar, floating bottom bar only |
| `elev.player` | Solid `#E6101116` (alpha 90 % of old panel colour) + 1 px right border | Player panel only |
| `elev.none` | No shadow anywhere on scrolling list content | Remaining surfaces |

No elevation on poster cards, shelves or episode rows. No shadow larger than
blur 16.

### 2.9 Motion tokens

| Token | Duration | Curve |
|---|---|---|
| `motion.instant` | 100 ms | `Curves.linear` |
| `motion.fast` | 150 ms | `Cubic(0.2, 0.0, 0.0, 1.0)` (`standard`) |
| `motion.standard` | 220 ms | `Cubic(0.2, 0.0, 0.0, 1.0)` |
| `motion.enter` | 300 ms | `Cubic(0.05, 0.7, 0.1, 1.0)` |
| `motion.exit` | 200 ms | `Cubic(0.3, 0.0, 0.8, 0.15)` |
| `motion.hero` | 350 ms | `Cubic(0.05, 0.7, 0.1, 1.0)` |
| `motion.imageFade` | 180 ms | `Curves.easeOut` |
| `motion.skeleton` | none (static) | — |

If `MediaQuery.disableAnimationsOf(context)` is true, use 0 ms durations and
plain cuts (no Hero flight, no fade).

### 2.10 Contrast ratios (WCAG 2.1, calculated)

Dark surfaces:

| Surface | `#F4F1FA` text | `#B8B2CC` secondary | `#948DAA` tertiary | `#B9A2FF` accentText | `#34D399` success | `#FBBF24` warning | `#F87171` danger | `#F5C518` star | `#FFFFFF` |
|---|---|---|---|---|---|---|---|---|---|
| canvas `#0C0B12` | 17.54 | 9.59 | 6.20 | 9.02 | 10.19 | 11.73 | 7.08 | 12.01 | 19.59 |
| card `#14121D` | 16.59 | 9.06 | 5.86 | 8.53 | 9.63 | 11.09 | 6.69 | 11.36 | 18.52 |
| raised `#1B1828` | 15.57 | 8.51 | 5.51 | 8.01 | 9.04 | 10.41 | 6.29 | 10.66 | 17.39 |
| high `#272238` | 13.71 | 7.49 | 4.85 | 7.05 | 7.96 | 9.17 | 5.53 | 9.39 | 15.30 |
| selected chip = accentWash over `surface.raised` `#2E234B` | 12.90 | 7.05 | 4.56 | 6.63 | 7.49 | 8.63 | 5.21 | 8.83 | 14.40 |

All normal text on every surface clears AA (4.5:1). Prefer secondary or
primary text on the selected chip. The selected chip is the 18 % accent wash
over `surface.raised`, not over `surface.high` (that blend would be `#382C58`).
Text is never placed on `border.subtle` (`#948DAA` there is 4.41:1).

Fill contrasts:
- White on `accentFill` `#7C3AED`: **5.70:1** (AA).
- White on `accent` `#8557EA`: **4.62:1** (AA); `onAccent` still guards custom accents.
- White on pressed `#6D28D9`: **7.10:1**.
- White on `danger.fill` `#DC2626`: **4.83:1**; do **not** put white text on `#EF4444` (3.76:1).
- White on deep purple `#5B21B6`: **8.98:1**; `#E6DCFF` on `#5B21B6`: **6.86:1**.
- Custom accent presets on white: blue `#3B82F6` 3.68 (fails, `filled()` darkens), violet `#8B5CF6` 4.23 (fails, darkens), teal `#0F9D8F` 3.37 (fails, darkens), amber `#D97706` 3.19 (fails, darkens), rose `#E11D48` 4.70 (passes), sunflower `#FACC15` 1.53 (fails, ink label). Keep using `filled()`/`onAccent()`.

Light theme (preserved, not redesigned): current tokens still pass except
`lightFaint` `#6B7080` on `lightHover` `#ECEEF2` = 4.25:1 (fails). Change
`lightFaint` to `#5F6474`: 5.41 on `#F4F5F8`, 5.90 on `#FFFFFF`, 5.08 on
`#ECEEF2`. Other light ratios: text `#14161C` 16.59–18.08; muted `#4A4F5C`
7.05–8.19; accentText `#6D28D9` 6.12–7.10; success `#15803D` 4.32 on hover
(fails AA normal on hover) → use only on canvas/surface or darken to `#166534`;
warning `#B45309` 4.32 on hover → use `#92400E` on hover if needed; danger
`#B91C1C` 5.57–6.47.

---

## 3. Component inventory

States listed as: default / loading-skeleton / empty / error / pressed /
focused / selected or disabled where relevant. "Selected" uses
`gradient.accentWash` (18 % accent over `surface.raised`); "pressed" uses
`surface.high`; "focused" uses a 2 dp `#8557EA` or `border.strong` outline with
2 dp offset and `InkWell` hover/focus paint only inside the component bounds.

| Component | Screens | States | Notes |
|---|---|---|---|
| `PosterCard` | Home shelves, Search grid | Default; loading = static tonal poster skeleton at same aspect; empty = placeholder with `Icons.movie_outlined`; error image = same placeholder; pressed = 2 % scale down or `surface.high` behind title; focused = 2 dp outline; adult = 18+ pill; compact = 96 dp width | Keep 2:3, title 2 lines, year/star meta, semantics. Hero tag set here in detail slice. |
| `ShelfRow` | Home | Default; loading = `MediaHomeSkeleton` row; empty shelves are filtered out before build; error handled by page | Title row 16 dp, item count caption; horizontal `ListView.separated`; 16 dp leading inbox; gap 8–12 dp; keep fixed height from text scaler. |
| `DetailHero` (new, replaces `_Backdrop`/`SliverAppBar` internals) | Detail movie/TV/anime | Default with backdrop + scrim; loading = skeleton 260 dp with title bar; error image = gradient canvas + title; no artwork = gradient canvas + fallback poster if available; focused not interactive | 220–300 dp responsive; art-inspired backdrop = darkened cover art with `gradient.heroScrim`; no blur. |
| `TitleLogo` | Detail | Loading = plain title; loaded = logo max height 72; error = plain title; selected n/a | Keep `Semantics(label: title, image: true)`. |
| `SeasonPicker` | Detail (series) | Default; loading = poster skeleton + dropdown bar; empty = no season section; error = no season section; pressed/focused on dropdown item | Season poster 84 dp 2:3 with `S<n>` fallback; dropdown opens sheet/list with selected highlight `gradient.accentWash`. |
| `EpisodeBrowser` / `EpisodeTile` | Detail (series) | Loading = 3 static row skeletons (still + 2 text bars); empty = `'No episodes listed for this season.'`; error = falls back to numbered list; pressed = `surface.high`; focused = outline; selected = not applicable | 16:9 still 104 dp (responsive), title 2 lines, overview 2 lines caption, play affordance. |
| `SearchField` | Search, Calendar (shared later) | Empty = hint; focused = accent 1.5 dp border; loading = spinner only in trailing slot (no layout jump); error = error border + message below; clear button visible when text non-empty | 48 dp min height, fill `surface.card`, `radius.card`, leading search icon, trailing clear. Search keeps 400 ms debounce. |
| `FilterChipRow` / `LumoraChip` | Search (kind), Detail (genre), Calendar (status) | Default; selected = `gradient.accentWash` + `text.accent` or purple fill; pressed = `surface.high`; focused = outline; disabled = 40 % opacity | Height 32 dp visual, touch target ≥ 44 dp; label 12 dp. |
| `LumoraButton` (primary / secondary / text) | Detail Watch, Home missing-key, Settings Test/Clear/Check/Use fastest, Player Retry/Next provider | Default; pressed = `accentFillPressed`; focused = 2 dp outline offset; loaded/loading = label changes to `'Testing…'`/`'Checking…'` + disabled; disabled = 38 % fill, no elevation | Primary: flat `accentFill`, 48 dp high for main CTA, 44 dp minimum elsewhere. Secondary: 1 px `border.subtle`, transparent fill. |
| `LumoraAppBar` | Home, Search, Calendar, Settings, Detail (loading/error) | Default; scrolled-under = solid `surface.base` (elevation 0, no tint); search variant has field as title | Keep 20 dp title, back arrow, icon buttons 44 dp with tooltips. |
| `LumoraEmptyView` | Home, Search, Calendar (later), Settings empty provider list if any | Default; with optional hint and optional action; no loading | Centered, 40 dp icon inside subtle `orbGlow` circle, title 16 dp, hint 11 dp. Do not invent empty pages. |
| `LumoraErrorCard` | Home, Search, Detail, Calendar (later) | Error default; retry loading disables button while request runs; detail string optional | Card `surface.card`, `radius.card`, error icon + title + optional detail + Retry; balanced layout, not right-aligned orphan. Keep exact messages. |
| `MissingApiKeyCard` | Home, Search, Detail | Default; pressed button; opens Settings | Keep copy and `'Open Settings'`. |
| `SkeletonPlaceholder` (static) | Home, Search grid, Detail, episode list, Calendar (later) | Static only (no shimmer) | `surface.raised` blocks with `radius.lg`/`sm`, matches final layout dimensions to avoid jump. |
| `SectionHeader` | Home shelf, Settings sections, Detail episodes | Default; overline optional | `titleMedium` 16 dp + optional caption; Settings uses `overline` accent label + description. |
| `StatusBadge` (Confirmed / Estimated / Air date unknown / source) | Calendar (later), Detail optional | Default confirmed; estimated = warning-tinted fill; unknown = neutral; pressed n/a | Pill, 11 dp label, token fills not seeded M3 containers. |
| `HealthDot` | Settings providers, Player panel | Known status (fast/ok/slow/unreachable/timed out); unknown = hollow grey; semantics label preserved | 9 dp dot, 1.5 dp border; keep `healthStatusColor` mapping. |
| `SettingRow` / `ProviderTile` | Settings | Default; disabled provider dimmed; drag state = `surface.high` + elevation 2; focused = outline | Keep reorder handle, radio-style default button, switch, health dot/text. Group inside cards with 16 dp padding. |
| `LumoraBottomNav` (optional later slice) | Root shell only | Selected = purple icon + 2 px `gradient.brandBar` indicator; unselected = `text.tertiary`; focused = outline; badge none | 4 destinations: Home, Search, Calendar, Settings. Hidden on Detail and Player. |

---

## 4. Motion and interaction plan

**Page transitions (no new dependency).** Add a `PageTransitionsTheme` inside
`LumoraTheme.*` in the token slice, so `lib/app.dart` does not change:

- Android: custom `LumoraPageTransitionsBuilder` using one `FadeTransition`
  with a small 8 dp upward `SlideTransition` (enter 300 ms `motion.enter`,
  reverse 200 ms `motion.exit`). No zoom, no shared-axis scale, no blurred
  page surfaces.
- iOS/macOS if ever built: keep platform default or the same builder; this
  project targets Android.
- Push/replace calls stay `MaterialPageRoute`; existing navigation behaviour
  and tests are unchanged.
- When `disableAnimations` is true, duration is 0.

**Poster-to-detail Hero.** In the detail slice, wrap the poster image in
`PosterCard` and the detail hero artwork in a `Hero` with tag
`'media:<item.id>'`. The flight shuttle is a `ClipRRect` (radius `radius.lg`)
holding the same `Image` provider, so the image cache serves both sides with
one decode. Flight duration 350 ms `motion.hero`; reverse uses the route pop.
If the item has no poster URL or `disableAnimations` is true, skip the Hero
(plain route). Hero only connects poster → detail hero; do not put the
detail title text inside the flight.

**Progressive image loading.** Add one shared image widget in the shared
widget slice, then use it in `PosterCard`, backdrop, logo, season poster,
episode still:

- `ResizeImage`/`cacheWidth` based on the laid-out width ×
  `MediaQuery.devicePixelRatioOf(context)` (posters clamp to ≤ 400 px wide,
  backdrops ≤ 1280 px, stills ≤ 480 px) to cut memory on low-end phones.
- `frameBuilder`: when `wasSynchronouslyLoaded` is true show at once;
  otherwise `FadeTransition` 180 ms `motion.imageFade` with
  `AnimatedOpacity`-like `AnimationController`-free `TweenAnimationBuilder`
  or `FadeInImage`-style fade; `loadingBuilder` returns the static skeleton;
  `errorBuilder` returns the placeholder.
- Keep `gaplessPlayback: true` so recycling in the search grid never flashes
  the placeholder.
- Fade only the image, never the text.

**Subtle haptics (`package:flutter/services.dart`).** Import only
`HapticFeedback` (already in Flutter; no dependency):

- `HapticFeedback.selectionClick()`: chip select, season change, tab switch,
  calendar clear.
- `HapticFeedback.lightImpact()`: primary Watch / Retry / Open Settings,
  opening a poster, opening the player panel.
- No haptics on scroll, list rebuilds, pull-to-refresh start, or image load.
- All calls are fire-and-forget; tests use the existing mock platform channel.

**Other interactions.** Pressed feedback uses `InkWell`/`InkResponse` splash
inside clipped bounds (no custom ripples). Pull-to-refresh keeps
`RefreshIndicator` with accent colour. Player panel slide stays 220 ms
`easeOutCubic` until the player slice (then `motion.standard`); tap-to-open
and system back behaviour must not change. No auto-playing carousels, no
parallax beyond the existing `CollapseMode.parallax` capped at the sliver
extent.

---

## 5. Performance budget for low-end Android

Target: smooth scroll and 60 fps transitions on a low-end API 26–28 phone
with 2 GB RAM; no dropped frames from effects. Budget rules:

1. **No real-time blur.** Never use `BackdropFilter`, `ImageFilter.blur` or
   glass panels. The desktop blurred-artwork backdrop is not ported to
   mobile; the "artwork-inspired backdrop" is the cover/backdrop image darkened
   by `gradient.heroScrim` (a plain linear gradient, GPU-cheap).
2. **No large shadows.** Elevation is tonal + 1 px border. Shadow only on
   dialogs, snackbars and floating bottom bar (blur ≤ 16, one at a time).
3. **No unbounded or repeating animations.** Skeletons are static. No shimmer
   loop, no pulsing glow, no marquee, no auto carousel. Every animation ends
   and is ≤ 350 ms.
4. **No offscreen layers.** Do not wrap scrolling content in `Opacity`,
   `ClipPath`, `ShaderMask` or `SaveLayer`. Fade images with `FadeTransition`
   (composited) or `AnimatedOpacity` only on small widgets. Use
   `RepaintBoundary` around poster images and the detail hero.
5. **Image memory.** Decode at display size (section 4); never decode full
   TMDB originals. Keep the image cache at default limits. Placeholders are
   `ColoredBox`/`DecoratedBox` (no extra widgets) and reused.
6. **Lazy lists.** Keep `ListView.builder`/`ListView.separated` and
   `GridView.builder`; do not add `shrinkWrap` outside Settings' existing
   reorderable list. Avoid building full shelf rows offscreen.
7. **Gradients.** Only linear/radial gradients on small header/hero regions;
   no per-item gradients. `gradient.orbGlow` is a small fixed decoration, not
   a shader.
8. **Rebuild scope.** Use `context.select`/`Selector` for `compactCards`,
   `uiScale`, accent and provider health so a settings change does not rebuild
   every poster. No `Theme` lookups inside tight poster builds where a cached
   style can be passed.
9. **Hero cost.** One Hero pair, same image provider → one decode/cache hit.
   Flight has no shadow or blur.
10. **No new dependencies / fonts.** APK size and startup stay unchanged; no
    font assets added without approval.

How each proposed effect stays within budget: page transition = single fade +
8 dp slide on a route (2 layers, 300 ms); Hero = one clipped image flight
(1 layer, 350 ms); image fade = one `FadeTransition` per image (composited,
180 ms); skeleton = static boxes; scrim = one gradient `DecoratedBox`; glow =
one small pre-defined radial gradient; haptics = platform channel call, no
frame work.

Verification for later slices: no specific low-end Android device is
available (decision D7). Profile a representative Android device or emulator
when one is available with `flutter run --profile`, check raster/build times
in DevTools for Home scroll, Search grid, Detail, and poster→detail
transition, and record the actual device model, Android version and build
mode in the report. Stage 1 did not run this.

---

## 6. Responsive plan

Breakpoints (logical dp width, shortest side for tablets):

| Class | Width | Phones / tablets |
|---|---|---|
| Small phone | < 360 | 320–359 dp phones |
| Phone | 360–599 | Most phones incl. 390×844 golden size |
| Medium | 600–839 | Small tablets, foldables, large landscape phones |
| Expanded | ≥ 840 | Tablets landscape, desktop-class |

Layout rules:

- **Page padding:** 16 dp phone (small and normal), 24 dp medium/expanded.
  Content max width: 720 dp for detail/settings/calendar on medium+ (centered),
  grid can use full width.
- **Home shelves:** poster width = `120 * uiScale` on ≥ 360 dp, `108 * uiScale`
  on < 360; compact `96 * uiScale` (keep `PosterCard` constants);
  shelf gap 24 dp; horizontal padding 16 dp. On medium+ show more posters per
  viewport; do not add a second column layout not asked for.
- **Home header (later):** optional brand/hero block: 180 dp phone portrait,
  140 dp landscape; collapses into the AppBar on scroll; text respects safe
  area.
- **Search grid:** crossAxisCount 3 (small/phone, preserves existing test),
  4 on medium, 5 on expanded, 6 on expanded landscape when width ≥ 1000.
  Spacing 12 dp phone / 16 dp tablet. Use a `mainAxisExtent` derived from card
  width rather than fixed `childAspectRatio` so text scaling cannot overflow.
- **Detail:** hero height 220 dp small, 260 dp phone, 300 dp medium+; content
  max width 720 dp; season poster 64 dp on small, 84 dp normally, 96 dp
  medium+; episode still 88 dp on small, 104 dp normally, 128 dp medium+.
  Landscape phone: hero 200 dp and content max width 720 dp centered; keep
  single column (no two-pane detail in this plan).
- **Settings:** card groups with 16 dp padding; on medium+ max width 720 dp
  centered; provider tile keeps drag handle + expandable text + radio +
  switch, with text ellipsis and 44 dp targets.
- **Calendar (later):** max width 720 dp centered; rows align status badge on
  trailing edge; on narrow screens let status wrap below the date line.
- **Player (later, Agent C's area):** keep landscape lock, panel width 280 dp
  but clamp to `min(280, width * 0.45)` on short/wide screens; panel uses
  `SafeArea` for left/top/bottom; handle respects cutout inset. No layout
  change until that slice.
- **Safe areas:** use `MediaQuery.paddingOf` / `SafeArea`. Scaffolds keep
  content below the status bar; AppBar background `surface.base` fills behind
  the status bar with light status icons (`SystemUiOverlayStyle.light`). In
  landscape, add left/right safe-area padding to page content (not to the
  detail hero image, which may extend under the cutout, but text must stay
  inside). Bottom padding on scroll views must include
  `MediaQuery.viewPaddingOf(context).bottom`; when a bottom nav exists, add
  its height + safe bottom. Detail CTA and episode list avoid the gesture bar.
- **Text scale and UI scale:** system text scale up to 1.6 and `uiScale`
  0.8–1.3 must not overflow (existing test). Never put text in fixed-height
  boxes; use `minimumSize` and `ConstrainedBox`. Do not multiply scaling twice.
- **Orientation:** app allows both portrait and landscape for Home, Search,
  Detail, Calendar, Settings; only the Player locks landscape while open and
  restores portrait on exit (existing behaviour). Do not lock orientation
  globally.

---

## 7. Implementation plan in slices

Each slice is its own branch from latest `origin/main` and its own PR (plain
push, no force-push, no merge by the agent). No two slices own the same file.
Docs `docs/TODO.md` and `docs/DONE.md` are never edited. `pubspec.yaml` is
never edited without approval. Goldens are local-only and regenerated on the
reference machine.

| Slice | Branch | Owns (exact files) | Depends on | Notes |
|---|---|---|---|---|
| 0. Audit + design system (this) | `feature/mobile-design-system` | `docs/mobile-design-system.md`, `docs/mobile-design/` | — | Docs only. No screen work starts until final approval. |
| 1. Design tokens + theme primitives | `feature/mobile-design-tokens` | `lumora/mobile/lib/theme/lumora_theme.dart`, new `lumora/mobile/lib/theme/lumora_tokens.dart` (optional split), `lumora/mobile/test/data/lumora_theme_test.dart`, new `lumora/mobile/test/data/lumora_tokens_test.dart` | Slice 0 final approval | Replaces the old dark palette as confirmed in D1. Adds new surface/accent/text/motion tokens, typography, radii, `PageTransitionsTheme`, separate `accentFill()`/`accentText()` logic (D3) and the `lightFaint` fix (D6). System fonts only (D2). Updates the locked old dark hex expectations in the theme test. Does not touch `app.dart` or any screen. |
| 2. Shared mobile components | `feature/mobile-design-components` | new `lumora/mobile/lib/ui/common/*.dart` (button, chip, image, skeleton, state views, section header, status badge), new `lumora/mobile/test/ui/common/*.dart` | Slice 1 | New files only. No existing screen imports change yet. |
| 3. Home + Search + media widgets | `feature/mobile-design-home-search` | `lumora/mobile/lib/ui/media/media_home_page.dart`, `media_search_page.dart`, `lib/ui/media/widgets/poster_card.dart`, `shelf_row.dart`, `state_views.dart`, `media_colors.dart`, new `lib/ui/media/widgets/*`; tests `test/ui/media/media_home_page_test.dart`, `media_search_page_test.dart`, `poster_card_test.dart`, `media_extras_test.dart`, `goldens_test.dart` | Slice 2 | Finalises `PosterCard`, `ShelfRow`, state views as public API for Detail. Adds Hero wrapper on poster. Regenerates home/search goldens locally. |
| 4. Detail | `feature/mobile-design-detail` | `lumora/mobile/lib/ui/media/media_detail_page.dart`, new `lib/ui/media/widgets/detail_*.dart`; tests `test/ui/media/media_detail_page_test.dart`, `media_extras_test.dart` (logo/uiScale parts), `goldens_test.dart` (detail cases) | Slice 3 (for shared media widgets) | `media_extras_test.dart` is shared with slice 3 — sequence: merge slice 3 first, then slice 4, or split the test file by agreement. Hero from poster, new hero/backdrop, season/episode browser. |
| 5. Settings | `feature/mobile-design-settings` | `lumora/mobile/lib/ui/settings/settings_page.dart`, `provider_health_view.dart`, new `lib/ui/settings/*.dart`; tests `test/ui/settings/settings_page_test.dart`, `test/ui/settings/goldens/settings_page_golden_test.dart`, `provider_order_test.dart` (only if needed) | Slice 2, plus Agent C's report confirming no open edits in `lib/ui/settings/` (D8) | Can run in parallel with 3 (disjoint files) after that confirmation. Regenerates settings goldens locally. |
| 6. Calendar | `feature/mobile-design-calendar` | `lumora/mobile/lib/ui/calendar/calendar_page.dart`, new `lib/ui/calendar/*.dart`; `test/ui/calendar/calendar_page_test.dart` | Slice 2 **and Agent C's calendar report; do not assume its branch has merged** | Must wait for Agent C's report and merge before assigning this slice. Do not edit `lib/ui/player/` or `lib/ui/settings/`. |
| 7. Player + panel | `feature/mobile-design-player` | `lumora/mobile/lib/ui/player/player_page.dart`, `player_panel.dart`; tests `test/ui/player/player_page_test.dart` | Slice 2 **and Agent C's player report; do not assume its branch has merged** | Must wait for Agent C's report and merge before assigning this slice. Apply tokens to panel/handle, keep keys, sizes, orientation, back and one-WebView behaviour. |
| 8. Bottom navigation (optional later slice, approved in D5) | `feature/mobile-bottom-nav` | `lumora/mobile/lib/app.dart`, `lib/nav.dart`, new `lib/ui/shell/app_shell.dart`; `lib/ui/media/media_home_page.dart` (remove duplicate app-bar actions if accepted), `media_search_page.dart` (autofocus flag); tests `test/nav_test.dart`, `test/ui/media/media_home_page_test.dart`, `media_search_page_test.dart`, `test/ui/calendar/calendar_page_test.dart`, `test/ui/settings/settings_page_test.dart`, new `test/ui/shell/*` | Slices 3, 5 and 6 done; after 7 is optional. Wait for Agent C's reports before touching `app.dart`/`nav.dart` | Four destinations: Home, Search, Calendar, Settings. Hidden on Detail and Player. Single owner of all touched files. Must not run in parallel with any of 3–7. Architectural changes below. |

Parallel safety: after slices 1 and 2 are merged, slices 3 and 5 touch
disjoint directories. Slices 6 and 7 start only after Agent C's reports and
merges (D8), then touch disjoint directories. Slice 4 waits for slice 3
because both use `media_extras_test.dart` and the final media widget API.
Slice 8 is last because it changes navigation entry points and shared
`app.dart`/`nav.dart`.

**Optional bottom navigation: what it changes.** Today Home is the root page
and Search, Calendar and Settings are pushed routes. A bottom bar over the
existing four screens changes the app shell, not the screens' content:

- Root becomes a new `AppShell` with `NavigationBar` (4 destinations) and an
  `IndexedStack` (or `Navigator` per tab) so each tab keeps its scroll and
  state. Detail pages push above the shell on the root navigator, so the bar
  hides on detail and the player stays full-screen above everything.
- Home's AppBar loses the three action icons (or keeps them, which duplicates
  the bar — recommend removing them); callers of `openSettings` from
  `MissingApiKeyCard` and "Enable a provider" switch to the Settings tab
  instead of pushing a route. Tests that tap the Search/Settings icons on Home
  must be updated in slice 8 only.
- Search becomes a persistent tab: it should not autofocus on every tab
  switch; add an optional `autofocus` / embedded mode so the existing pushed
  route (if kept) behaves the same.
- Calendar gains a permanent entry; its back arrow disappears when shown as a
  tab.
- Android back: from a non-Home tab, back returns to Home tab, then exits.
- Settings stays the same two-tab page; its internal tab state is preserved.
- No new features (no watchlist, Continue Watching or profile) are added by
  this slice.

---

## 8. Risks and confirmed decisions

**Risks**

1. **Agent C overlap.** `lib/ui/player/` and `lib/ui/calendar/` are being
   edited now. Slices 6 and 7 must wait for Agent C's reports and cannot
   assume the branches have merged (D8); any rebase can change line numbers
   and tests.
2. **Locked theme tests.** `test/data/lumora_theme_test.dart` asserts old dark
   surface hex values (`#0F1014`, `#16181D`, `#2A2D36`). The token slice
   changes these expectations deliberately; CI will fail until that slice
   updates them in the same commit.
3. **Golden drift.** Goldens are local-only and pixel-exact. Any visual slice
   must regenerate them on the reference machine; CI does not cover goldens,
   so a stale PNG can slip through locally.
4. **Custom accents.** The app allows six accents plus future custom ones.
   Fixed purple `accentText` conflicts with Teal/Amber/Rose. The contrast guard
   `filled()`/`onAccent()` stays for fills. `accentText()` is a separate
   contrast function (D3). It must keep the default purple look and all
   existing accent tests green.
5. **Text scale 1.6 + UI scale 1.3.** Dense rows (episode tiles, provider
   tiles, shelf heights) are easy to overflow. Every slice must keep the
   existing overflow tests green and add layout checks where a new fixed
   height is introduced.
6. **Performance claims.** Mobile performance must be measured on a
   representative Android device in a profile build when one is available, and
   the actual device and environment must be reported (D7). Stage 1 did not
   run any device test.
7. **Light theme.** The new tokens are dark-first. Light mode keeps the
   current palette plus the `lightFaint` fix (D6); a deeper light redesign is
   not part of this plan.
8. **Android system UI.** Edge-to-edge defaults and status bar icon colour
   must be verified on API 26+ devices; AppBar colour currently paints behind
   the status bar.

**Decisions confirmed by review**

- **D1 — Old theme hex values.** Confirmed: slice 1 replaces the old dark
  palette with the Eclipse palette and updates `lumora_theme_test.dart` in the
  same PR.
- **D2 — Fonts.** Confirmed: system fonts only. No new dependency and no
  `pubspec.yaml` change.
- **D3 — Accent text.** Confirmed: derive `accentText` independently with its
  own contrast check (section 2.2). Keep it separate from `accentFill` and
  `filled()`.
- **D4 — Art-inspired backdrop.** Confirmed: no blur on mobile. The hero
  backdrop is darkened artwork with the gradient scrim.
- **D5 — Bottom navigation.** Confirmed as an optional later slice (slice 8).
  Four destinations: Home, Search, Calendar and Settings. Keep the bar hidden
  on Detail and Player.
- **D6 — Light theme.** Confirmed: preserve the existing light palette and
  apply only the documented `lightFaint` contrast correction.
- **D7 — Performance device.** Confirmed: no specific low-end Android device
  is available. Profile a representative device when possible and report the
  actual model, Android version and build mode.
- **D8 — Agent C coordination.** Confirmed: wait for Agent C's player and
  calendar reports before assigning overlapping files. Do not assume that its
  branches have merged.

---

## Appendix — files inspected

Mobile: `lib/app.dart`, `lib/main.dart`, `lib/nav.dart`,
`lib/theme/lumora_theme.dart`, `lib/data/settings_store.dart`,
`lib/ui/media/media_home_page.dart`, `media_search_page.dart`,
`media_detail_page.dart`, `lib/ui/media/widgets/{poster_card,shelf_row,state_views,adult_badge,media_colors,media_scale}.dart`,
`lib/ui/calendar/calendar_page.dart`,
`lib/ui/player/{player_page,player_panel}.dart`,
`lib/ui/settings/{settings_page,provider_health_view}.dart`,
`branding/{README.md,lumora-logo-dark.svg,lumora-logo-transparent.svg}`,
`README-mobile.md`, `pubspec.yaml`, `analysis_options.yaml`,
`dart_test.yaml`, `docs/mobile-contract.md`, and the mobile tests under
`test/` listed in section 1. Desktop `lgl/` was not modified.
