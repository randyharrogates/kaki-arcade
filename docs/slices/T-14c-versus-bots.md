# T-14c — Versus bots, round 1

Requirements: TR-052, TR-053, TR-058. Decisions: D-368, D-366, D-363.

## Implementation

At the Ready transition, versus fills the smaller human team to the larger team's count,
using spare seats, unused heads and that team's kitchen spawns. Late joins replace a bot
from their own team, preserving the existing mid-round spectator rule. If a human claims
an opposing bot's virtual seat, that bot moves to a spare seat. Leaves remove only that
participant and their plans; there is no mid-round rebalance.

The versus planner scopes crate lookup, stations and recipe jobs to each kitchen. Loose
food recovery, storage and parking explicitly exclude the opposing kitchen. Bots draw
chicken from the shared pantry, supply trade ingredients through ordinary throw controls
and prefer the gold hatch when holding its dish. Interaction hatches cannot be used as
storage, so bots never place plates on the sabo hatch. Versus idle recovery moves a parked
bot to another safe space after eight seconds without progress.

Co-op keeps its existing planner path. No scoring, order rates, recipes, levels, test floors,
D-363 pin or public-view fields changed.

## Validation

All requested final checks ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No DOM/browser tests, dev servers or formal
`pnpm perf` assessment were run. Reserved ports were 6300/6301/6302.

| Check | Result | Evidence |
|---|---|---|
| New versus tests | 22 passed | `new-tests.txt` |
| Named regressions: matrix, every-level, trolley, versus, levels | 234 passed, 5 files | `regressions.txt` |
| Full `vitest run games/tabao-rush --exclude '**/*.dom.test.ts'`, once | 63 files passed; 1,001 passed and 1 expected fail, 1,002 total | `game-non-dom.txt` |
| `tsc -b tsconfig.build.json` | Passed | `typecheck.txt` |
| ESLint on all four changed TypeScript files, `--max-warnings 0` | Passed | `eslint.txt` |
| Design lint | Passed, 708 files scanned | `design-lint.txt` |
| Focused post-lint source, trade, late-join and stationary-human cases | 4 passed, 18 unselected | `post-lint-focused.txt` |

Evidence directory: `uat/evidence/T-14c-versus-bots/`. The authorised expected stars
failure remains unchanged. Preliminary strict-type and lint failures are retained in
`typecheck-initial.txt` and `eslint-initial.txt`. The full game run preceded only
behaviour-preserving lint cleanups: redundant narrowed checks were removed and the
late-join fixture uses explicit presence guards and typed assertions. TypeScript, ESLint,
design lint and the four focused cases passed afterwards; the full game run was not repeated.

The arena matrix covers arenas 1–3, human teams 1v1, 2v1 and 3v1, seeds 808/809. Human
seats use the same deterministic sampled policy as an active-human fixture, allowing both
kitchens to cook in the 1v1 cases which have no automatically added bots. Production
balancing, head uniqueness and kitchen spawns are checked before fixture controls are used.
A separate production test leaves humans stationary and verifies smaller-team bots serve.

Across all 18 final-source rounds, each team served at least **5 dishes**. The longest
added-bot still spell was **488 steps / 8.13 seconds**; manual work and held-item changes
count as progress, with no parking exemption. Pantry, trade and gold use were observed on
the relevant arenas. No sabo launch or pick-up action targeting its hatch occurred.
Planning is checked for deterministic output and kitchen-local targets; source purity and
unchanged public-view projection are also checked. Details: `versus-rounds.json`.

The exact-count comparison against T-12b's final evidence has **zero changes** in all
**66 matrix cells, 32 every-level rounds and 24 trolley cases**, in both the named regression
run and full game run. Baseline snapshots and `coop-count-comparison.json` are retained.

PERF-040 diagnostic: **12,600 production step samples, p95 0.330916 ms**, arena 2,
seed 808, eight policy-driven cooks. The initial targeted diagnostic was 0.433291 ms.
These unit-run timings are diagnostic only; formal assessment remains with `pnpm perf`.

## Close-out

Implementation and requested automated checks are complete. Changed production files are
`games/tabao-rush/src/rules/{bots,cook-picker,game}.ts`; the new test is
`games/tabao-rush/src/rules/versus-bots.test.ts`.
No git commands, commits, shared tracker edits, dependency changes or contract changes
were made. Independent review and visual UAT remain with the integrator.

## Requests

Integrator: review this slice and its evidence, perform the required independent review/UAT,
update shared tracking when accepted, and include formal performance assessment in the merge batch.

## Round 2 — review 1 corrections

This section supersedes round 1's late-join, matrix and idle-recovery claims. Scope:
TR-052, TR-053, TR-056, TR-058, TR-061; D-368. No git, network, installation,
DOM or browser work is authorised or performed.

