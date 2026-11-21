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
