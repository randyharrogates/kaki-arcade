# T-20 — Baked level background

## Goal and scope

TR-051, PERF-024, PLAT-034 (OQ-057, D-323): display the round's baked atlas,
retain changing overlays, prepare textures before Ready and preserve room-chip space.
Round 1b changes only host code/tests and this note. No assets, trackers, dependencies,
network, Blender, DOM/browser tests or commits.

## Implementation and acceptance

- `preload` exposes optional level-background records. Background atlases are limited
  to the round and tutorial levels reachable today; the catalogue's test kitchen is
  not reachable from the round and its background is not decoded or uploaded.
- `createScreen` prepares distinct tutorial/round/initial kitchens before Ready.
  Missing baked frames fail preparation. Only a level without a baked record calls
  `drawKitchen`; the tutorial retains that fallback.
- Baked frames use full-resolution trim offsets and divisor scale. Assets own their
  atlas textures; generated kitchens and panel rasters have separate ownership.
- The bake has no words. Station plaques remain visible over it; `bakedBodies` is
  not used for hiding. Crate, labelled counter and extinguisher names use the same
  plaque-strip helper in `panels.ts`. Their small pre-rendered strips are prepared
  before upload, selected by level and hidden on the tutorial. Changing items,
  cues, progress, timers and fire keep their existing paths.
- The strip origin is derived from projected TILE × DEPTH and the 34 px strip token.
  Content bounds are the kitchen rectangle raised to the baked wall tops (`WALL_Z` 1.2,
  as in `tools/blender/levels.py`), including stage translation, plus other visible
  overlays and, during play, the first order-card slot (the card arrives after the
  room chip places itself). Background and label plaques are excluded from raster
  boxes; the plaques sit within the kitchen rectangle. On level 1 every corner is
  then taken, so the room chip uses its compact top-right fallback: the code stays
  readable, the join address is not shown during play (integrator, D-332).
- `preload` decodes only the backgrounds of reachable levels (round and tutorial)
  and returns baked records only for those, so any other level (the dev renderer's
  test kitchen) draws the generated kitchen instead of failing.
- The anchor test guards the TypeScript projection against Python `project()` in
  `tools/blender/levels.py`, which produces the packed station anchors. It does not
  measure rendered pixels. Pixel alignment is shown by the reviewed stills; those
  stills are earlier evidence, not fresh UAT of this round.
- Screen tests inspect the mounted screen's plaques and cues, actual label visibility
  and texture sizes, non-zero trim at both details, full-board canvas count, the
  registered content provider and `adaptiveCorner` returning the compact top-right
  fallback on level one; `assets.test.ts` checks only reachable backgrounds decode
  and carry baked records.

## PERF-024 accounting

`trTextureBytes` counts uploaded physical RGBA sources once, including shared atlas
pages, panel rasters, tutorial fallback and console backdrop. Relative to HEAD
0e5aed76, remove the full-board label canvas, add three 120 × 34 strips (48,960 bytes),
and remove the unused test-kitchen atlas (8,294,400 full / 2,073,600 half).

Calculated pre-Ready `trTextureBytes` for a normal level-one mount:

| Detail | Before (0e5aed76) | After round 1b | Saved |
| --- | ---: | ---: | ---: |
| Full | 105,653,864 | 89,114,024 | 16,539,840 |
| Half | 50,245,076 | 39,926,036 | 10,319,040 |

After-round atlas sources total 65,583,984 / 16,395,996 bytes. The existing
13-station panel pool is 6,892,280 bytes; the three new strips add 48,960;
two generated full-board sources total 16,588,800. Canvas height truncates
TILE × DEPTH to 103 pixels. These are source-size calculations, not new browser
measurements. The dataset is sampled once before Ready; browser PERF-024 and
quiet-machine PERF-001 acceptance remain integrator work.

## Verification

Checks ran one at a time, each below the 15-minute cutoff, with
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Non-DOM/non-browser Vitest on `games/tabao-rush`: **45 files, 462 tests passed**,
  400.76 s. The new preload test was added after that run's discovery.
- Final focused Vitest on screen, assets and content bounds: **3 files, 22 tests
  passed**, 3.65 s, covering all final test changes including preload.
- `pnpm exec tsc -b tsconfig.build.json`: **passed**, 6.27 s on the final run.
  Two new assertion typing errors were corrected before the passing run.
- ESLint on all seven changed/new TypeScript files: **passed**, zero warnings,
  2.06 s. Test-stub lint findings were corrected before the final run.
- `pnpm run lint:design`: **passed**, 0.31 s.
- `git diff --check`: **passed**.

Logs: `/tmp/t20-1b-{vitest,focused,tsc,eslint,design}.log`.
No DOM or browser tests ran. No browser measurements or new UAT evidence claimed.

## UAT script

Integrator: capture current-commit full/half level one at 1 and 8 cooks; inspect top
and bottom rows, plaques, held/thrown/station items, fire, cues and target rings.
Show tutorial fallback and transition to the bake with no blank frame or new loads.
Read the room chip's `data-fit` (expect `fallback`, compact top-right, D-332) and `trTextureBytes` at both details.
Show emptied and stocked racks side by side, and a cook at the Plate counter (the
cook covers the "Plate" word in t20-look4 03). Run T-07-tv-renderer (the test kitchen
draws its generated kitchen). Integrator stills t20-look4 to t20-look6 were shot on
uncommitted trees ahead of the commit their REPORT.md names; re-shoot in the batch.

## Close-out

Round 1b implementation and requested automated checks pass, ready for integrator
review. No visual or performance acceptance claimed.

## Requests

- Baked plates on the racks and the Plate station: OQ-060, re-baked in A-06b (D-331).
- Flat margin around the kitchen: OQ-061, board put to Randy; trim applies until he
  picks (D-331), re-baked in A-06b.
- Randy: resolve 21 px plaque words (Chicken, Cucumber, Rice pot) against the 34 px
  in-play floor. This round retains existing D-257 fitting behaviour.
- Integrator: run and inspect batch UAT and quiet-machine performance, refresh evidence,
  obtain independent review and update shared trackers after acceptance.
