# R-15 — Team chips

## Goal

Show D-216 team chips throughout Rabakz play, with a game-provided generic phone header badge.

## Requirement IDs

PLAT-025 and RZ-012 (D-216). RZ-012 is the team presentation requirement for all rounds.

## Acceptance and implementation

- `src/rules/views.ts` supplies the existing `PrivateView.headerBadge` in every team phone phase,
  including lock-out, final announcement, scoreboard and results. Free-for-all omits it.
- `apps/web/src/phone-route.tsx` passes the generic badge to `ControllerShell`; the shell uses
  its colour token and text without game or team knowledge. Phone chips use bold ink at 21 px
  on a 34 px pill; TV chips use 34 px on a 55 px pill.
- `host/TeamChip.tsx`, `Screen.tsx` and `screen.css` render red-left/blue-right Answered groups,
  headed by chips and current team totals. Player identities carry chips in question, lock-out
  and reveal. The reveal has room for two outcome lines. Scoreboard team panels share the chip.
- `host/view-model.ts` retains R-18's outcome and optional streak/bonus fitting, reserving chip
  padding, text width, gaps and the team award. Awards use the once-per-team maximum, including
  150 and doubled 300; game-owned public reveal data retains awards when a winner departs.
- Free-for-all retains its existing rendering and outcome copy. TV chips enter through the block crossfade;
  the phone badge retains its token fade and reduced-motion handling.
- R-08's PLAT-025 observation is now a hard text/colour assertion scoped to identity chips,
  excluding answer option labels.

PrivateView and ARCHITECTURE §3 changed in 8a83aa79 to carry the generic header badge.
No tracker, dependency or lockfile changed. The platform validation test covers that badge.

## Tests

- `games/rabakz/host/team-chips.test.ts`: phone badge presence/absence across phases, split order
  and totals, 100/150/300 awards, fitting with chip widths, tied-team awards and departed winners.
- `packages/platform/src/game/header-badge.test.ts`: accepts a badge; rejects over-long text,
  an unknown colour and an extra key.
- `games/rabakz/host/team-chips.dom.test.ts`: written for the integrator, not executed. Covers TV
  identity chips, ordering, scoreboard panels, streak award copy, 1080p/720p group bounds, both
  teams' phone badges and free-for-all absence. It reuses apps/web's installed Vite tool through
  module resolution, adding no dependency.
- Existing result tests now recognise the chip component; the existing pre-reveal privacy test
  still compares every public/model field before and after a correct press.

## UAT script and planned evidence

`uat/slices/R-15-team-chips.mjs` pairs four phones in team mode. It captures the question on TV
and every phone, one locked-out phone per team, the split Answered row at the normal viewport
and 1280 × 720, the first award, a forced third consecutive win (150 with Streak 3) and the
scoreboard. Distinct wrong options keep the second wrong press available after the first lock-out.

