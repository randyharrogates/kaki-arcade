# C-102 — C-99 regressions

Requirements: PLAT-006, PLAT-025, PLAT-030, PLAT-032, CTRL-001, RZ-004, RZ-005, RZ-006, PERF-030.

## Goal and acceptance

Restore identical session/harness state hashes for the same inputs, keep room-shell
outcomes free of session receipts, and retain C-60 strict revision refusal unless
a game explicitly opts into retained-layout admission. Preserve D-442 answer rules.
No visible design or game-rule changes are in scope.

## Causes and changes

The session invented `receivedAt` from elapsed host time when a synthetic transport
provided none. Rabakz stored that value as `firstCorrectAt`, whereas the harness
used the next simulation tick. Even an ordinary complete match therefore diverged.
The session now preserves absence as well as supplied timestamps. Production session
links still stamp host receive time; that value remains in recorded tick actions.
Synthetic taps use the same pure tick fallback as direct harness inputs. The new
session regression separates elapsed time from simulated time and checks both
absent and explicit receive timestamps, recorded inputs and replay state hashes.
The original 1/4/8-player whole-match assertions remain unchanged.

`host-no-session` called `actionRefusal` after the shell handled a settings tap.
A shared shell-control predicate now excludes settings, teams, rejoin, remove-player
and console controls from both pre-session refusal receipts and session-link
routing. This also covers console settings/pause controls before a session exists.
The new helper test checks shell refusal suppression and a genuine game refusal.
The original game-setup sentence/last-message assertions remain unchanged.

D-444 requires `GameModule.retiredTaps?: boolean`, default false. The session's
500 ms retained-layout admission and the step driver's retired-action bypass both
require that flag; only Rabakz enables it. A semantic `actionReason` hook alone
cannot enable admission. The C-60 removed/kind/audience/pruned tests now also
provide that hook, proving it cannot opt in accidentally. Existing strict
superseded assertions are preserved. ARCHITECTURE §3 documents the optional member.

The C-49 fixture's three C-99 expectations of zero superseded drops were stale
against D-444: this fixture does not opt in. They now require one superseded drop
for changed controls, retaining zero for unchanged continuity. This strengthens
strict refusal; no threshold was loosened. The C-99 retained-window fixture now
explicitly opts in and supplies receive timestamps rather than relying on invented
timestamps; its original 500 ms admission boundaries remain unchanged.

## Validation and evidence

Evidence: `uat/evidence/C-102-c99-regressions/`. `tests.log` holds the final targeted
output and exit codes; `tests-initial.log` preserves discovery of the stale C-49
expectations. Checks use `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

The targeted run covers every Rabakz root/rules test, game setup, action refusal,
host tap entry, session links, all platform session tests, platform drive and
netcode. Both TypeScript builds, ESLint on changed TypeScript and design lint
have separate logs. Final counts are recorded in `C-102.last.txt`.

## Close-out

Implementation complete; final validation result is in `C-102.last.txt`.
No git commands, dependencies, lockfile, shared trackers, PRD, game specifications,
DOM tests, browser UAT, performance UAT or full-workspace verify were used or changed.
No commit was made, following the explicit brief.

## Requests

Claude to independently review and perform authorised browser/integration checks.
The supplied checkout's decision log ends at D-443; D-444 is implemented from the
explicit integrator ruling in this brief. Claude to ensure its decision record is
included during integration. No visual/browser or soak-performance pass is claimed.
