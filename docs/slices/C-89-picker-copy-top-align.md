# C-89 — Picker copy top alignment

## Goal and scope

Restore A-09 close-out item 7 / D-199 alignment in the expanded TV picker
(PLAT-005, PLAT-006, PLAT-025). Only shell picker CSS, its regression tests and
this slice's evidence/note are changed. Focused, unexpanded hero geometry and the
separate settings layout are outside scope.

## Cause

The no-settings expanded grid still used `minmax(0, 1fr) auto` rows and a 21 px
gap. The first row therefore absorbed spare height. Its picture inherited
`align-self: center` from the shared hero picture rule, while the copy used
`align-content: start`. That centred the picture below the copy's first line box.
The heading's leading and margins were not the cause. The existing 13 px rules
were restricted to expanded cards containing a direct settings slot, so the
ordinary start state missed them.

## Change and acceptance

Expanded live content and expanded frozen snapshots now use content-sized rows,
start-aligned row packing, 13 px vertical padding, 34 px horizontal padding and a
13 px row gap. Their picture explicitly aligns to the start. Thus the first
heading line box and picture start together and the next row follows the taller
column by 13 design px. Existing settings-specific overrides retain their
separate picture/metadata/settings arrangement. No new tokens or dependencies.

Acceptance: at 1920×1080, 1280×720 and 3840×2160, for each game with 1, 2 and 8
players, expanded states with picture beside copy have a heading/picture top
difference of at most 1 screen px and a “Who’s in” gap of 13 ± 1 design px.

## Tests and evidence

- `apps/web/src/picker-copy-alignment.test.ts`: non-DOM CSS guard, **1 test passed**.
  Command: `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/web/src/picker-copy-alignment.test.ts`.
- `apps/web/src/picker-copy-alignment.dom.test.ts`: **not run**, for the integrator.
  Uses the real GamePicker with phone players, start, starting and start-error
  states, all games/counts/sizes above, and production frozen snapshots. Uses
  reduced motion, waits for fonts, animation completion and two frames before
  measuring settled rects. Measures line-box top, gap below the taller column and
  13 px picture top inset. Image decoding is stubbed; CSS controls the media size.
- Both requested TypeScript checks, changed-file ESLint and design lint: results
  recorded in `uat/evidence/C-89-picker-copy-top-align/REPORT.md` and adjacent logs.

## UAT script (integrator)

1. Run the named DOM test. Re-run C-09 through the demo start state at each TV
   size with each game and 1, 2 and 8 players; let the tiles settle.
2. Measure heading line-box top minus picture top (absolute value ≤1 screen px)
   and “Who’s in” heading top minus the taller column bottom (13 ± 1 design px).
3. Inspect stills and Select/Back strips, including frozen expansion content;
   confirm focused picker heroes and separate settings cards retain their layout.

## Close-out

Implementation and permitted static checks complete; DOM geometry, visual UAT
and independent review remain pending. No DOM tests, UAT, performance runs,
installs, network or git commands were run. No separate app fault was found.
The supplied rerun11 measurement is baseline evidence only; no new browser
measurement or visual pass is claimed.

## Requests

Integrator: run `apps/web/src/picker-copy-alignment.dom.test.ts`, inspect C-09
stills/strips, review and integrate. Shared trackers and decision records remain
integrator-owned.
