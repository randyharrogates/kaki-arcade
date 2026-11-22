# C-103 — Free-for-all team scores

Goal: initialise Rabakz free-for-all without team totals, including after a team match in the same room.

Requirements: RZ-012, RZ-014; D-349, D-353 and D-371.

Acceptance:
- A teams-off match exposes `teamScores: []` and `teamChanges: []` from question 1.
- Four running joins leave the starting free-for-all mode and empty team totals intact.
- Team matches initialise one zero score/change per team and retain their scoring rules.

Classification: (a), app fault. `games/rabakz/src/index.ts` allocated scores with an unconditional `Math.max(2, ...player team ids)`. Thus every fresh FFA allocated two entries independently of previous matches. Neither `settings.teams` nor a carried-over count is involved: settings has no teams field, and `teamsInUse(players)` already correctly detected FFA. D-371 preserves the starting mode across running joins; no reviewed team decision specifies dummy FFA totals.

Change: use the same `teamsInUse(players)` result for both the mode and score allocation; initialise changes to matching zero entries. Existing scoring, deductions, reveal, question-advance and scoreboard snapshots map over these arrays and preserve empty FFA totals. No platform or public-view filtering change is needed; simulation stays pure and deterministic.

Tests: new real room/session regression cases start uneven 3–1–1 and 5–1–1–1 team sessions, dispose them, return the same room to four players with teams cleared, then start FFA and admit four running joins. Assertions inspect question 1, every join, waiting participants, and empty totals through wrong-answer/reveal/next-question transitions. Separate cases require exactly 2, 3 and 4 team entries. Existing random-match and scoreboard tests now require empty FFA totals and retain exact two-team totals; their old dummy-array assumptions were corrected without removing assertions.

Evidence reviewed: X-14 `uat/evidence/X-12-rabakz-teams/rerun15-1122/REPORT.md` lines 38–79 and stills `94-host-failure.png` / `103-host-failure.png`. Both show the FFA Players footer; the latter shows four waiting joiners. These are supplied failure evidence, not post-fix browser validation.

UAT script: rerun the existing X-12 D-371 step after team matches; keep both `teamScores === []` expectations unchanged and confirm four starting players plus four waiting joiners without team groups. No browser, DOM, UAT or performance run performed in this issue, as requested.

Out of scope: team setup UI, contracts, game specs, trackers, dependency changes and git operations.

## Close-out

Validation results are recorded in `docs/slices/C-103.last.txt`. Implementation is ready for integrator review once the listed checks pass; browser rerun remains with the integrator. Only Rabakz source/tests and the requested slice documents changed.

## Requests

None. X-12 needs no assertion change. Integrator to review and rerun the existing D-371 browser step.
