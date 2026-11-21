# T-12b — Bots on every co-op level

Requirements: TR-053, TR-006; D-366. Round 1, branch
`issue/T-12b-bots-every-level`. Round 1 was committed by the integrator as `4cfed497`. The round-2 commit also belongs to the integrator after review; this worktree
supplies uncommitted changes.

## Causes and changes

- Plating and order ownership assumed one counter. Each plating counter now owns
  a compatible recipe and the actual container ID; lifting the container releases
  that portion. Order claims account for oldest matching service and completed
  dishes already being carried. Empty compatible containers can switch to an
  unserved recipe so recurring recipes do not starve less frequent orders.
- `drink` is a recipe category, while crates and cooked items say `kopi` or `teh`.
  Matching, crate selection, recovered food and supply counting now normalize
  those names. Kaya toast reserves a separate cup workspace and attaches a filled
  cup; laksa accepts its noodles at either the cooked pot or broth bowl. Bots use
  the shared assembly action for mixing and spreading.
- Selecting a busy automatic station before testing readiness hid actionable
  stations later in the list. The selection predicate now tests readiness first.
  Recipe feasibility also checks pantry, processing and rack access around humans.
- Cleaning and container fetching could starve behind ingredient work, duplicate
  rack trips, or wait for one designated owner. Low stock and occupied sinks now
  raise cleaning priority; compatible empty counters accept containers from any
  bot. Ingredient commitments include nested food and flights, exclude human-held
  food and dishes already in delivery, and avoid duplicate auxiliary-cup demand.
- Expiring orders stranded finished food or sent it to the bin. Finished dishes
  now wait on accessible ordinary counters and return to service when a matching
  order exists. Fire handling obtains the extinguisher, holds Act, and returns it;
  a full-handed team can free an ingredient carrier for that job.
- The old parking criterion found no useful spaces on several later layouts.
  Cached candidates preserve floor connectivity, avoid working approaches and
  requests, and exclude the trolley path and every touching tile. An idle cook
  yields when another route needs its space.
- Track evacuation searched once per candidate exit. It now uses one BFS, avoids
  occupied exits, and preserves a safe crossing prefix. A short crossing lease
  keeps opposing queues off the path and its touching tiles until a crossing cook
  clears it. Current and next trolley positions respect its direction.
- Empty routes replanned every tick; stale centering could override an escape;
  and ordinary following traffic was mistaken for congestion. Failed routes now
  retry at bounded intervals or when a relevant blocker changes. Future waypoints
  and local centering are distinct, and a new plan discards old centering. Yield
  searches keep their BFS route and choose nearby passing spaces; a progress
  watchdog also notices goal churn and requests obstructing workers to yield.
- Independent component clamping changed diagonal headings into collision pushes.
  Common vector normalization preserves the intended heading. Swept movement
  could also reject *every* direction at a rounded contact (squared-distance error
  about 8e-17). A non-approaching segment now permits walking away; approaching
  segments retain the original separation threshold. The regression failed
  before the fix and passes after it.
- Long detours use ordinary Dash on clear straight runs and bounded, cached Throw
  previews for raw/chopped ingredients. Human positions and projected movement
  exclude unsafe catches. Preview states are discarded; actual cooking, transfer,
  movement, extinguishing and scoring still run through sampled phone controls.

Only bot planning metadata is added to state. No clock, random source, Reflect,
layout, recipe, scoring, star threshold, order-rate or dependency change is used.

Implementation references: `bots.ts:123` (assignments), `:155` (cups), `:157` (service/storage), `:169` (laksa), `:191` (cleaning), `:209` (actionable stations), `:225` (supply), `:256` (ownership), `:273` (fairness), `:285` (parking), `:294` (crossing lease), `:368` (congestion), `:402` (one evacuation BFS), `:424` (bounded retries), `:441` (centering), `:453` (heading/Dash), `:89` (Throw), and `movement.ts:31` (rounded-contact escape). Paths are under `games/tabao-rush/src/rules/`.

## Measurement definitions

The supplied probes use a **team of eight: seven bots plus one idle human**, which
is the maximum eight-seat roster. The matrix retains that setup and seed-based
spawn rotation. Trolley tests additionally exercise eight bots without a human.
Each round lasts 210 seconds. A still spell records no displacement over 0.3 tiles,
no held-item change and no active manual station work. Deliberately parked cooks
are excluded only while safely parked and no worker requests their tile. Failed
empty routes, passive cooking and obstructing parked cooks are counted. This is a
blocked-worker metric, not a claim that every cook moves continuously.

Performance samples time the whole game step (including all cook planning and
simulation), using seed 808 as warm-up and 37,800 timed steps from 809–811 per
level. These are local Node measurements; the existing PERF-040 conformance test
remains authoritative and unchanged.

## Round-1 results and checks (historical)

Each matrix cell is **dishes / score / stars / longest blocked-worker spell (s)**.

| Level | 808 | 809 | 810 | 811 | Step p95 (ms) |
|---|---|---|---|---|---|
| 1 | 17/1710/1/4.08 | 15/1437/1/2.42 | 17/1688/1/2.53 | 17/1687/1/1.98 | 0.178 |
| 2 | 12/301/0/1.77 | 18/511/0/2.57 | 13/294/0/2.38 | 13/1276/1/4.07 | 0.229 |
| 3 | 13/887/0/2.60 | 14/1107/1/1.95 | 13/915/0/2.65 | 12/617/0/4.08 | 0.263 |
| 4 | 12/582/0/3.05 | 12/811/0/4.43 | 9/390/0/4.10 | 9/494/0/3.33 | 0.288 |
| 5 | 18/1346/1/3.02 | 18/1198/1/2.13 | 16/1342/1/8.47 | 17/1279/1/3.95 | 0.306 |
| 6 | 11/909/0/3.52 | 13/1010/0/3.28 | 10/912/0/2.77 | 12/984/0/3.15 | 0.342 |
| 7 | 14/1242/1/4.13 | 13/1055/0/5.35 | 14/917/0/4.20 | 9/841/0/4.08 | 0.340 |
| 8 | 14/1254/1/4.07 | 10/840/0/2.88 | 10/635/0/4.65 | 13/1146/1/3.17 | 0.332 |

