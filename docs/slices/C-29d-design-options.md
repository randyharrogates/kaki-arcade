> Superseded by D-315 and [C-29d-design.md](C-29d-design.md). Historical options only; the selector described below has been removed.

# C-29d — round 2 design options (PLAT-034, PLAT-035)

Development only; no option selected for shipping. Runtime:
`window.__kakiDesign.set({ waiting: 'c', code: 'w' })`.

Opened all 30 round 1 stills as a contact sheet and inspected the full-size x Tabao still.
The existing evidence remains untouched. Round 2 addresses the integrator's findings:

- x and w share a 466 × 144 board-px code/address chip; the code is the TV body token
  multiplied by the phi token (34 × 1.618), also used by y. The address never wraps.
  Addresses start at 34 and step down to 21 if their measured width exceeds the inner box.
- z retains phi proportions at 610 × 377 board px, with the same 1.618 code/address type
  ratio at the larger address size. Long addresses step down one token when needed.
- w is the recommended candidate. It tests top-right, bottom-right, bottom-left, top-left
  against measured content/HUD, choosing the first free corner. Measurement runs after a
  game screen/phase/round or viewport change, and when the developer changes variants;
  simulation publications within the same screen do not reposition it. Moves crossfade
  with the base duration/easing tokens; reduced motion changes immediately.
- The capture and placement call the same DOM measurement module. Tabao exposes only an
  optional read-only DOM measurement event for raster bounds (sprites/HUD, floor and the
  diagnostic line), with no work added to the frame loop. No gameplay changes.
- Waiting a uses equal columns. Waiting c visibly gives the code the 1.618 share, keeps
  its two code groups together at 144, and separates the narrower controls with an edge.
  Both keep their waiting/countdown box, veil and notice clearance.

The capture waits for Tabao's picker to be explicitly hidden, drives the real phone stick
and records a kitchen movement strip with w. Each code option is captured during kitchen
play, Peek Poker memorise and pick, and Rabakz question and reveal, at both TV sizes.
A frozen host clock holds each short phase while presentation timers advance for options.
`-overlap` file labels remain, and `design-measurements.json` records every capture's
obstacles, chip, selected corner and intersections. Measurements are saved incrementally;
a w overlap saves its evidence then fails the capture rather than claiming a free corner.

Known round 1 collisions remain relevant: x on Rabakz, y on Peek Poker, z on Tabao's picker.
y has no suitable existing band in Tabao or Peek Poker and remains labelled unsuitable.
Round 2 placements and kitchen/reveal collisions await the integrator's captures; no new
rendered pass or universally clear placement is claimed.

Cost: text/CSS only; no assets, dependencies or network requests. Placement reads layout
only at screen/size/variant changes. Moves briefly overlap two chips. No performance run
was authorised, so budget compliance remains unmeasured.

## Close-out

Unit checks cover safe bounds at both sizes, intersections, all four corners in priority
order and the explicit no-fit result. The DOM suite adds token type-floor, no-wrap/overflow
checks, plus a fixed-within-screen check followed by a phase-change relocation check.

Checks run individually with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, two Vitest workers
and a ten-minute limit. Round 2 results:
- Non-DOM unit command: passed, 219 files; 3,564 passed, one skipped (435 seconds).
- `pnpm exec tsc -b`: passed after annotating the mixed capture-measurement array;
  checked for emitted code outside dist; none found.
- `pnpm exec eslint apps/web uat/slices --max-warnings 0`: passed after typing the
  measurement API call.
- `pnpm run lint:design`: passed, 568 files, after replacing the DOM fixture's literal
  position with the rendered chip bounds.

All completed below ten minutes. No checks ran concurrently.

## Requests

Integrator to run `apps/web/src/design-options.dom.test.ts`,
`apps/web/src/pause-panel.dom.test.ts` and `apps/web/src/rejoin-panel.dom.test.ts`.
Then capture and visually review every option, including w's measured free corner:

`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false KAKI_PORT_WEB=5105 KAKI_PORT_SIGNAL=5106 KAKI_PORT_UAT=5107 pnpm uat -- C-29d-design-options --phones 3`

No UAT, DOM tests, verify, installs or commits run, per the brief. Randy chooses the design;
Claude records the decision and integrates it.

## Round 3 — PLAT-034 close-out

Opened the five integrator-named options4 stills individually. Outgoing w snapshots now
have owned cancellation, removal on animation completion/rejection, and a base-duration
plus one 60 Hz frame timer fallback. A subsequent move cancels the previous fade; runtime
variant changes and unmount also remove its snapshot and cancel both animations.

w exhausts the full 466 × 144 chip's corners before testing a compact 301 × 89 code-only
chip in the same order. The compact code keeps its font size and joins the two groups
without a separator space. Both footprints use the same content/HUD measurement and
collision function; failure still produces `-overlap`. Measurement JSON includes compact.
z now uses x's content footprint (466 × 144), retaining the code/address type ratio.

From options4's recorded board bounds, at both viewport sizes: Tabao play uses compact
top-right; Peek Poker memorise/pick use full top-right; Rabakz question/reveal use full
bottom-right. None of these w placements overlaps those recorded bounds. Fresh UAT is
required to confirm real rendered results; fixed x/y/z keep their measured overlap labels.

The capture advances the paused clock until chip animations settle and asserts exactly
one chip before each code still. Existing Ready and absent data-reveal handling remain.
Unit coverage includes repeated fade cleanup, stalled timelines, completion, compact
fallback/no fit and z's footprint. DOM coverage adds repeated screen changes, compact
content overflow and switching to z without stale chips.

### Requests

Integrator: run `apps/web/src/design-options.dom.test.ts` and the three-phone capture
with ports 5105/5106/5107. Inspect the resulting stills and measurement JSON. No UAT or
DOM test was run here, per the round 1 brief; no commits or shared tracker changes.

### Round 3 checks

Run sequentially with dependency verification disabled and a ten-minute ceiling:
- Unit command from the brief: PASS, 220 files; 3,567 passed, 1 skipped (491.50 s).
- `pnpm exec tsc -b`: PASS; no emitted source files outside dist needed removal.
- `pnpm exec eslint apps/web uat/slices --max-warnings 0`: PASS after correcting two test-only style errors.
- `pnpm run lint:design`: PASS, 570 files scanned.
- `git diff --check`: PASS. DOM/UAT remain for the integrator.
