# T-17 — One Tabao Rush level end to end

Goal: play catalogue level 1 in the real console with 1–8 cooks, chicken rice orders,
results, and mid-round spectators who play in the next round.

Requirements: TR-051, TR-056, PERF-001, PERF-010, PERF-024. The perf scenario also records
PERF-012 on development builds. Frame and latency budgets remain pending browser runs.

Acceptance:
- The real round and tutorial hand-off use catalogue level 1; practice keeps its own kitchen.
- Chicken rice is introduced through the level's allowed dish list.
- At 1, 4 and 8 cooks, orders arrive, sampled inputs complete and serve chicken rice,
  scoring, stars and the round endpoint use the normal rules.
- Mid-round joiners see “Watch until the next round”; Play again seats them as cooks.
- Both kitchens are rasterised and uploaded before readiness; unknown subsequent levels throw.
- PERF-024 reports manifest decoded bytes and unique uploaded RGBA texture-source bytes,
  including generated kitchen, backdrop and panel sources, against 256,000,000 bytes.

Level data: keep the existing station footprint and baked collision exports. Level 1 allows
only chicken rice; repurpose its kopi crate as a third chop board so there is no unused
ingredient crate outside the allowed recipes. Existing rice, plating, serving, plates, sink,
return counter and bin remain. The extra board also preserves sufficient eight-cook chopping
capacity. No generated art or asset manifest is edited.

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

Out of scope: dish progression, additional levels, art changes, browser execution, shared
trackers, contracts, dependencies and commits.

## Close-out

Round 1 supplied the level/rules changes, recipe driver, renderer preparation and texture
accounting, unit/conformance coverage, UAT script and real-console perf scenario. Round 1b
corrects the conformance script to acknowledge current seats during join/leave replay,
moves drink-specific validator regressions to the full test kitchen, and hardens the inline
UAT setup, Ready checks, movement strips and round-end timing. No further level-data change.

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
round 1 typing/lint work, now fixed. No browser, UAT or perf
run has been performed; no screenshot or performance acceptance is claimed. No commit is
made, following the round brief.

## Requests

Integrator: run the DOM tests, UAT and development/production perf commands in the hand-off,
open every still and strip, review the texture report and integrate shared tracker updates.

## Integrator commands

Run these one at a time from this worktree. Browsers are deliberately left to the integrator.

```sh
export KAKI_PORT_WEB=6330 KAKI_PORT_SIGNAL=6331 KAKI_PORT_UAT=6332
VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/web/src/tabao-cook-picker.dom.test.ts apps/web/src/tabao-cook-picker-motion.dom.test.ts apps/web/src/tabao-tutorial.dom.test.ts
pnpm uat -- T-17-one-level --phones 8 --headed --timeout-min 15 --max-mb 48 --out round1b
pnpm perf -- tabao-rush-console --phones 8 --build development --slice T-17-one-level --out perf-dev-round1b
pnpm perf -- tabao-rush-console --phones 8 --build production --host-browser chrome --slice T-17-one-level --out perf-prod-round1b
```

Review all stills and strips, plus both `texture-memory.json` files and performance reports.
Production PERF-001 needs the documented 60 Hz display guard; development input measurements
use eight paired browser contexts and do not establish physical-phone Wi-Fi latency.
