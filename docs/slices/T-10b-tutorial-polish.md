# T-10b — Tutorial polish

TR-055; T-10 review follow-up, D-311. Branch: `issue/T-10b-tutorial-polish`.

The target ring has an 8 px gold core and a 3 px inset ink edge. Its rounded
corners use `--ka-radius-corner`; every target has an 8 px stroke outset hugging
the projected tiles, with 13 px extra below the grouped Chop label band. One rounded rectangle encloses all three Chop boards.
Adjacent tutorial labels reserve a 13 px inset. Rows reserve the same border
and padding; the leader hint is 34 px and the duration label remains 21 px.

## Close-out

Round 1 introduced the ring tokens, rail alignment and hint sizing, and extracted
the unchanged card palette into `packages/ui/src/card-tokens.ts`. Round 2 refined
ring hugging, added the 13 px tutorial label inset and the ring DOM test, and
capped the arrival pulse at 5 px per side. The cards were re-rendered in c074a8b2.
Review 1 decoded all 58 card PNGs against main: pixel data is identical; only
text metadata differs. This round did not render or independently compare cards.

Round 3 addresses review 1 and the T-10 UAT failures:

- The completed-round UAT installs the host clock before play, pauses it at the
  long step and advances in 5-second chunks through `h.until`. Each chunk pumps
  WebRTC through the harness's real-time yield. The clock resumes in `finally`
  before Play again, Ready and screenshots, so no screenshot uses frame settling
  while paused. Outcome assertions are unchanged. Expected duration is about
  10–30 seconds on an unloaded machine, with a 55-second step deadline; timing
  remains unmeasured until integration UAT.
- Movement proceeds one cook at a time. Each cook returns via the upper aisle
  before parking left-to-right in the bottom row, avoiding idle and parked cooks.
  Every waypoint retains `walk`'s arrival assertion with cook and coordinates.
- The rail DOM test now builds `createTutorial`, drives `update()` for both
  leader variants at both TV sizes and measures the actual row text with a Range.
- `labelOrigin` is shared by screen, station panels and the ring DOM test. The
  test checks every label against the ring stroke at rest and at the exact
  full-motion pulse peak, seeking through the production easing. The pulse cap
  is now 4 px per side to retain clearance beyond the former 5 px limit.
- The tutorial level carries `labelInset: 13`; shared text code no longer checks
  a magic level ID. Ring colours are independent literals in `TARGET_RING`,
  still #E0A63A and #2B2118. The token generator was run; both generated files
  remain byte-identical because the values did not change.

Round 3 checks ran sequentially, each with `VITEST_MAX_WORKERS=2` and a hard
15-minute process-group deadline:

- Scoped Vitest, excluding every `*.dom.test.ts` and browser test: 45 files,
  508 tests passed (271.6 seconds).
- `pnpm exec tsc -b tsconfig.build.json`: passed (7.3 seconds) after fixing the
  rail fixture's Vite resolution and build-output typing. The test reuses the
  web app's existing Vite installation; no dependency was added.
- ESLint on all changed TypeScript/JavaScript files: passed (3.7 seconds).
- Design lint: passed, 592 files scanned (0.2 seconds).
- `node --check uat/slices/T-10-tutorial.mjs`: passed.

DOM tests and UAT are deliberately unrun for the integrator, as requested.
No installs, network, Blender or commits.

Round 3b (TR-055 / D-311): fixes the real Chop-label overlap and normalises
Vite's array build result in the rail DOM test. The ring DOM test remains strict
for every label, including the targeted stations; no exemption was added.

At 1920×1080, row 1 projects to y=332.16…436.08 (120×0.866=103.92 px).
The original 8 px outset and 8 px border put the bottom stroke at
436.08…444.08. Chop baselines are y=432.16 (local 100), so descenders have
only 3.92 px before the stroke. The grouped outline now extends down 13 px:
its bottom stroke is 449.08…457.08, leaving 16.92 px below the baseline.
A unit regression checks even a conservative 13 px descender band fits inside.
Horizontal origins remain inset 13 px, with a 94 px fitting region per Chop.

All four steps use the same arithmetic: Move has no label and is two rows below
the labels; Pick up encloses the Cucumber baseline at local 34; Act encloses the
three Chop baselines at local 100 with the new bottom allowance; Serve encloses
the counter baseline at local 34 with a 21 px left inset. Cucumber/Serve glyphs
sit above their bottom stroke. Across neighbouring tiles, a 13 px label inset
minus the 8 px outline outset leaves 5 px at rest (Serve's 21 px inset leaves
13 px). The pulse grows at most 4 px per horizontal side, retaining at least
1 px clearance; vertical growth moves the bottom stroke away from the Chop
labels. At 1280×720 everything scales by 2/3: tile height 69.28, outset/stroke
5.333, extra bottom allowance 8.667, old baseline clearance 2.613, new 11.28,
and neighbour clearance 3.333 at rest / at least 0.667 at peak.

Round 3b checks ran one at a time with `VITEST_MAX_WORKERS=2` and a
15-minute process-group deadline per command:

- `pnpm exec vitest run games/tabao-rush --exclude '**/*.dom.test.ts'`:
  passed, 41 files / 440 tests, 263.11 seconds.
- `pnpm exec tsc -b tsconfig.build.json`: passed, including a repeat after the
  lint correction below.
- ESLint on the three changed TypeScript files: passed after changing the build
  output type alias to an interface as required by the existing lint rule.

DOM tests were not run; no installs, network or commits.

## Requests

Integrator: run `games/tabao-rush/host/tutorial.dom.test.ts`,
`apps/web/src/tabao-tutorial-ring.dom.test.ts`,
`apps/web/src/tabao-tutorial.dom.test.ts` and
`games/tabao-rush/host/text.dom.test.ts`. Run T-10 UAT with three phones on ports
6260/6261/6262. Confirm the completed-round step stays below 60 seconds, both
rooms finish, and inspect all stills and strips, including labels at pulse peak.
The existing `uat/evidence/T-10-tutorial/t10b-round2/` belongs to the earlier run
and does not prove this round. Update shared trackers through integration.

## Retrospective review (2026-11-25)

Opus retrospective review on main 4f223ad4 (TR-055; D-475): clean, no must-fix or should-fix. The ring token, label inset, row alignment, 34 px hint and card tokens match this note; the ring and label sweeps cover the hyphenated names (D-491).

Review: clean
