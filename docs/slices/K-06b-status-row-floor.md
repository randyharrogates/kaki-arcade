# K-06b — Motion status row floors

CTRL-007, CTRL-002; D-306, D-328, D-340, D-341.

Placement now accepts the persistent motion status height and returns its box, part and
private-panel boxes in area coordinates, and the complete required canvas. It first reserves
the full-width row. If that cannot fit, it reserves the row over the stick column only,
shortening that stick without crossing its floor. Other columns retain the full height.
Round 1b also uses the stick-column row when the controls themselves cannot fit: it keeps
the no-motion required canvas and reports `fits:false`, so D-328 applies exactly the same
scale. The full-row fallback remains when the stick cannot spare 21 px above its floor
(or no clear stick column is available).
Motion inputs do not count as physical controls when selecting the stick/four-face diamond.

The renderer uses these boxes directly and scales from the returned required canvas.
Conformance passes the same visible-motion height, including for motion layouts without a
private view. Row copy, tokens, sensor behaviour, enable step and focus selector are unchanged.
No layout payload contract changes.

## Box comparison

Boxes are `(left, top, width, height)` in play-area coordinates before D-328 scaling,
rounded to two decimals. Before is the D-340 reservation applied to the D-306 diamond.
Faces are circles; enclosing rectangles intersect at the diamond corners without touch-target
overlap. The 874×290 area cannot fit even the face diamond without a row.

| Area | Part | Before | Round 1 | Round 1b |
| --- | --- | --- | --- | --- |
| 844×301 | Row | (5, 0, 834, 21) | (8, 8, 536, 21) | (8, 8, 536, 21) |
| | Stick | (5, 26, 545, 270) | (8, 29, 536, 264) | (8, 29, 536, 264) |
| | Top face | (641.97, 26, 110, 110) | (638.97, 8, 110, 110) | (638.97, 8, 110, 110) |
| | Left face | (555, 112.97, 110, 110) | (552, 94.97, 110, 110) | (552, 94.97, 110, 110) |
| | Right face | (728.95, 112.97, 110, 110) | (725.95, 94.97, 110, 110) | (725.95, 94.97, 110, 110) |
| | Bottom face | (641.97, 199.95, 110, 110) | (638.97, 181.95, 110, 110) | (638.97, 181.95, 110, 110) |
| | Fit / scale / drawn face | false / 0.95571 / 105.13 px | true / 1 / 110 px | true / 1 / 110 px |
| 874×290 | Row | (5, 0, 864, 21) | unchanged | (5, 5, 575, 21) |
| | Stick | (5, 26, 575, 259) | unchanged | (5, 26, 575, 259) |
| | Top face | (671.97, 26, 110, 110) | unchanged | (671.97, 5, 110, 110) |
| | Left face | (585, 112.97, 110, 110) | unchanged | (585, 91.97, 110, 110) |
| | Right face | (758.95, 112.97, 110, 110) | unchanged | (758.95, 91.97, 110, 110) |
| | Bottom face | (671.97, 199.95, 110, 110) | unchanged | (671.97, 178.95, 110, 110) |
| | Fit / scale / drawn face | false / 0.92079 / 101.29 px | unchanged (D-328 fallback) | false / 0.98657 / 108.52 px |

## Round 1 checks (historical)

All checks ran one at a time with a 900-second limit, `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` (Vitest also explicitly used `--maxWorkers=2`).

- Vitest on platform, controller-kit and games, excluding `**/*.dom.test.ts`: **164 files
  passed; 2,427 tests passed, one existing skip**. Final run: 365.62 seconds.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all six changed TypeScript files, zero warnings: passed.
- Design lint: passed, 658 files scanned.
- `git diff --check`: passed.

The first full run found two incorrect hand-calculated baseline expectations; corrected
against the reported boxes and verified by the clean final full run. TypeScript's panel/metrics
relationship and test-only lint errors were also corrected before the final checks.
Logs: [round 1 tests](../../uat/evidence/K-06b-status-row-floor/k06b-tests.log), [typecheck](../../uat/evidence/K-06b-status-row-floor/k06b-tsc.log), [ESLint](../../uat/evidence/K-06b-status-row-floor/k06b-eslint.log), [design lint](../../uat/evidence/K-06b-status-row-floor/k06b-design.log).

