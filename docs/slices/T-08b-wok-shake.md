# T-08b — Optional wok shake

## Goal and requirements

TR-020, CTRL-003, CTRL-007: offer optional motion tosses with Circle as the accessible alternative, keeping the control floors and fit with the status-row placement in D-340 and D-341.

## Acceptance and implementation

- The play layout declares shake with `face-right` as its existing button alternative; no new drawn control or kit code.
- Only a shake press edge facing a non-burning wok reaches the existing station action. Existing content, held-item, completion and once-per-tick limits apply. Circle and shake together invoke that action once. There is no pan station type; only the wok qualifies. OQ-066 keeps one shake equal to one Circle tap until Randy rules in T-16.
- The platform placement matcher ignores shake and tilt when recognising the stick/four-face layout. The change is general and contains no game names.
- Pure tests pass the full play area and the 21 px status height to `placeController`, then use its returned part and status boxes. They cover 844×322, 390×776, 844×301, 874×301 and 874×290 play areas. They check fit, bounds, status clearance, stick/face floors and non-overlap (circle distance for round faces; boxes against the stick). Start remains owned by the kit shell.
- Game bots and conformance checks are unchanged. Generic harness bots use default weights, including shake; the guard permits only four face bits plus `BUTTON.SHAKE` in held, pressed and released frames, proves all allowed inputs occur and checks whole-match replay.
- `pnpm perf` headless bots (`tools/perf/headless.ts`, `packages/platform/scripts/cli.ts`) use default weights. Wok Kaki perf runs now include shakes, so their bot inputs differ from earlier PERF-040 runs.

## Before/after placement (D-340)

K-06b owns the status placement: both layouts receive the full play area
(viewport minus the 68 px shell allowance). With shake, `placeController` also
receives status height 21 and returns all boxes in play-area coordinates.
The row spans the width where controls fit (D-340); at 301 px height it occupies
only the stick column so the faces retain their 110 px floor (D-341).
At 874×290, D-328 uses the same required canvas and scale as without shake.
Review 2 finding 1 is fixed by K-06b, with Wok Kaki regression coverage here.
Coordinates below are `(left, top, width, height)` before scaling, rounded to two
decimals. The first column is the play area. All listed areas fit at scale 1.
Portrait faces are 100 px, above their 89 px floor. Circular face targets do not
overlap, although their transparent box corners do.

| Play area | Part | Main without shake | Branch with shake |
| --- | --- | --- | --- |
| 844×322 | Status | — | (8, 0, 828, 21) |
| 844×322 | Stick | (13, 13, 515, 296) | (8, 29, 536, 285) |
| 844×322 | Cross | (629.53, 193.06, 112.2, 112.2) | (638.97, 202.95, 110, 110) |
| 844×322 | Circle | (718.06, 104.53, 112.2, 112.2) | (725.95, 115.97, 110, 110) |
| 844×322 | Square | (541, 104.53, 112.2, 112.2) | (552, 115.97, 110, 110) |
| 844×322 | Triangle | (629.53, 16, 112.2, 112.2) | (638.97, 29, 110, 110) |
| 390×776 | Status | — | (13, 0, 364, 21) |
| 390×776 | Stick | (13, 13, 91, 750) | (13, 34, 91, 729) |
| 390×776 | Cross | (196.90, 417.81, 100, 100) | (196.90, 427.81, 100, 100) |
| 390×776 | Circle | (276.81, 337.90, 100, 100) | (276.81, 347.90, 100, 100) |
| 390×776 | Square | (117, 337.90, 100, 100) | (117, 347.90, 100, 100) |
| 390×776 | Triangle | (196.90, 258, 100, 100) | (196.90, 268, 100, 100) |
| 844×301 | Status | — | (8, 8, 536, 21) |
| 844×301 | Stick | (8, 8, 536, 285) | (8, 29, 536, 264) |
| 844×301 | Cross | (638.97, 181.95, 110, 110) | (638.97, 181.95, 110, 110) |
| 844×301 | Circle | (725.95, 94.97, 110, 110) | (725.95, 94.97, 110, 110) |
| 844×301 | Square | (552, 94.97, 110, 110) | (552, 94.97, 110, 110) |
| 844×301 | Triangle | (638.97, 8, 110, 110) | (638.97, 8, 110, 110) |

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

On an iPhone, open the Wok Kaki controller and inspect the kit enable step; exercise enable and Not now, confirming Circle remains usable and the stick/four faces fit with a full-width status row at 844×322 and 390×776, and a stick-column row at 844×301 and 874×301; also inspect Start. On K-07 over HTTPS, shake a real phone at a cooking wok and compare one toss with Circle; shake elsewhere and confirm no action (OQ-064). Capture screenshots and real-device results in the batch evidence.

## Out of scope

Kit presentation, sensor detection, protocol, bots, station timings and shared trackers.

## Close-out

Code and automated coverage: `rules/game.ts` (motion declaration), `rules/items.ts` (input routing), `controller.test.ts` (layout validation and geometry), `rules/stations.test.ts` (equivalence, combined input and inactive/elsewhere cases), `harness.test.ts` (four-face plus shake bots and replay), and platform `private-placement.test.ts` (the unique old tilt geometry case). Platform source is owned by K-06b.

Evidence: `uat/evidence/T-08b-wok-shake/` contains check logs and `REPORT.md`. No DOM/browser tests or visual UAT were run, as instructed. No commits, installs or network access.

## Requests

Integrator: run and inspect batch UAT, including the iPhone enable step and K-07 real-phone shake over HTTPS (OQ-064), then update shared trackers. Review remains with Claude.


## Round 3b checks (D-344)

Ran one at a time, each capped at 600 seconds, with `VITEST_MAX_WORKERS=2`
and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Targeted Vitest: controller, harness, stations and platform private-placement only;
  **4 files, 58 tests passed** (65.68 seconds), `--maxWorkers=2`.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the two changed test files, `--max-warnings 0`: passed.
- `git diff --check`: passed.

Logs: `uat/evidence/T-08b-wok-shake/round3b-{tests,tsc,eslint}.log`.
The old shake cases duplicate K-06b coverage and were dropped; the distinct tilt
geometry case was ported for both orientations using the status-height input.
No DOM/browser tests, installs, network or commits. Batch visual review remains
with the integrator as requested above.
