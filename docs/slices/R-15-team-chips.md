# R-15 — Team chips

## Goal

Show D-216 team chips throughout Rabakz play, with a game-provided generic phone header badge.

## Requirement IDs

PLAT-025 and RZ-012 (D-216). The round-1 brief's RZ-014 refers to mid-match joining;
this implementation follows the team presentation requirement identified by D-216 and the backlog.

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
- Free-for-all retains its existing rendering and outcome copy. Chips fade in with token timing
  and ease-out; the reduced-motion media query removes the fade.
- R-08's PLAT-025 observation is now a hard text/colour assertion scoped to identity chips,
  excluding answer option labels.

No platform contract, tracker, dependency, lockfile or other shared document was changed.
The platform addition is only the requested validation test beside the layout tests.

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

Planned evidence: `uat/evidence/R-15-team-chips/round1c/`. No screenshots or UAT evidence have
been generated or visually accepted in this round, as required by the brief.

## Close-out

Branch: `issue/R-15-team-chips`. Implementation complete for integrator review; visual acceptance
is outstanding. Checks run one at a time, all within ten minutes:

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

Integrator: run the new DOM test, generate the content bank, execute the UAT command above,
inspect its stills, run the required integration/performance gates and review before merging.
No further contract change is requested.