All 32 rounds serve at least eight dishes; every allowed dish is served across the four seeds of each level. Maximum still spell: 8.47 s.

| Level | Seed | Team 2 | Team 4 | Team 8 |
|---|---|---|---|---|
| 1 | 808 | 8 | 15 | 17 |
| 1 | 809 | 8 | 15 | 15 |
| 4 | 808 | 5 | 8 | 12 |
| 4 | 809 | 5 | 6 | 12 |
| 8 | 808 | 2 | 3 | 14 |
| 8 | 809 | 2 | 6 | 10 |

Trolley regression: all 24 rounds (levels 4/6/8, seeds 808–811, with and without an idle human) have zero stuck bots, 69 moves, and a longest trolley still spell of 301 ticks (5.02 s, startup delay included). Maximum on-path bot spell is 40 ticks; longest blocked bot spell is 6.10 s.

| Check | Result | Log |
|---|---|---|
| games/tabao-rush Vitest, excluding DOM/browser | PASS — 56 files, 721 tests, 563.00 s | `uat/evidence/T-12b-bots-every-level/t12b-full61.log` |
| TypeScript build | PASS | `uat/evidence/T-12b-bots-every-level/t12b-tsc59.log` |
| ESLint, all eight changed TypeScript files, zero warnings | PASS | `uat/evidence/T-12b-bots-every-level/t12b-eslint60.log` |
| Design lint | PASS — 668 files | `uat/evidence/T-12b-bots-every-level/t12b-design62.log` |
| Corrected join fixture regressions | PASS — 2 tests | `uat/evidence/T-12b-bots-every-level/t12b-join57.log` |
| Diff whitespace | PASS | `git diff --check` |