## Close-out and Requests

No installs, network, commits, browser or DOM tests. Review and visual acceptance remain
with the integrator. No tracker, contract or asset changes.

Batch UAT: on an iPhone sideways controller with the shake part at about 301 px play height,
show the row over the stick column only and full-size faces. Also inspect the unchanged
full-width row at 844×322 and portrait 390×776, and the D-328 fallback at 874×290 and 844×290: row over only the stick column,
with the same face scale as the no-motion layout.

## Round 1b checks

Ran serially with a 900-second limit per check, `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; Vitest explicitly used `--maxWorkers=2`
and excluded `**/*.dom.test.ts`.

- Platform, controller-kit and games non-DOM suite: **164 files passed; 2,430 tests passed,
  one existing skip**, 325.26 seconds. All round-1 tests and three new cases passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the two changed TypeScript files: passed, zero warnings.
- Design lint: passed, 658 files scanned.
- `git diff --check`: passed.

New regressions cover matching the no-motion kit scale to 0.001 at both 874×290 and
844×290, unchanged required size and face boxes, the shortened stick above its floor,
and a row confined to the stick column without overlap. A separate test preserves the
full-row fallback when the stick cannot spare the row height.
Logs: [round 1b tests](../../uat/evidence/K-06b-status-row-floor/k06b-r1b-tests.log), [typecheck](../../uat/evidence/K-06b-status-row-floor/k06b-r1b-tsc.log), [ESLint](../../uat/evidence/K-06b-status-row-floor/k06b-r1b-eslint.log), [design lint](../../uat/evidence/K-06b-status-row-floor/k06b-r1b-design.log).
No commits, installs, network, DOM or browser tests. Visual acceptance remains with the
integrator through batch UAT; no additional requests.


## Round 2 — review 1

Conformance keeps the D-306 `placeController` route for motion layouts without a private
view, per the integrator ruling; the integrator records that route in ARCHITECTURE at merge.
The failure now names the 21 px motion status row (D-341), while private-view layouts keep
the existing D-132 wording. Tests drive `runConformance` for the passing stick/four-face/shake
layout and a grid/button layout that passes without shake and fails only with its row.
Mocked-hooks kit tests assert status and every part box directly, with scales 1, 0.98657
(±0.001), and 1 at 844×301, 874×290, and 844×322. Placement tests assert full status boxes,
the shortened stick, and D-340 required canvas and fit results.

Batch UAT request: in the stick-column case the row touches the stick with no gap
(at 844×301 the row ends at y=29 and the stick starts at y=29). Inspect that edge visually.

Known limit from review: the general packer with stick + options + tilt near 560×194–198
still shrinks options below their floor through D-328's full-width-row fallback when the
stick cannot spare the row height. No shipped game uses this layout. This round records
the limit without changing the fallback.

T-08b rebase request: its tests must pass `statusHeight` to placement instead of subtracting
21 from the area and shifting every part down. Reconcile the shared motion-control filter.

Checks ran one at a time, each with a 600-second timeout, `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` (Vitest also used `--maxWorkers=2`):

- [Targeted Vitest](../../uat/evidence/K-06b-status-row-floor/round2-tests.log): 4 files, 85 tests passed.
- [Build typecheck](../../uat/evidence/K-06b-status-row-floor/round2-tsc.log): passed.
- [ESLint on changed TypeScript](../../uat/evidence/K-06b-status-row-floor/round2-eslint.log): passed, zero warnings.

Initial failed check logs are retained alongside the final logs: corrected a duplicate test
import, supplied a valid physical shake alternative in the overflow fixture, and corrected
two test-only VNode casts. Historical check logs were copied from temporary storage into
the evidence directory. No DOM or browser tests, installs, network or commits. Visual
acceptance remains with the integrator; Close-out and Requests above still apply.
