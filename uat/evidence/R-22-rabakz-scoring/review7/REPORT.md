# R-22 round 11 / review 7

All check commands used `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2`.
No git, DOM/browser execution or commits. The DOM test was edited and statically linted only.

| Check | Command after `pnpm` | Result / actual output |
| --- | --- | --- |
| Attack | `exec vitest run games/rabakz/src/rules/attack.test.ts` | exit 0, 42 passed; attack.log |
| Reconnect | `exec vitest run games/rabakz/src/reconnect.test.ts` | exit 0, 7 passed; reconnect.log |
| Shared timing, once | `exec vitest run games/rabakz packages/platform/src/session --exclude '**/*.dom.test.ts'` | exit 1, 509 passed, 4 failed; shared-timing.log |
| Corrected new regression | `exec vitest run games/rabakz/src/session.test.ts -t 'emits drops held'` | exit 0, 1 passed; reveal-regression.log |
| Adapter | `exec vitest run apps/web/src/session-adapter.test.ts` | exit 0, 26 passed; adapter-final.log |
| Build TypeScript | `exec tsc -b tsconfig.build.json` | exit 0; typecheck.log (no diagnostics) |
| Changed-file ESLint | `exec eslint` with files below and `--max-warnings 0` | exit 0; eslint.log (no diagnostics) |
| Design lint | `run lint:design` | exit 0, 703 files; design-lint.log |

The shared run was not repeated. Its new test initially omitted the Skip option's
required value (`'skip'`); that test input was corrected and only the new test rerun.
The adapter's first new object assertion used an exact 7900 literal; actual dropped
steps produce 7900.000000000001. The final assertion compares both fields directly
with the emitted event, retaining the existing `toBeCloseTo(7900)` assertion.
Initial failure output is retained in adapter.log and reconnect-before.log.

Three shared-suite failures remain outside R-22's timing work:
- c10-review.test.ts: `PLAT-025 D-082 later room team assignment preserves the seated game team`
- c10-round2.test.ts: `R5 room team changes keep game teams fixed without duplicate joins (D-082)`
- c10-round3.test.ts: `Q3 team frozen: change, null, reassign → no join/leave, enough() agrees with game`

They expect an unpaused session after moving room players onto one team, but
`enough()` checks current room teams rather than frozen game teams. The relevant
`initialTeams`/`enough()` implementation is byte-identical in main and this worktree;
main-comparison.txt records both source excerpts. No main tests were run. These
files and behaviour were left unchanged for the integrator.

ESLint files:
packages/platform/src/session/index.ts
packages/platform/src/session/timer.test.ts
apps/web/src/session-adapter.ts
apps/web/src/session-adapter.test.ts
games/rabakz/host/Screen.tsx
games/rabakz/host/screen.test.ts
games/rabakz/host/question-timer.dom.test.ts
games/rabakz/src/rules/attack.test.ts
games/rabakz/src/reconnect.test.ts
games/rabakz/src/session.test.ts

Checks were launched in the requested order. TypeScript was still completing when
ESLint was launched, so those two checks briefly overlapped; the test runs did not.