The unchanged PERF-040 test also passes: 12,600 samples, p95 0.026625 ms,
p99 0.043208 ms; the new per-level bot-team timings above are separate evidence.
The purity scanner and frozen-state deterministic replays pass in the full suite.
Each check ran alone with `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, ports 6280/6281/6282, and a
1,200-second process-group deadline. No deadline was reached.

The first full run had 719 passes and two fixture failures: no ingredient carrier
existed at exactly tick 3000 or 6000 under the new schedule. Those join tests now
wait at most 600 ticks for an actual ingredient carrier, still require one, join
into its seat, and retain the continued-service assertion and no-join control.
The final full run passes both. TypeScript and ESLint findings were corrected
before that final run. An exploratory two-toast assertion that demanded both
initial orders meet their deadlines was replaced with a focused workspace
regression: at most one toast parent and successful toast service. The production
contract and the brief require useful cooking/menu coverage, not zero expired
orders; no order deadline or rate was changed.

## Close-out and Requests

Independent review and integration UAT remain with the lead. No commit, push,
network, install, DOM test or browser test was performed. No shared tracker or
out-of-scope file was edited. Logs are under `uat/evidence/T-12b-bots-every-level/t12b-*.log`; no asset or
repository evidence directory was added because this brief limits writable paths.

T-16 retains responsibility for order-rate, score and star tuning. The round-1 scaling
regression retained monotonic dishes but incorrectly removed the stars assertion
and weakened strict mean-dish growth. Review 1 rejected both changes; round 2
restores strict mean growth and records the stars check explicitly below; the level-1 parity test
asserts the requested main floors of 12/14 dishes. Review 1 correctly rejected those unauthorised assertion changes; the round-2
restoration and explicit stars deferral are below. Review should pay particular attention to the new crossing
lease and the shared movement contact regression. No additional package change
is requested.


## Round 2 — review 1 (TR-053, TR-006; D-366)

The requesting integrator owns both commits. This agent makes no commit. The
round-1 tables above remain historical evidence, not round-2 acceptance results.

- Must-fix 1: recipe compatibility had been treated as food ownership. `botBuilt`
  now records containers a bot held while empty, retaining only live IDs.
  Untracked partial containers cannot enter obsolete cleanup. Held partial food
  matching any pending order cannot go to the bin. Matching counter contents take
  precedence over the old job; bot-built partials can be shelved and recovered.
- Should-fix 4: urgency (remaining ticks ascending) then recipe value descending
  replace unseen-menu and cheap-first priority. Menu coverage breaks exact ties.
  The four-seed menu test and every-round floor remain unchanged.
- Should-fix 5: `recipeAvailable` had treated the human's occupied approach tile
  as missing equipment, deleting chicken rice from `botJobs`. Equipment determines
  eligibility now. Ordinary routing still yields to people. A cached, bounded
  tenth-tile route permits using the free side of an occupied station approach;
  the route emits ordinary phone axes and uses wall/human clearance. It honours
  active yielding and Throw plans, publishes its tiles for other cooks to yield,
  stages on the normal route, and bounds failed-route retries. Retreat from an
  existing rounded contact remains possible. A movement preview near an idle
  person checks the shared right-hand passing rule as well as straight motion.
- Must-fix 2: strict mean-dish growth is restored. The separate stars assertion
  retains the main comparison and is explicitly `it.fails` with the authorised
  comment `TR-006 stars scaling deferred to T-16 (OQ-067)`. It does not hide
  unrelated failures in mean dishes or navigation.
- Should-fix 3: the diagnostic matrix includes teams 2 and 4, seeds 808–809,
  on every level, alongside team 8 and level-1 seed 810 stars diagnostics.
- Should-fix 6: durable check logs, before/after metrics and review findings are
  recorded here. The unreachable `botParking ??` fallback is removed. The planner
  reads a person's stick from the same tick only for yielding and avoiding a
  projected catch; this is a zero-latency advantage, not an input to recipes,
  order choice or scoring.
- Cost note: task selection is still evaluated with and without reservations,
  because a preceding cook can claim its station. Assignment remains a small
  repeated lookup. The fine approach search is cached, bounded by the map, and
  used only when humans occupy every tile-centre approach. Superseded cooked
  ingredients can wait on ordinary counters; recovery respects committed supply
  so spare portions do not strand cooks. No performance limit
  is loosened. Timings below are measured beside other jobs and another Vitest
  worker, not on a quiet machine.

The injected human-plate test follows the literal 30-second no-lift instruction.
It separately requires continued service. Any failure of either condition is
reported below; completing and serving a person's plate is not silently counted
as a no-lift pass. No DOM/browser test, network, install, layout, recipe, scoring,
threshold, rate, dependency or shared-document change is authorised or performed.


## Round-2 measured results (not clean)

The original disposal bug is fixed in these probes: no partial plate was lifted
and no food was binned. Bots **did lift the completed human plates to serve them**
after 316, 419 and 824 ticks (seeds 808, 809, 810). They served another 3, 3 and 2
dishes during the 30-second observation. Thus the literal no-lift test remains
failing. The person never supplying a second workspace on this single-counter
level creates a conflict between leaving the plate unlifted and continuing to
assemble dishes. The agent asked whether completion/service is permitted; no
answer has been received. The test has not been weakened or marked expected-fail.

Order expiry across the same 66 rounds falls **476 → 453**. Per team: team 2
76 → 83, team 4 119 → 99, team 8 281 → 271. Expiry therefore improves in aggregate,
but not for team 2. Every allowed dish is served across the four seeds of every
level; no menu-coverage assertion was relaxed.

The short-team non-regression requirement is **not met**. Eleven cases serve
fewer dishes than round 1 (level/seed/team, before → after):

- 2/808/2: 9 → 7
- 2/809/4: 14 → 12
- 3/808/4: 11 → 10
- 3/809/2: 9 → 4
- 3/809/4: 12 → 11
- 4/808/2: 5 → 3
- 4/809/2: 5 → 3
- 6/808/2: 4 → 0
- 7/808/2: 5 → 0
- 7/808/4: 6 → 3
- 8/809/2: 2 → 1

Other acceptance failures: level 7 seed 811 serves 6 dishes (floor 8); level 4
seed 809 has an 11.17-second still spell (limit 10 seconds). These assertions are
retained as ordinary failing tests. This candidate is not ready for integration.

Each cell is before → after; each tuple is dishes / score / stars / expired.

| Level | Seed | Team 2 | Team 4 | Team 8 |
|---|---|---|---|---|
| 1 | 808 | 8/819/2/1 → 8/819/2/1 | 15/1558/2/1 → 15/1558/2/1 | 17/1710/1/3 → 17/1694/1/4 |
| 1 | 809 | 8/793/2/2 → 8/793/2/2 | 15/1536/2/2 → 15/1536/2/2 | 15/1437/1/6 → 17/1705/1/3 |
| 1 | 810 | 8/788/2/2 → 8/788/2/2 | 14/1421/2/2 → 14/1421/2/2 | 17/1688/1/3 → 15/1462/1/4 |
| 1 | 811 | — | — | 17/1687/1/3 → 15/1461/1/4 |
| 2 | 808 | 9/300/0/4 → 7/353/1/5 | 16/597/0/5 → 18/972/1/3 | 12/301/0/11 → 14/672/0/10 |
| 2 | 809 | 5/105/0/5 → 5/273/0/4 | 14/433/0/8 → 12/695/1/8 | 18/511/0/12 → 15/758/0/10 |
| 2 | 810 | — | — | 13/294/0/11 → 14/602/0/8 |
| 2 | 811 | — | — | 13/1276/1/14 → 13/692/0/10 |
| 3 | 808 | 6/508/1/4 → 7/573/1/3 | 11/846/1/6 → 10/808/1/6 | 13/887/0/8 → 11/715/0/10 |
| 3 | 809 | 9/796/2/4 → 4/238/0/6 | 12/1029/1/8 → 11/700/1/6 | 14/1107/1/10 → 15/1020/0/6 |
| 3 | 810 | — | — | 13/915/0/9 → 12/887/0/9 |
| 3 | 811 | — | — | 12/617/0/10 → 12/595/0/10 |
| 4 | 808 | 5/354/1/5 → 3/167/0/7 | 8/389/0/8 → 10/662/1/8 | 12/582/0/11 → 9/460/0/12 |
| 4 | 809 | 5/403/1/5 → 3/184/0/5 | 6/302/0/9 → 8/568/0/8 | 12/811/0/9 → 9/537/0/11 |
| 4 | 810 | — | — | 9/390/0/12 → 9/368/0/12 |
| 4 | 811 | — | — | 9/494/0/11 → 8/420/0/12 |
| 5 | 808 | 1/0/0/7 → 1/0/0/7 | 14/1056/1/6 → 14/1169/1/3 | 18/1346/1/8 → 16/1071/1/8 |
| 5 | 809 | 2/45/0/8 → 6/365/1/5 | 12/917/1/8 → 12/796/1/6 | 18/1198/1/7 → 20/1380/1/6 |
| 5 | 810 | — | — | 16/1342/1/8 → 16/1300/1/7 |
| 5 | 811 | — | — | 17/1279/1/8 → 16/1224/1/7 |
| 6 | 808 | 4/357/1/4 → 0/0/0/7 | 8/645/1/7 → 10/806/1/6 | 11/909/0/9 → 12/967/0/10 |
| 6 | 809 | 5/337/0/3 → 5/233/0/4 | 9/732/1/7 → 11/799/1/6 | 13/1010/0/9 → 11/748/0/10 |
| 6 | 810 | — | — | 10/912/0/8 → 10/784/0/9 |
| 6 | 811 | — | — | 12/984/0/8 → 13/1055/0/7 |
| 7 | 808 | 5/405/1/4 → 0/0/0/7 | 6/450/0/10 → 3/124/0/11 | 14/1242/1/10 → 11/955/0/8 |
| 7 | 809 | 2/55/0/6 → 4/276/0/5 | 6/342/0/11 → 10/765/1/6 | 13/1055/0/9 → 13/1014/0/9 |
| 7 | 810 | — | — | 14/917/0/9 → 13/984/0/8 |
| 7 | 811 | — | — | 9/841/0/11 → 6/397/0/11 |
| 8 | 808 | 2/106/0/6 → 3/201/0/6 | 3/115/0/11 → 5/384/0/9 | 14/1254/1/9 → 11/741/0/9 |
| 8 | 809 | 2/100/0/6 → 1/16/0/7 | 6/349/0/10 → 7/487/0/8 | 10/840/0/8 → 14/1187/1/7 |
| 8 | 810 | — | — | 10/635/0/11 → 9/545/0/12 |
| 8 | 811 | — | — | 13/1146/1/6 → 9/697/0/8 |

### Level-1 stars (TR-006 / OQ-067)

Each cell is score / stars. The restored stars assertion still fails at team 8;
only that separate stars case is `it.fails`. Strict mean-dish growth stays normal.

| Seed | Team 2 | Team 4 | Team 8 |
|---|---|---|---|
| 808 | 819/2 | 1558/2 | 1694/1 |
| 809 | 793/2 | 1536/2 | 1705/1 |
| 810 | 788/2 | 1421/2 | 1462/1 |

### PERF-040

Local Node whole-step samples, measured beside other jobs and the second Vitest
worker. Seed 808 is warm-up; each level has 37,800 samples from seeds 809–811.
These p95s remain far inside the 1.67-ms p95 budget; maximum p99 is 0.496 ms,
inside 3.34 ms. This does not claim a quiet-machine milestone performance run.

| Level | p95 (ms) |
|---|---|
| 1 | 0.151 |
| 2 | 0.227 |
| 3 | 0.313 |
| 4 | 0.336 |
| 5 | 0.297 |
| 6 | 0.342 |
| 7 | 0.367 |
| 8 | 0.335 |

### Round-2 Close-out and Requests

Round 1 was committed by the integrator as `4cfed497`; the integrator also owns
the round-2 commit. This agent has made no commit and has not pushed or merged.
Current branch remains `issue/T-12b-bots-every-level` at that HEAD.

Do not integrate this candidate as accepted: the literal human-plate condition,
the eleven short-team regressions, the whole-round failures above, level-4
scaling (seed 808: team 4 serves 10, team 8 serves 9), and minute-progress
regressions (all-bot spawn seeds 4 and 12, no cook-caused progress in ticks
7200–10799) remain open. Resolve the human-plate service interpretation before
changing that test. Log OQ-067 / T-16 using the explicit level-1 stars table; no scoring,
threshold, order-rate or layout change is proposed here. Further implementation
work is required for the service/stillness regressions; they are not silently
transferred to T-16.

Current evidence and exact source hashes are listed in
`uat/evidence/T-12b-bots-every-level/README.md`. Exploratory logs are retained but
are not the final acceptance run. Final check results are below. No DOM/browser test, installation, network operation, commit,
push, deployment or out-of-scope edit was performed.


| Final check | Result | Durable log |
|---|---|---|
| Tabao Rush Vitest, excluding `*.dom.test.ts` | **FAIL** — 10 failed, 718 passed, 1 authorised expected stars failure; 57 files; 560.28 s | `uat/evidence/T-12b-bots-every-level/round2-vitest.log` |
| TypeScript build | PASS | `uat/evidence/T-12b-bots-every-level/round2-typescript.log` |
| ESLint, six changed TypeScript files | PASS, zero warnings | `uat/evidence/T-12b-bots-every-level/round2-eslint.log` |
| Design lint | PASS, 669 files | `uat/evidence/T-12b-bots-every-level/round2-design.log` |
| Diff whitespace | PASS | `uat/evidence/T-12b-bots-every-level/round2-diff-check.log` |

The ten failing cases are: level-4 whole rounds (stillness), level-7 whole rounds
(dish floor), level-4 team scaling, three literal human-plate no-lift probes,
the short-team matrix, minute-progress spawn seeds 4 and 12 without a person,
and trolley level 4 seed 809 with a person. Trolley results are 23/24 passing,
with that one stillness failure; all rounds still meet trolley move/path limits.
The strict level-1 mean-dish check, restored stars expected-failure case, idle-human
menu/position tests, purity scanner and frozen-state replay tests pass their
respective expectations. The unchanged PERF-040 smoke also passes: p95
0.022958 ms, p99 0.037542 ms, 12,600 samples, contention=false. No 20-minute deadline
was reached. All required checks ran one at a time with the requested environment.

## Round 3 (TR-053, TR-006; D-366, D-344)

This section supersedes round 2's open interpretation and candidate results.
The integrator permits a bot to lift a person's partial plate only for a matching
pending order, to complete and serve it. The 30-second probe checks the lifting
bot's effective job, conservation of the original rice until service, and service
or an intact plate at the end. After service, the same container may be washed and
reused; that reuse is outside the original-food observation.

### Causes and changes

- Round 2 selected a new urgent recipe without retaining preparation already in
  flight, in a cook's hands or at a counter. Preserve the previous job until its
  portion leaves; keep matching human food ahead of that job. New work for teams
  larger than two is urgency/value ordered. Two-cook teams use the round-1 serial
  selection, as authorised; menu coverage is not an urgency override for larger teams.
- Level 6/808/team 2's zero-dish deadlock held raw noodles while raw broth lay on
  the floor. The supply count included thrown broth before it could accept noodles.
  Fetch noodles only when cooked broth is ready in the pot or already in a bowl.
  Focused fixtures cover cooking broth and plated broth.
- The extra tangent movement introduced in round 2 also ran in ordinary bot
  queues, fighting route centring. Keep it near people and on trolley layouts;
  ordinary path recovery handles other queues. Removing it everywhere also
  regressed trolley throughput, so it is retained where the measured queue needs it.
- A secondary task can recursively fall back to helping the primary order, but
  its plan previously retained the secondary order ID. Propagate the effective
  task's order into the plan. Also restrict opportunistic lifts of unowned completed
  food to the matching pending job. This makes the plate test inspect the action's
  actual job, rather than an unrelated secondary assignment.
- Three bots previously received only one active recipe slot despite two
  assigned counter jobs. Staff two slots on multi-dish levels; the team-four
  comparison passes within one dish on all measured cells after this change.
- Low rack stock previously sent empty-handed cooks to washing ahead of
  assembly even when their assigned counter already held a clean container.
  Continue assembly in that case while one available cook replenishes stock;
  wash when a container is needed or a sink already contains work. This removes the newly exposed level-8 scaling decline.
- TR-006's strict mean-dish assertion is unchanged. Only the separately authorised
  stars scaling case remains `it.fails` for OQ-067 / T-16.

No layouts, recipes, scoring, thresholds, rates or shared movement rules changed.
The round-2 ownership and idle-human fixes are retained. Inputs still use the same
phone controls, including the disclosed same-tick human-stick read for yielding.

### Round-3 measured results

All 26 every-level cases pass: every allowed dish is covered, every eight-cook round serves at least 9 dishes, and the longest still spell is 10 seconds. The corrected plate probes all serve the original food without binning or a mismatched lifting job. Level-1 stars still require the authorised T-16/OQ-067 expected-failure case.

The round-1 matrix is **59 passed / 7 failed** with the authorised one-dish tolerance. Each remaining exception is two dishes below round 1, one dish beyond tolerance. These remain ordinary failing assertions, not expected failures. This is not a claim that every baseline cell is recovered.

Expired orders improve **476 → 393** across the same 66 cells: team 2 **76 → 74**, team 4 **119 → 82**, team 8 **281 → 237**.

Remaining comparison exceptions and reasons (final inventories/jobs are in `round3-matrix-verified.log`; counts and recipe mixes are in `round3-summary.json`):

- Level 2, seed 809, team 4: **14 → 12**. The corrected idle-human access keeps chicken rice available at the blocked pantry: this round serves six chicken rice and six kopi. That assembly/pantry workload costs throughput compared with the old drink-heavy route; a cooked kopi and an empty cup are still in transit at the end.
- Level 2, seed 809, team 8: **18 → 16**. The corrected pantry access and urgent committed jobs serve four chicken rice plus twelve kopi; the former blocked-recipe behaviour favoured drinks. The last cup is still in transit at the end. The remaining two-dish difference is not recovered.
- Level 3, seed 809, team 2: **9 → 7**. The lone worker serves one chicken rice, two kopi and four char kway teow, then is still moving an empty plate into the next chicken-rice job at the end. Serial preparation plus the corrected human-obstructed supply approach consumes time; this is a throughput shortfall, not the former frozen-noodles state.
- Level 3, seed 810, team 8: **13 → 11**. The single plating counter finishes four chicken rice, six char kway teow and one kopi. The final counter job is chicken rice while another cook still has kway teow; urgent primary work and prepared secondary food still contend for the counter.
- Level 4, seed 809, team 8: **12 → 10**. The single-counter/trolley round serves three chicken rice, three char kway teow, three satay and one kopi. At the end the counter is committed to kopi while another cook has kway teow. Counter sharing and urgent job retention still cost two dishes; no long-still or trolley-safety assertion fails.
- Level 7, seed 808, team 2: **5 → 3**. The lone worker serves rojak, char kway teow and satay, then is still completing kaya toast and its auxiliary cup. Its final plan is the fine supply approach around the idle human. The noodles deadlock is gone, but the serial toast/cup and access cost still loses two dishes.
- Level 7, seed 808, team 8: **14 → 12**. The round serves two rojak, two char kway teow, three laksa, three satay, one kaya toast and one chicken rice. The final jobs still share the two workspaces between char kway teow and kopi, with kway teow and a bowl held. Recipe/workspace contention under retained urgency still costs two dishes.

The unresolved cost explanations describe the observed final work and recipe mix; they do not establish a per-tick counterfactual attribution for every lost dish. No layout, order-rate, scoring or assertion change was used to hide these exceptions.

### Round 1 → round 3 table

Each tuple is dishes / score / stars / expired. Teams include one idle human. An asterisk marks a shortfall greater than the authorised one-dish tolerance. `—` was not measured in round 1.

| Level | Seed | Team 2 | Team 4 | Team 8 |
|---|---|---|---|---|
| 1 | 808 | 8/819/2/1 → 8/819/2/1 | 15/1558/2/1 → 15/1558/2/1 | 17/1710/1/3 → 17/1705/1/3 |
| 1 | 809 | 8/793/2/2 → 8/793/2/2 | 15/1536/2/2 → 15/1536/2/2 | 15/1437/1/6 → 17/1699/1/3 |
| 1 | 810 | 8/788/2/2 → 8/788/2/2 | 14/1421/2/2 → 14/1421/2/2 | 17/1688/1/3 → 17/1688/1/3 |
| 1 | 811 | — | — | 17/1687/1/3 → 16/1585/1/3 |
| 2 | 808 | 9/300/0/4 → 9/527/1/3 | 16/597/0/5 → 19/938/1/3 | 12/301/0/11 → 18/773/0/8 |
| 2 | 809 | 5/105/0/5 → 6/380/1/4 | 14/433/0/8 → 12/764/1/7 **\*** | 18/511/0/12 → 16/729/0/9 **\*** |
| 2 | 810 | — | — | 13/294/0/11 → 15/711/0/9 |
| 2 | 811 | — | — | 13/1276/1/14 → 16/856/0/7 |
| 3 | 808 | 6/508/1/4 → 7/573/1/3 | 11/846/1/6 → 11/801/1/6 | 13/887/0/8 → 14/877/0/7 |
| 3 | 809 | 9/796/2/4 → 7/471/1/4 **\*** | 12/1029/1/8 → 13/907/1/4 | 14/1107/1/10 → 13/803/0/8 |
| 3 | 810 | — | — | 13/915/0/9 → 11/747/0/11 **\*** |
| 3 | 811 | — | — | 12/617/0/10 → 13/550/0/10 |
| 4 | 808 | 5/354/1/5 → 5/354/1/5 | 8/389/0/8 → 11/650/1/6 | 12/582/0/11 → 12/672/0/10 |
| 4 | 809 | 5/403/1/5 → 5/403/1/5 | 6/302/0/9 → 9/682/1/6 | 12/811/0/9 → 10/715/0/10 **\*** |
| 4 | 810 | — | — | 9/390/0/12 → 9/386/0/11 |
| 4 | 811 | — | — | 9/494/0/11 → 10/544/0/10 |
| 5 | 808 | 1/0/0/7 → 1/0/0/7 | 14/1056/1/6 → 17/1409/2/3 | 18/1346/1/8 → 20/1552/1/5 |
| 5 | 809 | 2/45/0/8 → 5/294/0/5 | 12/917/1/8 → 17/1207/1/3 | 18/1198/1/7 → 21/1409/1/5 |
| 5 | 810 | — | — | 16/1342/1/8 → 15/1158/1/9 |
| 5 | 811 | — | — | 17/1279/1/8 → 17/1337/1/7 |
| 6 | 808 | 4/357/1/4 → 4/241/0/6 | 8/645/1/7 → 10/835/1/5 | 11/909/0/9 → 13/1085/1/8 |
| 6 | 809 | 5/337/0/3 → 5/337/0/3 | 9/732/1/7 → 11/802/1/4 | 13/1010/0/9 → 14/1037/0/6 |
| 6 | 810 | — | — | 10/912/0/8 → 10/834/0/9 |
| 6 | 811 | — | — | 12/984/0/8 → 14/1184/1/6 |
| 7 | 808 | 5/405/1/4 → 3/200/0/6 **\*** | 6/450/0/10 → 7/662/1/9 | 14/1242/1/10 → 12/1043/0/9 **\*** |
| 7 | 809 | 2/55/0/6 → 2/55/0/6 | 6/342/0/11 → 8/624/1/6 | 13/1055/0/9 → 15/1265/1/7 |
| 7 | 810 | — | — | 14/917/0/9 → 15/1086/1/7 |
| 7 | 811 | — | — | 9/841/0/11 → 11/984/0/8 |
| 8 | 808 | 2/106/0/6 → 3/200/0/6 | 3/115/0/11 → 7/471/0/8 | 14/1254/1/9 → 13/1001/0/8 |
| 8 | 809 | 2/100/0/6 → 2/101/0/6 | 6/349/0/10 → 9/737/1/7 | 10/840/0/8 → 12/960/0/7 |
| 8 | 810 | — | — | 10/635/0/11 → 13/917/0/7 |
| 8 | 811 | — | — | 13/1146/1/6 → 12/1023/0/7 |

### Round-3 PERF-040

Whole-step Node measurements, seed 808 warm-up excluded; 37,800 samples per level from seeds 809–811. These are local diagnostics beside other machine activity, not a quiet-machine milestone run. Every p95 is below 1.67 ms and every p99 below 3.34 ms.

| Level | p95 ms | p99 ms |
|---|---|---|
| 1 | 0.197 | 0.337 |
| 2 | 0.271 | 0.450 |
| 3 | 0.261 | 0.415 |
| 4 | 0.293 | 0.447 |
| 5 | 0.528 | 0.785 |
| 6 | 0.547 | 0.782 |
| 7 | 0.787 | 1.074 |
| 8 | 0.772 | 1.066 |

### Round-3 Close-out and Requests

Round 3 is not a fully green comparison handoff: the seven explicit matrix
exceptions above remain ordinary failures. The integrator should review those
exceptions; further throughput work remains if they are not accepted. No
assertion, budget, recipe, scoring, layout or order-rate relaxation is proposed.
The authorised stars expected failure remains OQ-067 / T-16.

Round 1 (`4cfed497`) and round 2 (`f882f65c`) were committed by the integrator.
Round-3 edits remain uncommitted on `issue/T-12b-bots-every-level`. No install,
network operation, push, merge, deployment, DOM/browser test or whole-suite run
was performed. UAT remains with the integrator's batch. Changes stay in the
three bot source/test files, this slice note and the issue evidence directory.

The only test-source edit after the 26-case acceptance run removed an unused
`checkRecipe` import found by ESLint; test bodies and simulation behaviour did not
change. Current source hashes and the complete source patch are preserved under
`uat/evidence/T-12b-bots-every-level/round3-source-*`.

### Round-3 final checks (D-344)

Every command ran on its own with `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, the assigned ports, and a 20-minute
deadline. No command hit the deadline.

