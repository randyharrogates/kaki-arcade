# R-23 — Rabakz teams up to four

## Goal and requirements

RZ-012, RZ-016, RZ-007 and PLAT-025; D-349–D-351. Use C-35 platform
pairing and R-22 scoring/timing with two, three or four teams.

## Built

- Metadata declares maxTeams 4 and teamsFromPlayers 5. The platform supplies
  automatic pairs (5–6 players → 3 teams, 7–8 → 4); optional two-team play
  remains available below five players.
- Team totals, question changes, scoreboard baselines and awards use arrays.
  Each wrong player costs their team up to 50, with a zero floor. Each team
  receives its largest tied winner award once; streaks and lock-out remain
  personal. Late-team selection balances every existing team.
- Phone badges and final team places use Red, Blue, Gold and Green names and
  platform colour tokens. Contract results list all initial teams, including
  teams emptied by departures, with competition places and member details.
- TV team chips support all four themes. Three/four-team question/reveal footers
  use two columns; each team's net change and personal points count up on reveal.
  The multi-team scoreboard uses two columns of team totals above compact personal
  rows. Final results include fourth place and arbitrary shared places, shown
  with '='; multi-team places run in rank order. The existing 1080p artboard
  scales to 720p. Two-team footer widths and podium ordering remain unchanged.
- Step tests cover three/four-team awards, mixed personal streaks, penalties,
  floors, end ties, phone identity and complete results. Metadata coverage checks
  platform pairs at 5–8 players; the existing conformance scenarios now exercise
  four teams through Rabakz metadata.

## Checks

All check processes run serially, with a 900-second limit,
VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.

- Targeted rules/meta/conformance: 4 files, 97 tests passed. Host/rule fit
  coverage: 175 passed with one null-team regression; after normalisation the
  affected results file passes all 28 tests. The earlier host screen/chip run
  passed all 137 tests; new four-team coverage includes four step/fit cases.
- Build TypeScript and changed-TypeScript ESLint passed; design lint passed
  (707 files). An initial lint run also supplied CSS to ESLint, which has no
  CSS configuration; CSS is covered by the design lint.
- Requested merge layer ran exactly once:
  `vitest run games/rabakz apps/web/src/team-setup.test.ts apps/web/src/session-loading.test.ts --exclude '**/*.dom.test.ts'`.
  Result: 21 files passed, 5 failed; 437 tests passed, 10 failed (447 total).
  Eight failures were game fixtures that assumed eight-player FFA or two default
  teams. Updated them to four-player FFA, explicit eight-player team sessions,
  and four default harness teams. The two web failures are outside this lane:
  team-setup.test.ts:42 expects the fifth player on team 0, but the platform
  adds team 2; :53 expects a two-team switch to team 0, but the four-team setup
  switches to team 2. Its later forced-teams/default-off assertions also need
  review against RZ-012. No web source or assertions were edited.
- After fixture corrections: all 4 affected game files / 54 tests passed.
  Final build TypeScript, ESLint on every changed TypeScript file and design
  lint (707 files) passed. The merge-layer command was not repeated.


No installs, network, commits, DOM or browser tests. No changes outside the issue lane.

## Batch UAT

- Six players: start a forced team match, confirm three platform pairs; change
  membership before Start and verify each phone's team name and colour.
- Eight players: confirm four platform pairs and all four colours/names on TV
  and phones. Also try uneven membership and long names.
- At 1920 × 1080 and 1280 × 720, inspect the team headers, personal points,
  five-question scoreboard, ordering, competition places and safe margins.
- Reveal: two team-mates win together, one with a streak; check largest award
  once, each personal award, net team change/count-up, wrong-answer costs,
  zero floors and per-player lock-out. Check reduced motion.
- Final results: distinct four places, two/three/four teams tied for first and
  a partial tie at second. Confirm every team and all eight personal scores are
  present, '=' is visible, and phone places agree.
- Replay below threshold with four players: FFA and optional two-team behaviour.

## Close-out

Implementation ready for integrator review; validation is recorded above. Visual fit
has not been verified: no screenshots or browser evidence were produced in this
round. The deterministic default four-team footer fit check passes; uneven
multi-team membership and final reveal transitions need the batch visual checks.

## Requests

Integrator: update the two obsolete web team-setup fixtures described above;
independent review, batch UAT above and performance assessment.
Review the four-team layout against the design direction before closure;
shared trackers and decisions remain integrator-owned.
