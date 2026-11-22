# C-78 — Shared podium column gap

Requirements: RZ-012, RZ-032; DESIGN §1.

Give every multi-column team step the existing `--rz-column-gap` (21 px,
from `space[21]`). This is the same token used by `.rz-podium` between
steps. Titles, team totals and member rows are children of the same team
column, so their centres remain aligned. Two-column spacing stays 21 px;
three- and four-column steps gain it. Single-column steps retain zero gap.
No type size, row spacing, simulation rule or single-team layout changes.

## Acceptance and width reasoning

The 1920 × 1080 artboard has 55 px safe margins and 1810 px inner width.
At 1280 × 720 it scales uniformly by 2/3; this does not change the fit budget.
All figures below are CSS-derived, not new browser measurements.

| Layout | Column width at 1920 | Column width at 1280 |
| --- | ---: | ---: |
| Two teams sharing the full step | 894.50 px | 596.33 px |
| Three teams sharing the full step | 589.33 px | 392.89 px |
| Four teams sharing the full step | 436.75 px | 291.17 px |
| Three teams sharing one of two equal steps (reported partial tie) | 284.17 px | 189.44 px |

Formula: `(step width - (columns - 1) × 21) / columns`. Two outer steps
have width `(1810 - 21) / 2 = 894.5` each. The gap is 21 artboard px,
14 viewport px at 1280; the test normalises to artboard pixels, matching
the unchanged TV scaling model.

Each member row reserves 55 px for the badge and two 13 px gaps; its
max-content score retains its full width and its minmax(0, 1fr) name cell
absorbs the remaining width. At 34 px, four monospaced digits nominally
occupy 81.6 px, leaving 121.57 px for a name in the narrowest case
(81.04 px on the 1280 viewport). Even conservatively reserving a whole
34 px per digit leaves 67.17 px for the name. Three digits need less.
Twelve wide characters cannot all display in that narrow column: the
existing single-line ellipsis deliberately bounds them, with the full name
retained in the title attribute. No claim of untruncated 12-character names
is made. Totals are neither truncated nor allowed into adjacent columns.
Eight players affect row count, not these horizontal budgets.

## Regression and evidence

Extended `apps/web/src/rabakz-podium.dom.test.ts`, in
`RZ-012 RZ-016 RZ-032 podium members fit at 2/4/8 players in both modes and viewport sizes`.
The C-78 section covers eight players, 12 W characters per name, three- and
four-digit totals, 2/3/4-team full ties and three teams sharing first beside
a fourth team, at 1280 and 1920. It checks the existing overflow detector,
bounded names with ellipsis, untruncated scores, and at least 21 artboard px
between each score and the next column's badge on corresponding rows.

Inspected the supplied C-78-untied.jpg and C-78-tied.jpg: both show the
reported touching score/badge edges. No new browser evidence was produced;
the integrator owns DOM execution and visual verification. Evidence hand-off:
`uat/evidence/C-78-podium-column-gap/README.md`.

## Checks

- `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec tsc -b` — passed.
- `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec tsc -b tsconfig.build.json` — passed.
- ESLint on the changed DOM test, `--max-warnings 0` — passed.
- `pnpm run lint:design` with dependency verification disabled — passed.
- No Vitest invocation: the changed regression is a DOM test, explicitly reserved for the integrator.

## Close-out

Spacing correction and regression source are ready for independent review.
The issue brief's narrower validation and no-git rules take precedence over
the generic workflow: no git, commit, full verify, DOM tests, UAT, perf,
installation or network access was used. Shared trackers were not edited.

## Requests

Integrator: run `apps/web/src/rabakz-podium.dom.test.ts` with
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, inspect the
partial three-team and full four-team ties at both requested resolutions,
and save reviewed screenshots in the evidence directory. Confirm the existing
name ellipsis is acceptable; fully displaying every 12-character wide name
would require a separate layout change beyond this spacing-only brief.