| Check | Result | Durable log |
|---|---|---|
| `bots.test.ts` | PASS — 61 pass, 1 authorised expected stars failure; strict mean dishes and all minute-progress seeds pass | `round3-bots-verified.log` |
| `bots-every-level.test.ts` | PASS — 26/26 | `round3-every-level-verified.log` |
| `bots-round2-matrix.test.ts` | **FAIL** — 59 pass / 7 fail, all documented above | `round3-matrix-verified.log` |
| `trolley-bots.test.ts` | PASS — 24/24, zero stuck bots | `round3-trolley-verified.log` |
| `l1-parity.test.ts` | PASS — 1/1 | `round3-parity-verified.log` |
| `levels.test.ts` | PASS — 68/68, including purity scanner | `round3-levels-verified.log` |
| `pnpm exec tsc -b tsconfig.build.json` | PASS | `round3-tsc-final.log` |
| ESLint on the three changed TypeScript files | PASS — zero warnings | `round3-eslint-final.log` |
| Diff whitespace and final source-hash consistency | PASS | `round3-integrity.log` |

All log paths are under `uat/evidence/T-12b-bots-every-level/`. Seven ordinary
comparison failures remain; this table does not declare the whole targeted suite
green. Final source hashes include the unused-import lint correction described above.


## Round 4 — remaining short-team regressions (TR-053, TR-006; D-366)

