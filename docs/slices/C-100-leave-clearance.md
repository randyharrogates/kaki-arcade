# C-100 — Leave clearance

Round 2 supersedes the historical round-1 blocked close-out below.

## Round 1 (historical)

Scope: CTRL-001, CTRL-002, CTRL-005, NFR-DES, NFR-TEST; D-407 / D-413.

## Finding and arithmetic

The reported leader selection fault is reproduced by the pure placement engine.
The visible action starts at 8 px and is 34 px high. Its border-relative
pseudo-element starts at `8 + EDGE_WIDTH - 8 = 3` and ends at `3 + 68 = 71`.
`headerAction()` currently reports top 0 / bottom 68 and therefore understates
that target. The header is `34 + 2 × 8 = 50` px. The current play inset is 21 px.

At 568×320 the current selection Choose border box starts at 79 px, leaving
8 px below the target; at 667×375 it starts at 88.818 px, leaving 17.818 px.
These pure geometry values agree with the approximate still-derived diagnosis
in X-14 round 89. No browser measurements or screenshot review were performed
in this round.

A 34 px play inset would give the compact selection layout
`50 + 34 + 8 - 71 = 21` px clearance. A separate wake band must reserve the same
minimum; changing only the normal inset leaves the wake case exposed. The
alternative full-overhang inset in the brief is
`(68 - 34 - 5) + 21 = 50` px. Both use existing UI tokens / derived geometry.

## Blocker: the requested no-shrink sweep cannot be achieved by an inset change

Ali Bomb's actual pick layout (`games/peek-poker/src/rules/views.ts`) is a 4×4
grid plus Lock in. The platform packer reserves 89×68 cells. Even at its
smallest 5 px gaps, the grid alone needs `4 × 68 + 3 × 5 = 287` px vertically.
At 568×320, the **existing** play area is `320 - 50 - 21 = 249` px high.
It already cannot contain that grid at its declared floors. The current
renderer uses D-328 uniform scaling for this non-fitting case; this conflicts
with this brief's explicit no-shrink condition. A larger inset worsens it.

Measured with `placeController()` / `layoutFit()` (normal wake state, no safe
insets; the probe also covers both requested portrait sizes):

| Viewport | Inset | Selection fits | Ali Bomb fits | Ali Bomb scale |
| --- | ---: | --- | --- | ---: |
| 568×320 | 21 | yes | no | 0.8441 |
| 568×320 | 34 | yes | no | 0.8000 |
| 568×320 | 50 | no | no | 0.7458 |
| 667×375 | 21 | yes | yes | 1 |
| 667×375 | 34 | yes | no | 0.9732 |
| 667×375 | 50 | yes | no | 0.9322 |
| 844×390 | 21 | yes | yes | 1 |
| 844×390 | 34 | yes | yes | 1 |
| 844×390 | 50 | yes | no | 0.9732 |
| 932×430 | 50 | yes | yes | 1 |

A trial shared 50 px inset / wake reservation caused five existing
`header-fit.test.ts` cases to fail; a 34 px reservation caused three, including
Ali Bomb at 667×375 and the 568×320 selection case with synthetic 8 px safe
insets. Those experimental production edits were removed. Do not integrate
an inset-only patch that silently invokes scaling below the decided floors.

A horizontal exclusion / repacking solution needs to preserve the grid's
height outside the action columns, rather than reserve a full-width strip.
The current phone route measures a rectangular play area below the full-width
header; the packer is implemented in `packages/platform/src/game/phone-placement.ts`
and `private-placement.ts`, and exported through controller-kit. Solving the
568×320 grid floor also requires addressing its pre-existing height deficit,
not merely moving Choose. This round has not established a complete compliant
packing solution. It does **not** claim the six-size, all-remote sweep passes.

## Validation and evidence

Evidence directory: `uat/evidence/C-100-leave-clearance/`.
`geometry.json` records normal-inset placements at all six requested sizes for
selection and the actual Ali Bomb control shape, comparing insets 21/34/50.
`geometry-probe.test.ts.txt` preserves the diagnostic probe source; it was run
as a temporary controller-kit unit test and removed from the active suite.
Its assertions confirm the current short-selection clearance fault and the
existing short Ali Bomb scaling requirement. It is diagnostic evidence, not
a passing regression test for a fix.

Passed: focused probe (one test), ESLint on that probe, `pnpm exec tsc -b`,
`pnpm exec tsc -b tsconfig.build.json`, and design lint. Logs are saved alongside
the JSON. All pnpm checks used `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`;
Vitest used `VITEST_MAX_WORKERS=2`. The probe was rerun once because console
output was not retained; the second version writes the JSON directly.
No DOM tests, UAT, perf, full verify, dependency changes or git commands were run,
as directed by the round brief. There is no commit.

## Close-out

**Blocked / incomplete.** No production or active test changes remain. This
round adds the slice note and diagnostic evidence only. The header target
model correction, production clearance fix, permanent regression tests and
complete remote matrix remain outstanding. Shared trackers and protected
documents are untouched.

## Requests

Integrator: resolve the Ali Bomb short-landscape floor deficit and allocate
any required platform-packing / phone-area changes together with C-100. Keep
89×68 header targets and the decided play floors; do not accept the renderer's
scale fallback as proof of this brief's no-shrink requirement.

After a complete fix, the existing browser files relevant to integration are:

- `apps/web/src/phone-leader-header-fit.dom.test.ts` — leader/watcher header actions,
  names, cook/selection/results/gameplay and narrow portrait.