Run after generating the missing `content/rabakz/generated/` bank with
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm --filter @kaki/content-rabakz build`:

```sh
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false KAKI_PORT_WEB=5770 KAKI_PORT_SIGNAL=5771 KAKI_PORT_UAT=5772 pnpm uat -- R-15-team-chips --phones 4 --out round1c
```

Round1c passed at 3538be08; evidence: `uat/evidence/R-15-team-chips/round1c/`.
The integrator runs round2, R-08 r15-teams and performance checks.

## Close-out

Branch: `issue/R-15-team-chips`. Implementation complete for integrator review; visual acceptance
is outstanding. Round-1 checks ran one at a time, all within ten minutes:

- Prescribed Rabakz/controller-kit unit command with all three specified exclusions: **444 passed,
  29 files**. No DOM tests executed.
- Additional platform badge unit test: **1 passed**.
- Fresh `tsc -b tsconfig.build.json`, including UAT and DOM test typing: **passed**;
  `--clean` ran before and after the build.
- Prescribed ESLint command, including the final R-08 assertion: **passed**.
  Additional lint of the apps/web forwarding change and platform validation test: **passed**.
- `pnpm run lint:design`: **passed**, 516 files scanned.
- `git diff --check`: **passed**.

No commit, verify, UAT, performance or install command was run, following the round-1 brief.

## Requests

Integrator: run the DOM tests, round2 UAT, R-08 r15-teams and performance checks;
inspect the stills and review before merging. Round1c passed at 3538be08.
No further contract change is requested.

## Review rounds and decisions

- Round 1 implemented D-216; PrivateView and ARCHITECTURE §3 changed in 8a83aa79.
- Round1c passed at 3538be08.
- Round 2 (RZ-012): added team secrecy coverage for every seat, shared the team-award helper
  between reveal scoring and public projection, and tested published awards against score deltas
  for 100, streak-3 150, final streak 300 and two tied teammates awarded once.
- Team reveal statuses show ✓, +N and score; a fixed token-width status column uses Copy
  crossfades and the free-for-all ⊘ / ••• / → glyphs. Chips sit directly after names.
- Outcome fitting now checks no-streak copy too, with eight tied winners across both teams.
  TeamChip uses the UI colour labels; pure rules retain their own labels.
- Removed the TV chip fade; retained the phone badge fade. Added a phone-route forwarding DOM
  test and a final-round R-08 phone badge assertion.
- D-283: team totals remain off reveal because the 377 px footer cannot hold header and outcome
  rows (finding 7 not taken). The outcome row remains 110 px, two 55 px tokens (finding 10 not taken).
- The integrator runs round2, R-08 r15-teams and perf. No DOM tests, UAT or perf run by this agent.

### Round-2 check results

All prescribed commands ran one at a time with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false;
none exceeded ten minutes.

- Rabakz/controller-kit/platform unit suite with the three exclusions: **77 files passed;
  1543 tests passed, 1 skipped**. The first run exposed a single-name outcome regression;
  corrected it to preserve named winners, then the full prescribed suite passed.
- `tsc -b tsconfig.build.json`: **passed**, including UAT slices and DOM test typing;
  corrected fixture type annotations after the first build. Subsequent `--clean`: **passed**.
- Prescribed ESLint command: **passed** after removing two existing unused R-08 imports.
- `pnpm run lint:design`: **passed**, 523 files scanned.
- `git diff --check`: **passed**.
- DOM tests remain unexecuted: `games/rabakz/host/team-chips.dom.test.ts` and
  `apps/web/src/rabakz-phone.dom.test.ts` are for the integrator.

No commit, verify, UAT, perf or install was run in round 2. Existing round1c evidence was left intact.

## Round 3

PLAT-025: retired C-21's interim late-joiner team line (D-285 point 4). The existing
header badge carries the team from the first private view, including “You join at the
next question”, and throughout play.

- `games/rabakz/src/rules/views.ts`: removed the appended “You're on … team” block.
- `games/rabakz/src/rules/rules.test.ts`: replaced the interim-line assertion with the
  exact badge text and colour; added both-team coverage for the initial waiting view
  and every phase, asserting the badge and absence of “You're on” text.
- `apps/web/src/rabakz-phone.dom.test.ts`: forwards the private-view badge into the
  fixture's ControllerShell and asserts it in `late-team-reveal`; retains the long-answer
  wrapping, visibility, bounds and overflow checks.
- `uat/slices/C-21-late-joiner-team.mjs`: reads the newcomer team from
  `.ka-controller-badge` on joined, Locked in, reveal and scoreboard stills.
- `uat/slices/R-08-full-match.mjs`: checks the teams joiner's exact header badge text.

### Round-3 check results

The three prescribed checks ran one at a time with
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and a ten-minute timeout each.

- Prescribed unit suite (`games/rabakz apps/web packages`, all three exclusions,
  `VITEST_MAX_WORKERS=2`): **160 files passed; 2915 tests passed, 1 skipped**.
- `pnpm exec tsc -b`: **passed** on rerun after removing an out-of-scope extra UAT
  colour-helper call caught by the first run. No files were emitted outside dist folders.
- Prescribed ESLint command with `--max-warnings 0`: **passed**.

No commit, verify, UAT or install was run. Existing evidence was left intact.

DOM tests for the integrator (not run here): `apps/web/src/rabakz-phone.dom.test.ts`,
including `late-team-reveal` and phone-route badge forwarding, and
`games/rabakz/host/team-chips.dom.test.ts` for the existing team-chip regression coverage.