The round-4 brief overrides the general verify/commit workflow: no git command,
install, network operation, commit, DOM/browser test or full-suite run was used.
Round 3 is committed by the integrator, per the brief; round-4 changes are uncommitted.

### Causes and fixes

- **Idle-person route oscillation:** the fine approach was abandoned whenever a
  detour moved farther than 2.5 tiles from the target, even though the next cached
  waypoint was valid. Continue that cached route while the cook is beside its
  next waypoint (`bots.ts:624`). The new lone-toast fixture could not serve its
  first order within 4,500 ticks before this correction; it now serves at tick
  2,244. See `round4-toast-fixture-debug.log` and the final every-level log.
- **Prepared secondary food behind urgent work:** record when bot-held food
  becomes ready (`bots.ts:331`) and reserve a single plating counter in that
  order while it is empty or contains only an empty bot container
  (`bots.ts:378`). Human partial plates retain their matching order, and no
  partial food is displaced by this rule. The FIFO fixture uses an earlier-ready
  drink with a later item ID to distinguish readiness from creation/urgency.
- **A sole worker leaves assembly to replenish prematurely:** at a single
  workspace, use remaining clean stock and complete the existing plate before
  washing (`bots.ts:257`). Multiple-workspace kitchens retain proactive stock.
- **Lone toast work leaves one workspace unstaffed or strands a held drink:**
  select the toast station and then its auxiliary cup (`bots.ts:156`); finish,
  turn and spread the bread before fetching the drink (`bots.ts:296`), and only
  reserve the lone worker's auxiliary workspace once bread is ready
  (`bots.ts:394`). The first toast now completes in the dedicated regression.
