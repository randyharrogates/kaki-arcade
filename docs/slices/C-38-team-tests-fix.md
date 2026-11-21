# C-38 — Seated team availability regression

## Goal and scope

Restore PLAT-025 match team stability under D-082 while preserving the two-to-four-team
support of D-349/D-350. No UI, contracts or tests changed.

## Cause

The C-35 availability check in `packages/platform/src/session/index.ts` captures the
initial room team keys, then checks those keys against each seated player's current
`room.team`. A room assignment can therefore make an initial team appear empty even
though its seated game player still belongs to it. `sync()` then pauses the session;
the same `enough()` check also gates sampling, resume and quit.

D-082 says: “a seated player's team is fixed for the rest of the match; a team change
in the room takes effect at the next match.” D-349 expands support to four teams and
D-350 chooses the setup presentation; neither replaces that match lifecycle rule.

## Fix

Check every initial team against `s.player.team`, mapping the initial room key through
`TEAM_KEYS` to the numeric game team ID. The existing seated player remains the source
of truth. Room assignment changes, clearing and reassignment cannot empty a game team;
actually removing its final seated player still does, including Gold and Green.
Initial validation, newcomer assignment and four-team support are unchanged.

## Checks

All commands ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Logs are in
`uat/evidence/C-38-team-tests-fix/`.

| Command | Result | Log |
| --- | --- | --- |
| `pnpm exec vitest run packages/platform/src/session/c10-review.test.ts` | PASS: 29 tests | `c10-review.log` |
| `pnpm exec vitest run packages/platform/src/session/c10-round2.test.ts` | PASS: 9 tests | `c10-round2.log` |
| `pnpm exec vitest run packages/platform/src/session/c10-round3.test.ts` | PASS: 6 tests | `c10-round3.log` |
| `pnpm exec vitest run packages/platform/src/session apps/web/src/team-setup.test.ts --exclude '**/*.dom.test.ts'` | PASS: 114 tests, 12 files | `session-and-team-setup.log` |
| `pnpm exec tsc -b tsconfig.build.json` | PASS: exit 0, no diagnostics | `typecheck.log` |
| `pnpm exec eslint packages/platform/src/session/index.ts --max-warnings 0` | PASS: exit 0, no diagnostics | `eslint.log` |
| `pnpm run lint:design` | PASS: 700 files | `design-lint.log` |

No assertions were deleted or changed. No DOM/browser tests or git commands ran.

## Close-out

PLAT-025 / D-082: corrected `enough()` in `packages/platform/src/session/index.ts`.
The three named regression tests pass, including the change → null → reassign case
with no joins/leaves and continued simulation steps. The existing four-team removal
test and web team setup tests pass in the broader targeted run. Evidence is listed
above. Ready for the lead's independent review; no commit made, as requested.

## Requests

None.
