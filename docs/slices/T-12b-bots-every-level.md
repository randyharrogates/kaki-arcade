# T-12b — Bots on every co-op level

Requirements: TR-053, TR-006; D-333. Round 1, branch
`issue/T-12b-bots-every-level`. Implementation is uncommitted for independent review.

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

## Results and checks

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
| games/tabao-rush Vitest, excluding DOM/browser | PASS — 56 files, 721 tests, 563.00 s | `/private/tmp/t12b-full61.log` |
| TypeScript build | PASS | `/private/tmp/t12b-tsc59.log` |
| ESLint, all eight changed TypeScript files, zero warnings | PASS | `/private/tmp/t12b-eslint60.log` |
| Design lint | PASS — 668 files | `/private/tmp/t12b-design62.log` |
| Corrected join fixture regressions | PASS — 2 tests | `/private/tmp/t12b-join57.log` |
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
out-of-scope file was edited. Logs are under `/private/tmp/t12b-*.log`; no asset or
repository evidence directory was added because this brief limits writable paths.

T-16 retains responsibility for order-rate, score and star tuning. The scaling
regressions now assert the requested monotonic dishes (including no collapse at
eight), while reporting scores and stars diagnostically; the level-1 parity test
asserts the requested main floors of 12/14 dishes. No conformance or performance
threshold is weakened. Review should pay particular attention to the new crossing
lease and the shared movement contact regression. No additional package change
is requested.