- **Short-crew travel overhead:** allow safe previewed cooked-food passes for a
  sole worker and toast/auxiliary deliveries (`bots.ts:120`). Short crews can dash
  on a two-waypoint straight route after checking the entire human-clear segment;
  crowded crews retain the old wider buffer (`bots.ts:579`). Shared movement,
  item handling and trolley collision rules are unchanged.

### Comparison and outstanding limitations

> Superseded by “D-363 pin and D-366” below: the 65/1 result and unchanged failing assertion describe the pre-pin run.

The final 66-cell comparison is **65 pass / 1 ordinary failure**. Six of the
seven round-3 exceptions recover within the unchanged one-dish tolerance:

| Level | Seed | Team | Round 1 | Round 3 | Round 4 |
|---|---|---|---|---|---|
| 2 | 809 | 4 | 14 | 12 | 16 |
| 2 | 809 | 8 | 18 | 16 | **16 — still fails** |
| 3 | 809 | 2 | 9 | 7 | 9 |
| 3 | 810 | 8 | 13 | 11 | 13 |
| 4 | 809 | 8 | 12 | 10 | 12 |
| 7 | 808 | 2 | 5 | 3 | 4 |
| 7 | 808 | 8 | 14 | 12 | 13 |

The remaining cell meets the brief's stop rule: exactly two dishes below round 1,
with its level/team total **63 ≥ 56** across seeds. Policy optimisation stopped;
the assertion remains failing. The compressed per-tick trace records all 12,600
ticks. Ready kopi waits behind partial chicken-rice plates, then for cup supply
and approach; concrete tick intervals are in `round4-exceptions.md`.

