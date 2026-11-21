# C-59 — Rabakz footer clears the room code

## Goal and requirements

Keep the in-game room code and Rabakz footer readable together: PLAT-034 and RZ-012,
with D-350 team corner order and D-371 legal splits.

## Acceptance

- No player row intersects the full bottom-right room-code panel at 1920 × 1080 or
  1280 × 720, in question, answered or reveal states, for free-for-all and 2–4 teams.
- Cover every non-empty team split through eight players, including 3–1–1,
  3–2–1–1, 5–1–1–1 and 2–2–2–2. Keep 34 px artboard type and team-id corner order.
- Establish the reported reveal count-up's final targets without changing scoring.

## Implementation

`games/rabakz/host/view-model.ts` now exposes player row boxes and separate outer
column widths and team-block widths. It checks reveal geometry during the question
as well. A right-hand team that would touch the panel first tries a narrower block
with one player column. The outer grid retains the team's corner. A measured header
budget prevents a narrowed team total/award from spilling into the panel.

If that reflow cannot fit vertically or horizontally, the footer reserves the full
466 px panel width plus a 21 px gutter. This fallback retains 34 px type, shows compact
status marks and scores (full text remains accessible), and permits a three-character
average name prefix plus ellipsis instead of six; full names remain in the title.
Thinking uses “…” in that fallback to retain space for five-digit scores. Free-for-all
reserves the full strip width. `Screen.tsx` and `screen.css` consume the model's block
widths and column counts. No dependencies, rules or shared contracts changed.

## Regression evidence

Evidence directory: `uat/evidence/C-59-rabakz-footer-code/`.

- `before.txt`: regression suite run before the implementation; the 2–2–2–2 case fails.
- `unit.txt`: final targeted unit results, including explicit reconstruction of the old
  seat-8 box: y=847–902 against panel y=881–1025 at 1080p. Its right edge also crosses
  the panel's left edge. The new model's player boxes do not intersect that panel.
- Every positive split through eight players across 2, 3 and 4 teams is tested in
  question and reveal, at 1920 and 1280 widths with proportional 1080/720 heights,
  and scores 0, 1,500 and 15,000. The question and answered states share this layout.
  Free-for-all checks the stronger containing-strip horizontal reserve.
- Original screenshot inspected:
  `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-14/uat/evidence/R-15-team-chips/rerun5-1122/77-host-failure.png`.
  It visibly cuts through Green's seat-8 player row.

## Count-up inspection (unchanged)

`Screen.tsx` renders both totals through `Score`: the team counts from
`team.total - team.gained` to `team.total`; each player counts from
`p.score - p.gained` to `p.score`. The signed team award is rendered immediately.
`packages/ui/src/motion.ts` `countUpAt` returns exactly the target at/after its duration
(default 987 ms); `Score` also accounts for stagger and slow-motion settings.

`games/rabakz/src/rules/flow.ts` `teamAwards` awards once per team, and `reveal` adds
that award to the team total and the corresponding award to the sole winner's score.
With the screenshot's two previous wrong options, the base award is 30. Gold's only
winner is seat 3; neither Gold nor that player has a prior penalty/score in this first
question. Thus the observed team “12 +30” and player “✓ 12” are count-up frames and
both targets are 30. No fault found. Team totals generally use one award per team,
so they need not equal the sum of multiple teammates' individual awards in other states.

## Validation

Requested checks only, with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; results in the evidence directory.

- Targeted unit tests: `team-footer.test.ts`, `screen.test.ts`, `overflow.test.ts`,
  `team-chips.test.ts` — 340 tests passed.
- Both TypeScript builds, changed-file ESLint and design lint: final results recorded
  in the evidence report.
- No browser/DOM tests, UAT, performance run, install, network operation or git command.

## UAT script for integrator

Use the existing R-15 rerun procedure on the supplied worktree ports 5130/5131/5132.
Capture question, answered and reveal at both resolutions for the four named splits,
then their team-id permutations and two-team/free-for-all cases. Confirm seat 8, all
team totals/awards and the room code are unobscured. Capture reveal at rest to confirm
Gold/player totals settle to 30. Browser UAT and independent review remain pending.

## Close-out

PLAT-034 / RZ-012 implementation: `games/rabakz/host/Screen.tsx`, `view-model.ts`,
`screen.css`. Tests: `team-footer.test.ts`, with the existing targeted host suites.
Evidence: `uat/evidence/C-59-rabakz-footer-code/`. Work prepared in the supplied C-59
worktree; no commit was made because this round explicitly prohibits git commands.

## Requests

Integrator: review the narrow-block/fallback layouts visually in batch UAT, including
the fallback name truncation, then commit and update shared trackers. No out-of-lane
code changes requested.