| Finding | Fix (paths relative to `games/tabao-rush/src/rules/`) | Test |
|---|---|---|
| M1 | `game.ts:113`: versus never removes a working bot on join; Ready owns the next rebalance. | `versus-bots.test.ts`: late join retains both bots and has no cook. |
| M2, S7 | `versus-bots.test.ts:10`: nine production rounds use `game.step` with real human/bot flags; 3v1 in every arena, plus 2v1 in arena 3 and arena 1. Humans stand still, except one scripted human trades cucumber on arena 2. | Every step checks empty sabo events, added-bot kitchen locality and progress. Pantry/gold credit only added bot cooks; trade credit requires a bot thrower. Every round serves. |
| M3 | `bots.ts:288`: enable versus plate replenishment on single-dish menus before gathering more ingredients; remove the 480-step versus reset. | All nine rounds require longest still spell <300 steps (5 s), with no parking exemption. Seeds sample different human spawns. |
| S1 | `bots.ts:41`, `bots.ts:745`: one kitchen-side helper; cached trade target comes from twist tiles, choosing a central hatch; surplus comes from crate availability differences. | Production arena 2 bot trade and kitchen locality checks. |
| S2 | `bots.ts:148`: pass the cook's kitchen into `humanAccess`; remove its station enumeration. | Production arena locality plus co-op regression suites. |
| S3 | `state.ts:122`, `bots.ts:738`: cache kitchen crate maps and trade metadata once per level; reuse production player array and remove wrapper item Set/built merge. | Production rounds exercise the cache; full typecheck and regressions. |
| S4 | `bots.ts:758`: delete a kitchen's old job keys before inserting its exact returned jobs; carry served and bridge state back. | `versus-bots.test.ts:125` checks deleted/retained job keys, served carry-back, cleared bridge and crate-cache identity through `game.step`. |
| S5 | `game.ts:115`: reseat clashing bots before spectator returns, including full-team and unteamed joins. If all eight seats are occupied, use a spare virtual bot seat above eight, retaining its existing colour. | Full 4v1 and unteamed spectator clash tests; eight active cooks remain. |
| S6 | `bots.ts:201`: flights count as delivered only by their landing tile's kitchen. | Production arena 2 bot throws and subsequent cooking. |
| S8 | `versus-bots.test.ts:78`: scan bots, cook-picker and game for Math.random, Date.now, new Date and timer calls. | Purity test. |

The former ~8-second stalls were **no-task parking**, rather than a slow cooking
operation. After roughly 8–11 services the clean plate racks emptied. The
single-dish guard skipped replenishment; cooks subsequently held prepared chicken
or cucumber with no plate to accept it and parked (observed team-1 floor tiles
39–42 and 54–57). The timer moved them between parking tiles without repairing
supply. Versus now washes returns before fetching more food, and the 480-step
reset is removed. The existing co-op congestion recovery remains unchanged.

Choosing the first trade tile (22 in the current arena) also competed with the
top-row chop approaches and caused task switching without service. Choosing the
central trade hatch from the twist data avoids that conflict. The scripted human
supplies one cucumber portion at a time through normal movement/pick-up/throw
controls, waiting until the receiving kitchen consumes it before supplying more.

Round 2 targeted checks ran one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

| Check | Result | Evidence |
|---|---|---|
| Versus bots (final fixtures, washing and planner-state assertions) | 15 passed | `round2-versus.txt` |
| Co-op bot suite | 61 passed, 1 expected failure | `round2-bots.txt` |
| Co-op matrix | 66 passed | `round2-matrix.txt` |
| Every level | 32 passed | `round2-every-level.txt` |
| Trolley | 24 passed | `round2-trolley.txt` |
| Versus regressions | 40 passed | `round2-versus-regression.txt` |
| TypeScript build | Passed | `round2-typecheck.txt` |
| ESLint, five issue files (including cook-picker) | Passed after removing two redundant null checks | `round2-eslint.txt` |
| Design lint | Passed, 708 files scanned | `round2-design-lint.txt` |
| Full non-DOM game run, once | 63 files passed; 994 passed, 1 expected failure, 995 total | `round2-game-non-dom.txt` |

The named co-op comparison has **zero dish-count changes** across 66 matrix
cells, 32 every-level rounds and 24 trolley cases. The unchanged matrix assertions
retain the round 1 − 1 floor and D-363's `2/809/8: 16` pin (actual 16).

All nine production cases served **9–16 dishes** in the smaller kitchen. Every
case recorded an added bot washing; applicable pantry, trade and gold checks passed.
The longest added-bot still spell was **231 steps / 3.85 seconds**, below the
strict 300-step limit, with no 480-step reset. The final targeted diagnostic used
a production 4v1 top-up (five humans, three bots, eight cooks), 12,600 steps,
p95 **0.108084 ms**; this is diagnostic only, not formal PERF-040 assessment.

The full non-DOM run completed once in 775.56 seconds, with **63 files passed,
994 passed and 1 authorised expected failure (995 total)**. Its co-op count
comparison also has zero changes across all 66/32/24 cases. After that run,
only tests were strengthened: Ready enters through `game.step` and an arena-2
trade must contain surplus chicken as well as have an added-bot thrower. All 15
final versus tests, TypeScript, ESLint (including cook-picker) and design lint
passed afterwards. All nine final production-case result objects exactly match
the full run. Production code was unchanged after the full run.

Refreshed evidence: `versus-rounds.json`, `coop-count-comparison.json`,
`checks.json` and `source-sha256.json`; `baseline-every-level.json` preserves
round 1's every-level comparison rows. Round 2 logs use the `round2-` prefix.
Earlier unprefixed logs remain historical round 1 evidence.

Round 2 close-out: every review finding is addressed within the game lane and
this slice/evidence directory. No git commands, commits, installs, network,
DOM/browser tests, shared tracker edits or dependency changes were performed.
Independent review and visual UAT remain with the integrator.