**The request to retain every round-3 numerical gain is not fully met.** Six
cells are lower than round 3, despite satisfying the round-1 tolerance:
2/810/team 8 (15→13), 3/809/team 4 (13→12), 5/808/team 4 (17→16),
5/809/team 4 (17→16), 6/808/team 4 (10→9), 8/808/team 4 (7→6).
These are explicitly listed in `round4-comparison.md`; this is not a clean
all-gains-preserved handoff.

Full dishes/score/stars/expired tuples: `round4-comparison.md`.
Dish-only table: `round4-dishes-table.md`. Machine-readable rows and summary:
`round4-matrix.json`, `round4-summary.json`. Total expiries fall from **476 to 372**.

### Guards and PERF-040

Every-dish coverage, concurrent preparation, human partial-plate protection,
strict mean-dish growth, and all minute-progress cases pass, including all-bot
spawn seeds 4 and 12. Minimum team-eight output is **10 dishes**. Every-level
maximum stillness is **6.483 s**; trolley maximum stillness is **9.0 s**. No bot
exceeds the 10-second guard. Trolley validation passes **24/24**, with zero stuck
bots, 67–69 trolley moves per round and longest path occupancy 54 ticks.

Whole-step local Node measurements, seed 808 warm-up excluded, **37,800 samples
per level**. The tests now explicitly assert both PERF-040 limits (p95 ≤ 1.67 ms,
p99 ≤ 3.34 ms). These are local diagnostics, not a quiet-machine milestone run.

| Level | p95 ms | p99 ms |
|---|---|---|
| 1 | 0.395 | 0.647 |
| 2 | 0.308 | 0.477 |
| 3 | 0.288 | 0.395 |
| 4 | 0.274 | 0.375 |
| 5 | 0.404 | 0.649 |
| 6 | 0.395 | 0.551 |
| 7 | 0.347 | 0.433 |
| 8 | 0.392 | 0.487 |