- `apps/web/src/phone-page-height.dom.test.ts` — phone page / play height and rotation.
- `apps/web/src/phone-controller-resize.dom.test.ts` — controller fit and ring clearance.
- `apps/web/src/phone-coverage.dom.test.ts` — Ali Bomb controller targets and surface fit.

These existing files do not constitute a complete six-size 21 px pseudo-target
clearance sweep; the integrator should extend the relevant fixture to include
568×320 and 932×430 and measure the border-relative pseudo target, with wake
available/unavailable and normal/wide leader names. No browser test was run here.

## Round 2 — D-441 implementation

Scope remains CTRL-001, CTRL-002, CTRL-005, NFR-DES and NFR-TEST.
D-441 resolves the strip-versus-zone decision. The play inset and wake
reservation retain their existing values.

### Arithmetic and placement

`headerAction()` now derives the target top from
`space[8] + EDGE_WIDTH - space[8]`: 3 px with current tokens. Its height
is `space[55] + space[13]` = 68 px, so its bottom is 71 px. The action's
visible rectangle stays at y=8, height 34, width at least 89. The horizontal
model conservatively includes the visible border box as well as the pseudo
rectangle; the renderer measures the union of both.

`headerZones()` expands each target by `space[21]` on every side and converts
it into play-local coordinates. An 89×68 target therefore reserves 131×110,
with its bottom at y=92. The ordinary play origin is 50+21=71, so only the
columns intersecting that zone need to clear local y=21. With the current
22 px wake reservation, the play origin is 72 and the local threshold is 20.
Safe top padding offsets both target and play origin equally. This replaces
neither case with a full-width band.

The renderer measures `::after` from the button's border-relative origin
(`clientLeft` / `clientTop` plus the pseudo offsets), then observes the header
and play box for size changes and the header for action/name changes. The
unscaled play parent supplies the origin, so D-328's transform is not counted
twice. A unit test exercises this measurement with a bordered target and a
safe-area offset.

The platform packer tries translations beside or below the zones. It can
shorten a stick only to its existing decided minimum, and exhausts surplus
face diameter down to the existing viewport floor before considering a layout
unplaceable. Face buttons retain equal diameters and their ring separation;
new overlaps and loss of the existing inter-control gap are refused. Private
panels and motion-status boxes remain reserved. A timer can use the unaffected
width beside a zone rather than spend another full-width row.

Zone packing leaves the zone-free required canvas unchanged. Where D-328
already applies, zones are converted through that existing scale and centring
transform, and the packer uses the available physical canvas. It never
requests an extra shrink to accommodate a zone. At 568×320 without wake or
safe insets the Ali Bomb scale remains 249/295 = 0.8440677966. Wake and safe
inset cases are compared with their own unchanged baseline, not with the
larger area from a different state.

### Regression coverage

`header-fit.test.ts` sweeps 568×320, 667×375, 844×390, 932×430, 390×844 and
360×780; leader/watcher; normal/wide measurement cases; wake on/off; and both
zero and 8 px safe insets. Fixtures cover the selection/console D-pad remote,
cook-picker stick remote, Wok Kaki diamond (including the 144 px tutorial
header action), Ali Bomb's 4×4 grid plus Lock in, and Rabakz answers with its
timer and private score panel. Every placed border box is checked against
each expanded target. The tests compare scales against zone-free placement
and separately require scale 1 for the known fitting landscape fixtures.
The platform regression also checks the stick floor and unchanged required
canvas after zone packing.

One existing limitation merits explicit recording: round-1 `geometry.json`
already reports Ali Bomb scales 0.7276119403 at 390×844 and 0.6716417910 at
360×780 for its side-by-side grid/action layout. Those pre-existing portrait
fallbacks are preserved, just as the per-state short-landscape fallback is;
this round introduces no new scale fallback.

`phone-leader-header-fit.dom.test.ts` now includes 568×320 and 932×430 and
checks 21 px around each measured border-relative pseudo target against every
rendered play-part border box (with 0.01 px floating-point measurement tolerance).
It retains the existing leader/watcher, team and normal/long-name fixtures.

### Validation

Passed: 118 targeted unit tests in five files, both `pnpm exec tsc -b` and
`pnpm exec tsc -b tsconfig.build.json`, ESLint on all eight changed TypeScript
files, and design lint. Evidence logs are `round2-*.log` under
`uat/evidence/C-100-leave-clearance/`. Every pnpm command used
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; Vitest used `VITEST_MAX_WORKERS=2`.
No DOM test, UAT, perf, full verify or git command was run. No dependencies,
protected documents, shared trackers or lockfile were changed.

### Close-out

Implementation and targeted checks complete; browser integration and visual
review remain with the integrator. The round-1 decision blocker is resolved.

### Requests

Integrator: run these DOM files once for the combined round-2 change, then
review the actual short-landscape controller arrangement and header targets:

- `apps/web/src/phone-leader-header-fit.dom.test.ts` — extended sizes and clearance.
- `apps/web/src/phone-controller-resize.dom.test.ts` — resize, floors and ring clearance.
- `apps/web/src/phone-page-height.dom.test.ts` — wake/play height and rotation.
- `apps/web/src/phone-coverage.dom.test.ts` — Ali Bomb and other game controls.

Keep the existing portrait Ali Bomb fallback distinct from a newly introduced
shrink when assessing D-441. No additional design decision is requested here.
