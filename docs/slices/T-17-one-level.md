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
The endpoint advances the host clock with bounded `runFor` calls, not a wait on a paused clock.

Perf: `uat/perf/tabao-rush-console.mjs` runs eight real paired phones through the whole
210-second round, with stick and button input on every phone for over 60 seconds. Development
captures observe trusted presses, local feedback, input-channel receipt and consumption by the
real game step. Production runs measure frames only. `texture-memory.json` records both memory
figures. Level 1 is the only implemented console round; reassess the busiest-level declaration when later levels ship. The current manifest reports 68,600,688 decoded bytes at full detail and 19,412,700 at half detail; the runtime figure is pending the browser run.

Out of scope: dish progression, additional levels, art changes, browser execution, shared
trackers, contracts, dependencies and commits.

## Close-out

Implementation and permitted verification are in progress. No browser, UAT or perf run has
been performed; no screenshot or performance acceptance is claimed.

## Requests

Integrator: run the DOM tests, UAT and development/production perf commands in the hand-off,
open every still and strip, review the texture report and integrate shared tracker updates.
