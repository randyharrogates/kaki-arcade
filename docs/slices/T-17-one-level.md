# T-17 — One Tabao Rush level end to end

Goal: play catalogue level 1 in the real console with 1–8 cooks, chicken rice orders,
results, and mid-round spectators who play in the next round.

Requirements: TR-051, TR-056, TR-040, PERF-001, PERF-010, PERF-024. The perf scenario also records
PERF-012 on development builds. Frame and latency budgets remain pending browser runs.

Acceptance:
- The real round and tutorial hand-off use catalogue level 1; practice keeps its own kitchen.
- Chicken rice is introduced through the level's allowed dish list.
- At 1, 4 and 8 cooks, orders arrive, sampled inputs complete and serve chicken rice,
  scoring, stars and the round endpoint use the normal rules.
- Mid-round joiners see “Watch until the next round”; Play again seats them as cooks.
- Both kitchens are rasterised and uploaded before readiness; copies use the prepared level id, and unknown ids throw.
- PERF-024 reports manifest decoded bytes and unique uploaded RGBA texture-source bytes,
  including generated kitchen, backdrop and panel sources, against 256,000,000 bytes.

Level data: keep the existing station footprint and baked collision exports. Level 1 allows
only chicken rice; repurpose its kopi crate as a third chop board so there is no unused
ingredient crate outside the allowed recipes. Existing rice, plating, serving, plates, sink,
return counter and bin remain. The extra board also preserves sufficient eight-cook chopping
capacity. Round 2 regenerated level JSON and all three backgrounds, anchors and render stamps.
Round 3 removes the unused Drinks station (tile 8) and cup rack (tile 64), replacing both
with plain counters. All remaining station positions and the walkable floor stay fixed.
The existing generator refreshed level JSON; the integrator re-rendered terrazzo, tile and golden with `pipeline.py --render` (stamps fresh; drinks station and cup rack gone from backgrounds and anchors).

UAT script: `uat/slices/T-17-one-level.mjs` uses the console at 1920×1080. A solo cook skips
the tutorial, prepares rice, chops chicken and cucumber, assembles and serves a plate, then
reaches results. A genuinely new room starts with three cooks; phone four joins during play,
then phones five to eight join. Spectators watch; Play again seats all eight, who move.
Stills cover the recipe and both spectator/admitted states; strips cover serving and movement.
Both endpoints run on real time so the host disconnect deadlines stay aligned with phone heartbeats. The solo phone is cleared and reused in the new room; the room code must change. Ready checks use the active controller layout, and movement strips capture while the stick is held.

Perf: `uat/perf/tabao-rush-console.mjs` runs eight real paired phones through the whole
210-second round, with stick and button input on every phone for over 60 seconds. Development
captures observe trusted presses, local feedback, input-channel receipt and consumption by the
real game step. Production runs measure frames only. `texture-memory.json` records both memory
figures. Level 1 is the only implemented console round; reassess the busiest-level declaration when later levels ship. The current manifest reports 68,600,688 decoded bytes at full detail and 19,412,700 at half detail; the runtime figure is pending the browser run.

Out of scope for round 3: additional levels, new art direction, browser execution, Blender,
shared trackers, contracts, dependencies and commits.

## Close-out

Round 1 supplied the level/rules changes, recipe driver, renderer preparation and texture
accounting, unit/conformance coverage, UAT script and real-console perf scenario. Round 1b
corrects the conformance script to acknowledge current seats during join/leave replay,
moves drink-specific validator regressions to the full test kitchen, and hardens the inline
UAT setup, Ready checks, movement strips and round-end timing.

Permitted verification (sequential, `VITEST_MAX_WORKERS=2`, each below ten minutes):
- Tabao Rush non-DOM Vitest: **41 files, 441 tests passed**, 316.91 s, using the brief's three exclusions.
- `pnpm exec tsc -b tsconfig.build.json`: **passed** after the final edits.
- ESLint on every changed source/script from round 1 and round 1b: **passed**, zero warnings.
- `pnpm run lint:design`: **passed**, 585 files scanned.
- After action revision/type fixes, the focused recipe/spectator tests passed again: **5 passed**;
  the conformance case was filtered out of this short follow-up (it passed in the full run).
- `git diff --check`: **passed**.

Logs: `uat/evidence/T-17-one-level/round1b-{vitest,tsc,eslint,design-lint,focused}.txt`.
The first full run exposed two stale drink fixtures and the one-shot Ready conformance script;
these were corrected before the passing full run. TypeScript and lint also exposed unfinished
round 1 typing/lint work, now fixed. Those checks describe round 1b only. Commits c3710e87 and a405b58e subsequently changed
level data and regenerated all three level 1 backgrounds and anchors. Round 3 makes no commit.
No screenshot or performance acceptance is claimed.

