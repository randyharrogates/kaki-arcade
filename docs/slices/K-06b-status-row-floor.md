# K-06b — Motion status row floors

CTRL-007, CTRL-002; D-306, D-328, D-340, D-341.

Placement now accepts the persistent motion status height and returns its box, part and
private-panel boxes in area coordinates, and the complete required canvas. It first reserves
the full-width row. If that cannot fit, it reserves the row over the stick column only,
shortening that stick without crossing its floor. Other columns retain the full height.
An impossible layout retains the existing full-row fallback and reports `fits:false`.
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

| Area | Part | Before | After |
| --- | --- | --- | --- |
| 844×301 | Row | (5, 0, 834, 21) | (8, 8, 536, 21) |
| | Stick | (5, 26, 545, 270) | (8, 29, 536, 264) |
| | Top face | (641.97, 26, 110, 110) | (638.97, 8, 110, 110) |
| | Left face | (555, 112.97, 110, 110) | (552, 94.97, 110, 110) |
| | Right face | (728.95, 112.97, 110, 110) | (725.95, 94.97, 110, 110) |
| | Bottom face | (641.97, 199.95, 110, 110) | (638.97, 181.95, 110, 110) |
| | Fit / scale / drawn face | false / 0.95571 / 105.13 px | true / 1 / 110 px |
| 874×290 | Row | (5, 0, 864, 21) | unchanged |
| | Stick | (5, 26, 575, 259) | unchanged |
| | Top face | (671.97, 26, 110, 110) | unchanged |
| | Left face | (585, 112.97, 110, 110) | unchanged |
| | Right face | (758.95, 112.97, 110, 110) | unchanged |
| | Bottom face | (671.97, 199.95, 110, 110) | unchanged |
| | Fit / scale / drawn face | false / 0.92079 / 101.29 px | unchanged (D-328 fallback) |

## Checks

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
Logs: `/private/tmp/k06b-{tests,tsc,eslint,design}.log`.

## Close-out and Requests

No installs, network, commits, browser or DOM tests. Review and visual acceptance remain
with the integrator. No tracker, contract or asset changes.

Batch UAT: on an iPhone sideways controller with the shake part at about 301 px play height,
show the row over the stick column only and full-size faces. Also inspect the unchanged
full-width row at 844×322 and portrait 390×776, and the D-328 fallback at 874×290.
