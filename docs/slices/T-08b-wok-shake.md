# T-08b — Optional wok shake

## Goal and requirements

TR-020, CTRL-003, CTRL-007: offer optional motion tosses with Circle as the accessible alternative, preserving the existing controller geometry.

## Acceptance and implementation

- The play layout declares shake with `face-right` as its existing button alternative; no new drawn control or kit code.
- Only a shake press edge facing a non-burning wok reaches the existing station action. Existing content, held-item, completion and once-per-tick limits apply. Circle and shake together invoke that action once. Pans use the existing wok station type.
- The platform placement matcher ignores shake and tilt when recognising the stick/four-face layout. The change is general and contains no game names.
- Pure tests compare the entire placement with the pre-shake layout at 844×390 and 390×844. Start remains owned by the unchanged kit shell.
- Game bots and conformance checks are unchanged. The generic harness bot fixture explicitly
  sets its existing shake weight to zero, retaining the original four-face-only assertions.

## Checks

Checks ran one at a time, each with a 900-second timeout, `VITEST_MAX_WORKERS=2`
and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. DOM and browser tests were excluded.

- Vitest, `games/tabao-rush` and `packages/platform`: 106 files, 1,682 tests passed,
  one existing skip and one conservation test timed out at its unchanged 5-second limit.
  The entire affected `rules/review/review.test.ts` file then passed alone: 34/34 tests.
  Whole-match conformance and repeat-tap checks passed without changes.
- After the final lint fixes, the four affected test files passed again: 36/36 tests
  (stations, controller, harness and platform placement).
- `pnpm exec tsc -b tsconfig.build.json`: passed on the final code.
- ESLint on all seven changed TypeScript files, `--max-warnings 0`: passed.
- `pnpm lint:design`: passed, 658 files scanned.

The initial test run exposed the generic harness bots choosing the newly offered shake;
setting the fixture's shake weight to zero fixed this without changing its assertions.
That run also had two existing 5-second test timeouts. The broad rerun passed the host
screen test and timed out a different conservation case; the isolated whole-file retry
passed with all original limits. Initial lint findings (loose null comparison and a
test non-null assertion) were fixed. Logs and a check report are in the evidence folder.

## Batch UAT script

On an iPhone, open the Wok Kaki controller and inspect the kit enable step; exercise enable and Not now, confirming Circle remains usable and the stick/four faces/Start retain their positions in landscape and portrait. On K-07 over HTTPS, shake a real phone at a cooking wok and compare one toss with Circle; shake elsewhere and confirm no action (OQ-064). Capture screenshots and real-device results in the batch evidence.

## Out of scope

Kit presentation, sensor detection, protocol, bots, station timings and shared trackers.

## Close-out

Code and automated coverage: `rules/game.ts` (motion declaration), `rules/items.ts` (input routing), `controller.test.ts` (layout validation and geometry), `rules/stations.test.ts` (equivalence, combined input and inactive/elsewhere cases), `harness.test.ts` (four-face bots with shake disabled), and platform `private-placement.ts` / `private-placement.test.ts` (shake/tilt invariance).

Evidence: `uat/evidence/T-08b-wok-shake/` contains check logs and `REPORT.md`. No DOM/browser tests or visual UAT were run, as instructed. No commits, installs or network access.

## Requests

Integrator: run and inspect batch UAT, including the iPhone enable step and K-07 real-phone shake over HTTPS (OQ-064), then update shared trackers. Review remains with Claude.
