# C-55 — TV headers clear the room code

Round 1, 2026-11-22. Worktree C-55; assigned branch
`issue/C-55-scoreboard-header-code`. No git commands or commits performed, as requested.

The supplied C-21 rerun 5 screenshot was opened and visually inspected. The compact room
code covers the scoreboard's continuation hint after “Leader continues”.

## Implementation

- Rabakz: `games/rabakz/host/screen.css` reserves the full panel width
  (377 + 89 px) and a 21 px gap on every `.rz-header`: question, reveal,
  scoreboard, solo final and podium final. Scoreboard copy uses a single-column grid:
  heading first, complete continuation hint beneath it, with an 8 px gap and wrapping.
- `games/rabakz/host/view-model.ts` uses the reduced header width when fitting question
  and reveal details. The existing category fitting remains at the existing font floor.
- `games/rabakz/host/Results.tsx` deducts the hint row and gap from the scoreboard body
  budget. Final-results budgets remain as before.
- Peek Poker: play/reveal `.pp-side` already reserves the panel height plus a 21 px gap.
  Results/scoreboards/finals `.pp-results` now reserve 144 + 21 px above their content,
  guarding the top-right corner when a long score list reaches the top of the results area.
- Wok Kaki: level-selection header now reserves the panel width plus 21 px, retaining
  its 1.618 : 1 columns. Cook-picker heading/hint have the same maximum width reserve.
  Gameplay uses the canvas HUD and content-bound placement; it has no corresponding
  full-width DOM header row. Tutorial copy is in its rail/ring, not a header row.

All added spacing comes from existing UI tokens. No dependencies or contract changes.

## Validation

Checks ran individually with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and
`VITEST_MAX_WORKERS=2`:

1. Targeted Vitest: Rabakz `header-room-code.test.ts`, `results.test.ts`, `screen.test.ts`;
   web `room-code-p14.test.ts`, `room-code-layout.test.ts`: 5 files, 167 tests passed.
2. After extending coverage for the other games, `header-room-code.test.ts`: 6 tests passed.
3. `pnpm exec tsc -b`: passed.
4. `pnpm exec tsc -b tsconfig.build.json`: passed.
5. ESLint on the four changed TypeScript/TSX files, `--max-warnings 0`: passed.
6. `pnpm lint:design`: passed, 741 files scanned (covers the changed CSS).

The regression checks assert the actual CSS reservation, its agreement with
`codePlacement()` and the copy-fit model, and hint-width clearance at 1280, 1920 and
3840. These widths uniformly scale the existing 1920 × 1080 artboard. They also guard
Peek Poker's vertical reserve and Wok Kaki's width reserves. No browser/DOM tests,
UAT, performance runs, installs or network access were used.

## Close-out

- Requirements: RZ-007 (header detail fitting), RZ-032 (results), PLAT-034 (readable
  in-game room code), existing DESIGN spacing/layout rules.
- Code: the Rabakz files above; `games/peek-poker/host/screen.css`;
  `games/tabao-rush/host/level-select.css` and `cook-picker.css`.
- Tests: `games/rabakz/host/header-room-code.test.ts` and updated scoreboard body
  budget assertion in `games/rabakz/host/results.test.ts`; existing targeted tests above.
- Evidence: [report](../../uat/evidence/C-55-scoreboard-header-code/REPORT.md).
- Status: implementation and permitted checks complete; integrator review and rendered
  UAT pending. No post-fix screenshot exists for this round.

## Requests

- Integrator: review and run the permitted batch UAT at the three target widths,
  including eight-player and four-team scoreboards, question/reveal with long details,
  finals, Peek Poker results, and Wok Kaki level/cook selection.
- Requirement label correction: the brief calls PLAT-010 the room-code requirement,
  but the current PRD defines PLAT-010 as player connection quality. PLAT-034 explicitly
  requires the room code to stay readable during play; this implementation follows that
  stated behaviour and the brief's explicit requested fix. No protected document changed.
