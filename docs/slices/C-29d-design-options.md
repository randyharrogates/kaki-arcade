# C-29d — round 1 design options (PLAT-034, PLAT-035)

Development only; no option selected and nothing approved for shipping. The host dynamically
imports the options module/CSS only under `import.meta.env.DEV`. Runtime API:
`window.__kakiDesign.set({ waiting: 'c', code: 'z' })`. Neither option defaults on.

Waiting: a retains the current panel with a plain dim veil; b gives the waiting state the
whole screen, a centred code and a horizontal controls row; c uses the primary 1.618 : 1
column for the code/address, the secondary column for controls, with phi-scale spacing.
All reserve the same panel box for waiting/countdown, label “Back in N”, and leave the
existing notice band below. One panel treatment; the veil is plain opacity. b uses only
the console background treatment and removes the outer panel treatment.

Code: x is a top-right code/address chip; y is code alone at the centre of the header
line, using game theme ink; z is bottom-right, 377 × 233 board px, with 55 : (55/1.618)
type. Safe margins scale from 55 px at 1920 to 36⅔ px at 1280. Both sizes use the same
artboard geometry, so intersections scale identically.

Layout inspection: Tabao's time/score/stars occupy the bottom-right band, so z cannot fit
there. Tabao has no existing header/footer text band; Peek Poker uses a side column rather
than a header/footer band. Their y previews are explicitly unsuitable and their captures
are marked `-overlap`; they must not be selected as compliant variants. x can intersect
Rabakz's right header text. Rabakz z can intersect the player-status area depending on
occupied seats; Peek Poker corner clearance depends on its phase/side-column height.
The capture script measures current DOM HUD rectangles for these, and marks intersecting
captures `-overlap`. Tabao's raster HUD uses its game-owned bottom-right band as a
conservative obstruction; no gameplay or HUD is moved. Captures and visual review are
required before concluding a placement fits. There is no claim of a universally fitting
variant or of a passed visual gate.

Cost: all options add text/CSS only, no imagery, network requests, filters or frame loop.
The a/c veils add one full-screen opacity layer; b replaces it with one existing surface
treatment. No performance run authorised; performance budgets remain unmeasured.

## Close-out

Implementation and maths tests supplied. UAT, DOM execution and rendered visual review are
left to Claude/Randy per the brief. Run `apps/web/src/design-options.dom.test.ts` (code
safe bounds/overflow at both sizes). Existing pause/rejoin DOM suites remain relevant:
`pause-panel.dom.test.ts`, `rejoin-panel.dom.test.ts`.

Capture: `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false KAKI_PORT_WEB=5105 KAKI_PORT_SIGNAL=5106 KAKI_PORT_UAT=5107 pnpm uat -- C-29d-design-options --phones 3`.
The countdown uses Playwright's host clock to hold a real countdown while switching variants;
it does not inject waiting or game state. Screenshots use the requested part/variant/state/width
names (the harness adds its normal prefix/extension).

## Requests

Randy to review the rendered options; Claude to run captures/DOM tests and record the choice.
The y band option cannot be made compliant across all three games within existing layouts;
a generic reserved game header/footer would require a further approved layout decision.

## Checks

Run sequentially with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and a 600-second limit:
- Requested non-DOM unit command, `VITEST_MAX_WORKERS=2`: passed, 219 files;
  3,563 passed, one skipped (384 seconds).
- `pnpm exec tsc -b`: passed, including after the lint corrections; no new emissions outside dist.
- `pnpm exec eslint apps/web uat/slices --max-warnings 0`: passed after correcting API-call typing.
- `pnpm run lint:design`: passed, 567 files.

No installs, verify, UAT, DOM tests, commits or game-code changes. Measurement results will be
written to `design-measurements.json` in the capture evidence directory when UAT is run.