### Round-4 final checks (D-344)

Final validation commands ran sequentially with the assigned ports,
`VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and the
20-minute deadline. No final check reached its deadline.

| Check | Result | Evidence |
|---|---|---|
| Bots | 61 pass, 1 authorised stars expected failure (OQ-067 / T-16) | `round4-bots-final.log` |
| Every-level | 30/30 pass, including four new focused regressions and PERF-040 | `round4-every-level-final.log` |
| Comparison matrix | **65 pass / 1 fail** | `round4-matrix-final.log` |
| Trolley | 24/24 pass, zero stuck bots | `round4-trolley-final.log` |
| Level-1 parity | 1/1 pass | `round4-parity-final.log` |
| Levels/purity | 68/68 pass | `round4-levels-final.log` |
| TypeScript build | Pass | `round4-tsc-final.log` |
| ESLint, three changed TypeScript files | Pass, zero warnings | `round4-eslint-final.log` |

The only test edit after simulation validation changed the diagnostic environment
key from bracket to dot notation for ESLint. Its value, trace condition, test
bodies and assertions are unchanged; final TypeScript and ESLint checks include
that correction. Final source hashes are in `round4-source-sha256.json`, and the
bot-policy diff against the saved round-3 source is `round4-bots.patch`.

Early diagnostic candidates A/B and N/O briefly overlapped after interruption or
external process termination did not stop the first child. They are not final
validation or performance evidence; all completed before the final validation
sequence. No final performance samples overlap another assistant-started check.

### Round-4 Close-out and Requests

> Superseded by D-363 and D-366 below, including the statement that no assertion change was requested.

This is a reviewable work-in-progress under the brief's stopping rule, not a
fully green seven-regression closure. The integrator should review the one
remaining baseline exception and the six lost round-3 numerical gains. No
assertion, budget, recipe, layout, order-rate, scoring or star-threshold change
is requested. Shared trackers remain untouched; review and batched UAT remain
with the integrator.

## Round 5 — bounded container-prefetch attempts (TR-053, TR-006; D-366)

> Superseded by D-363 and D-366 below: the 65 pass / 1 failure and no assertion/tolerance change statements record the pre-pin run.

Two policy attempts targeted ready secondary food blocked behind a partial
plate. Both produced 15 dishes for level 2 / seed 809 / team 8, below the
starting 16 and required 17. The second elected a single rack runner after the
first showed cancellation between incoming plans. It recovered two of the six
round-3 gains but did not coordinate the staged cup's delivery when the counter
freed. Both attempts were discarded; `bots.ts` and both guard-test files match
the round-4 source hashes exactly. No assertion or tolerance changed.

Evidence and the exact trace transitions are in
`uat/evidence/T-12b-bots-every-level/round5-exceptions.md`; the discarded
candidate patch, both 12,600-tick compressed traces, matrices and final check
logs all use the `round5-` prefix. Final checks run sequentially under D-344 on
the restored starting source. The per-level PERF-040 measurements are in
`round5-perf.json`; the final check summary is `round5-checks.md`.

### Round-5 Close-out and Requests

The requested fix remains incomplete after two unsuccessful policy attempts.
The restored comparison matrix remains 65 passes / 1 failure (16 < 17), and
the six round-3 gains remain as documented in round 4. Review the failed
prefetch-to-delivery handoff before another policy attempt. No waiver, budget
change or assertion change is requested. No git commands, commits, browser or
DOM tests, dependency changes or shared-tracker edits were performed.


## D-363 pin and D-366

D-363 pins **level 2 / seed 809 / team 8 (`2/809/8`) at an exact floor of 16 dishes**.
The matrix now passes **66/66**: this cell uses 16; every other cell uses the
**round 1 − 1** floor recorded in **D-366**. The level-2/team-8 total remains
63 against round 1's 56. T-16 revisits the pinned cell.

The six lost round-3 gains are carried to T-16: 2/810/8 (15→13),
3/809/4 (13→12), 5/808/4 (17→16), 5/809/4 (17→16), 6/808/4 (10→9),
and 8/808/4 (7→6). The trace documents observed single-counter contention;
it does not establish that the cause is specific to one seed.

The round-4/5 statements reporting 65 passes / 1 failure, an assertion that
remains failing, and no assertion/tolerance change are superseded by these
decisions. Their logs remain historical evidence of the pre-pin runs.

## Round 6 — review fixes (TR-053, TR-006, TR-052)

Bot and plating-counter counts now use the relevant kitchen. A two-kitchen
fixture with one bot in each verifies cooked-food pass eligibility in both.
Partial-plate protection covers both human and bot-built plates. Readiness
bookkeeping retains unchanged plans; unchanged resulting plans share the
returned botPlans object. The pinned floor also controls regression dumps.
PERF-040 unit assertions remain diagnostics; formal assessment is `pnpm perf`.

### Round-6 Close-out and Requests

Validation and round-5 dish-count comparison are recorded in
`uat/evidence/T-12b-bots-every-level/round6-checks.md`. Shared trackers and
integrator-owned decisions remain untouched. Formal batch performance/GC
assessment and review remain with the integrator. No git, commits, DOM or
browser tests were used.


### Round-6 validation

The requested checks pass: bots 61 plus the authorised stars expected failure;
every-level 32/32; matrix 66/66; trolley 24/24 with zero stuck bots; parity 1/1;
levels 68/68; TypeScript build; ESLint with zero warnings; design lint.
All 66 matrix dish counts and all 32 every-level whole-round counts match
`round5-matrix-final.json` exactly. No cell moved and no regression dump appeared.

The new idle-planning fixture needed an empty-array fallback for its optional
kitchens property to satisfy exact optional-property typing. After that fixture-only
correction, its focused tests, TypeScript, ESLint and design lint pass. The full
simulation checks above preceded that correction; production code did not change.
See `round6-checks.md` for commands, logs and this validation boundary.
