# T-08b — Optional wok shake

## Goal and requirements

TR-020, CTRL-003, CTRL-007: offer optional motion tosses with Circle as the accessible alternative, keeping the control floors and fit with the status-row shift accepted by D-340.

## Acceptance and implementation

- The play layout declares shake with `face-right` as its existing button alternative; no new drawn control or kit code.
- Only a shake press edge facing a non-burning wok reaches the existing station action. Existing content, held-item, completion and once-per-tick limits apply. Circle and shake together invoke that action once. There is no pan station type; only the wok qualifies. OQ-066 keeps one shake equal to one Circle tap until Randy rules in T-16.
- The platform placement matcher ignores shake and tilt when recognising the stick/four-face layout. The change is general and contains no game names.
- Pure tests use the kit’s actual placement area at 844×390 and 390×844: viewport height minus the existing 68 px shell allowance and the 21 px motion status row, then offset every part by 21 px. They check fit, bounds, status clearance, stick/face floors and non-overlap (circle distance for round faces; boxes against the stick). Start remains owned by the kit shell.
- Game bots and conformance checks are unchanged. Generic harness bots use default weights, including shake; the guard permits only four face bits plus `BUTTON.SHAKE` in held, pressed and released frames, proves all allowed inputs occur and checks whole-match replay.
- `pnpm perf` headless bots (`tools/perf/headless.ts`, `packages/platform/scripts/cli.ts`) use default weights. Wok Kaki perf runs now include shakes, so their bot inputs differ from earlier PERF-040 runs.

## Before/after placement (D-340)

Main’s no-shake layout uses an area of `width × (height − 68)`; this branch’s
shake layout uses `width × (height − 68 − 21)` with a 21 px downward offset.
Main’s stick/four-face placement algorithm matches this branch for the no-motion
layout. Coordinates below are `(left, top, width, height)` in the shell’s play
area, before D-328 scaling; both requested sizes fit at scale 1. Values are rounded
to two decimals. The status row occupies y=0…21 throughout the round on every phone.
The stick and ring move; the previous claim of unchanged geometry was incorrect.
Circular face targets do not overlap, although their transparent box corners do.

| Viewport | Part | Main without shake | Branch with shake |
| --- | --- | --- | --- |
| 844×390 | Stick | (13, 13, 515, 296) | (8, 29, 536, 285) |
| 844×390 | Cross | (629.53, 193.06, 112.2, 112.2) | (638.97, 202.95, 110, 110) |
| 844×390 | Circle | (718.06, 104.53, 112.2, 112.2) | (725.95, 115.97, 110, 110) |
| 844×390 | Square | (541, 104.53, 112.2, 112.2) | (552, 115.97, 110, 110) |
| 844×390 | Triangle | (629.53, 16, 112.2, 112.2) | (638.97, 29, 110, 110) |
| 390×844 | Stick | (13, 13, 91, 750) | (13, 34, 91, 729) |
| 390×844 | Cross | (196.90, 417.81, 100, 100) | (196.90, 427.81, 100, 100) |
| 390×844 | Circle | (276.81, 337.90, 100, 100) | (276.81, 347.90, 100, 100) |
| 390×844 | Square | (117, 337.90, 100, 100) | (117, 347.90, 100, 100) |
| 390×844 | Triangle | (196.90, 258, 100, 100) | (196.90, 268, 100, 100) |

## Round 2 checks

Checks run serially, each capped at 900 seconds, with `VITEST_MAX_WORKERS=2`
and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; `**/*.dom.test.ts` excluded.

- `pnpm exec vitest run games/tabao-rush packages/platform --exclude '**/*.dom.test.ts'`:
  passed, 106 files, 1,683 tests passed and one existing skip (371.52 s).
  Shake-enabled one/eight-player harness rounds and replay passed. Conservation
  passed in the broad run this round; no isolated retry was needed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the three round 2 TypeScript files, `--max-warnings 0`: passed.
- `pnpm lint:design`: passed, 658 files scanned.

Round 2 command output is in `uat/evidence/T-08b-wok-shake/round2-{tests,tsc,eslint,design,boxes}.log`;
documentation/evidence changes in the repo are confined to this slice note and
the allowed evidence `REPORT.md`.

## Round 1c checks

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

Round 1c history: the initial test run exposed the generic harness bots choosing the newly offered shake;
setting the fixture's shake weight to zero fixed this without changing its assertions.
That run also had two existing 5-second test timeouts. The broad rerun passed the host
screen test and timed out a different conservation case; the isolated whole-file retry
passed with all original limits. Initial lint findings (loose null comparison and a
test non-null assertion) were fixed. Logs and a check report are in the evidence folder.

## Batch UAT script

On an iPhone, open the Wok Kaki controller and inspect the kit enable step; exercise enable and Not now, confirming Circle remains usable and the shifted stick/four faces fit below the status row in landscape and portrait; also inspect Start. On K-07 over HTTPS, shake a real phone at a cooking wok and compare one toss with Circle; shake elsewhere and confirm no action (OQ-064). Capture screenshots and real-device results in the batch evidence.

## Out of scope

Kit presentation, sensor detection, protocol, bots, station timings and shared trackers.

## Close-out

Code and automated coverage: `rules/game.ts` (motion declaration), `rules/items.ts` (input routing), `controller.test.ts` (layout validation and geometry), `rules/stations.test.ts` (equivalence, combined input and inactive/elsewhere cases), `harness.test.ts` (four-face plus shake bots and replay), and platform `private-placement.ts` / `private-placement.test.ts` (shake/tilt status-row fit).

Evidence: `uat/evidence/T-08b-wok-shake/` contains check logs and `REPORT.md`. No DOM/browser tests or visual UAT were run, as instructed. No commits, installs or network access.

## Requests

Integrator: run and inspect batch UAT, including the iPhone enable step and K-07 real-phone shake over HTTPS (OQ-064), then update shared trackers. Review remains with Claude.
