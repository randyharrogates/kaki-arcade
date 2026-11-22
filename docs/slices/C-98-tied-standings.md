# C-98 — Tied standings

Requirement: RZ-016. Round 1, 2026-11-22.

The generic platform Results list in `apps/web/src/results.tsx` now prefixes a
reported place with `=` when multiple entrants have equal reported scores. Team
and individual scores are compared within their own lists, so a team and a player
with the same score do not create a tie. Sorting, scores and reported numeric
places are unchanged; no game-specific code was added to the platform.

Audited Rabakz's final standings (`host/Results.tsx` and `host/standings.ts`):
individual and team ties already use `=`, with the decided “Tied for first” wording
on the applicable shared podium. `src/rules/views.ts` already supplies phone Place
values such as `=1st` for both teams and free-for-all, as D-312 requires. The web
phone retains and renders that Place stat unchanged on platform Results.

Added platform rendering tests for first-place ties, middle ties and no ties,
for teams and individuals, including equal scores across the two separate lists.
Extended Rabakz final phone Place tests with the same cases in both modes.

## Validation

- Targeted unit tests: `apps/web/src/results.test.ts` and
  `games/rabakz/src/rules/views.test.ts`: 91 tests passed.
- ESLint on all three changed TypeScript files: passed.
- Design lint: passed (763 files).
- Both TypeScript build checks (`pnpm exec tsc -b` and
  `pnpm exec tsc -b tsconfig.build.json`): passed.

Commands use `VITEST_MAX_WORKERS=2` for Vitest and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No DOM tests, UAT, performance suite,
full workspace verification or git commands were run, following the round brief.

## Close-out

Implementation and targeted unit coverage are complete. Browser visual review
remains with the integrator; no new screenshot evidence is claimed. No app fault
blocked this round.

## Requests

Integrator: review the platform Results TV list in the next applicable UAT rerun
and handle the issue-branch commit (this brief prohibits git commands).