### Round 3 review corrections

Round 2 followed the mistaken “fix the rules, not the test” instruction and removed picker
membership revision bumps. This breached layout conformance: joining and leaving change
other phones’ cook cells. Round 3 restores the bumps and reads live revisions in FirstShift,
conformance Ready actions and the timer membership test. New coverage keeps the picker open
and checks join and leave revisions separately; timer coverage retains zero/one cooks plus
a spectator. TR-040 coverage checks no drinks/cups, the tile 4 board and the floor footprint.

The renderer prepares and retrieves kitchens by level id, with a structured-copy regression
and an unknown-id rejection. ROUND_LEVEL now lives in levels/round.ts, removing the
rules/level → loader import cycle. The endpoint comment states that a custom endTick wins.
The development perf observer associates peers with their seat messages and resolves the
actual player id from game state; channel creation order no longer determines attribution.
A fake-peer test covers an unrelated channel created first and a player id unrelated to seat.
The batch perf run must still confirm receipt/applied events through the shared Vite module.

The integrator’s round 3 UAT at a405b58e failed at the rice pot: targetTile was null instead
of 6. Evidence is in uat/evidence/T-17-one-level/round3/. The script now asserts arrival at
every route tile after at most 60 attempts, then faces the station with up to 30 short,
0.2-strength nudges. Both failures identify the target and attempt limit. This fix has only
static checking here; the integrator runs batch UAT under D-318.

PERF-024 limitation: uploadedTextureBytes is sampled once before ready. Panel canvases resized
after readiness are not re-measured; the texture report must state this limit. Manifest and
runtime texture acceptance remain pending the batch measurement.

Round 3 checks ran one at a time with VITEST_MAX_WORKERS=2 and a 15-minute limit:
- Final non-DOM/non-browser Vitest on games/tabao-rush and apps/web/src/phone-input.test.ts:
  **43 files, 453 tests passed**, 332.01 s.
- Platform-kit conformance for Tabao Rush (whole match, picker, tutorial, level 1), plus
  refreshed level-data and perf attribution regressions: **6 files, 64 tests passed**, 143.56 s.
- Build TypeScript, including the UAT script: **passed**.
- ESLint on all changed TypeScript/MJS files: **passed**, zero warnings.
- UAT `node --check`, generated JSON `--check` and `git diff --check`: **passed**.

The initial full run had 451 passes and one counter-position assertion loaded before its
correction from tiles 7/63 to 8/64. Both the focused rerun and final full run passed. Initial
TypeScript errors (Anchor facing inference, optional kitchens assignment) and lint errors
were corrected before the final passing checks. No DOM/browser test, UAT, perf or Blender
run was performed in this round. Logs: uat/evidence/T-17-one-level/round3-fixes/.

## Requests

Integrator: re-render the three stale backgrounds below with their anchors, collision exports
and pipeline stamps, then run DOM tests, batch UAT and development/production perf. Review all
stills, strips and texture reports; update shared trackers after review. Old renders remain
untouched in this round.

Files requiring re-render (all under assets/src/tabao-rush/levels/kopitiam-first-shift/):
- terrazzo/background.png
- tile/background.png
- golden/background.png

Each job also regenerates its look’s anchors.json and collision.json and refreshes the
pipeline render stamp. Run sequentially from the repo root:

```sh
python3 tools/assets/pipeline.py --render --only level-kopitiam-first-shift-terrazzo --no-pack
python3 tools/assets/pipeline.py --render --only level-kopitiam-first-shift-tile --no-pack
python3 tools/assets/pipeline.py --render --only level-kopitiam-first-shift-golden --no-pack
```

Level JSON was regenerated using `node tools/assets/export_levels.mjs` (no rendering).

## Integrator commands

```sh
export KAKI_PORT_WEB=6330 KAKI_PORT_SIGNAL=6331 KAKI_PORT_UAT=6332
VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/web/src/tabao-cook-picker.dom.test.ts apps/web/src/tabao-cook-picker-motion.dom.test.ts apps/web/src/tabao-tutorial.dom.test.ts
pnpm uat -- T-17-one-level --phones 8 --headed --timeout-min 15 --max-mb 48 --out round3-fixed
pnpm perf -- tabao-rush-console --phones 8 --build development --slice T-17-one-level --out perf-dev-round3
pnpm perf -- tabao-rush-console --phones 8 --build production --host-browser chrome --slice T-17-one-level --out perf-prod-round3
```

Production PERF-001 needs the documented 60 Hz display guard; development input measurements
use eight paired browser contexts and do not establish physical-phone Wi-Fi latency.
