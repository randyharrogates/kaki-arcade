# R-21 — Team score on phones

Requirement IDs: RZ-016, PLAT-022.

## Changes

On the scoreboard and end screen, a team member sees the team's total labelled
“Team score”, followed by a smaller note, “Your points N”. Placing still uses team
totals and shows “=” for tied teams. Solo and “No team” players retain their own
“Score”; teamless players still have no placing.

The scoreboard/end-screen revision fingerprints the displayed blocks, team header
and existing phase/player revision. A changed team total or own points therefore
refreshes the phone even when placing stays unchanged. Unchanged content on a new
tick retains the revision.

## Tests

`games/rabakz/src/rules/views.test.ts` uses the existing `twin` helper. Coverage
checks two teammates with different own points, shared team totals, tied placing
on both teams' phones, solo and teamless scores, and revision changes for totals
and own points without a placing change. Both scoreboard and over phases are covered.

## Checks

- Rabakz Vitest suite excluding `*.dom.test.ts`: 22 files, 378 tests passed.
- TypeScript build (`pnpm exec tsc -b tsconfig.build.json`): passed.
- ESLint on the two changed TypeScript files: passed.

## Close-out

Code: `games/rabakz/src/rules/views.ts`.
Tests: `games/rabakz/src/rules/views.test.ts` (RZ-016 / PLAT-022 score revisions,
team placing and teamless cases; existing solo scoreboard/end assertions).
UAT is deferred to the integration batch under D-318; no UAT script or evidence
is produced in this round. Review and integration remain with the lead.

## Requests

None.
