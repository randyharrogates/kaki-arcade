# Round 14 — review 8 corrections (RZ-004, PERF-001, DATA-002)

Removed the unused public/model question-origin field. The PERF-001 regression covers 120 consecutive steps in each of question, reveal, scoreboard and final intro using rule-generated states. Restoring the removed public field makes the key assertion fail (key-mutation.txt); the field was removed again before the broad run and typecheck. Added an explicit unknown-key defaults-helper test under D-367. Kept prepareMatch unchanged. Corrected the round12 reader audit and slice paste/history wording.

## Checks

All pnpm commands used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; Vitest used VITEST_MAX_WORKERS=2.

- `pnpm exec vitest run games/rabakz/host/screen.test.ts games/rabakz/src/rules/views.test.ts packages/platform/src/game/settings.test.ts`: exit 0; 3 files, 173 tests passed (targeted-tests.txt).
- Intentional mutation: `pnpm exec vitest run games/rabakz/host/screen.test.ts -t 'PERF-001 display key'`: exit 1 as expected; 1 failed, 125 skipped (key-mutation.txt).
- Requested single broad run: `pnpm exec vitest run games/rabakz packages/platform apps/web --exclude '**/*.dom.test.ts'`: exit 1; 6 files failed, 156 passed (162); 9 tests failed, 2395 passed, 1 skipped (2405), 80.64 s (non-dom-tests.txt). No rerun.
- `pnpm exec tsc -b tsconfig.build.json`: exit 0 (typecheck.txt; empty output).
- `pnpm exec eslint games/rabakz/src/rules/views.ts games/rabakz/host/view-model.ts games/rabakz/host/screen.test.ts packages/platform/src/game/settings.test.ts --max-warnings 0`: exit 0 (eslint.txt; empty output).
- `pnpm run lint:design`: exit 0, 703 files scanned (design-lint.txt).

## Broad-run failures / Requests

The exact requested exclusion still selects browser-backed ordinary .test.ts files. layout-fixtures.test.ts (2 tests) and team-polish.test.ts (1 test) attempted Chromium launches, blocked by sandbox MachPortRendezvous permission errors. No separate DOM/browser test command was run; no browser evidence is claimed.

Other failures: host-settings.test.ts expects one outbound view but receives two; local-player.test.ts expects button 32 but gets 16; phone-integration.test.ts (3 cases) expects roomLeaderName 'Player 1' but gets 'Player 1 2'; picker-host.test.ts expects unknown-key selection rejection, contrary to D-367's chosen dropping behaviour. These files were not changed. Integrator should reconcile these failures and the broad selector with the no-browser constraint before merge. Without git or a baseline run, no claim is made that these failures predate this round.

No git commands, commits, dependency changes or shared tracker edits.
