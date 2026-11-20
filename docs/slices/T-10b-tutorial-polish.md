# T-10b — Tutorial polish

TR-055; T-10 review follow-up, D-311. Branch: `issue/T-10b-tutorial-polish`.

The target ring has an 8 px gold core and a 3 px inset ink edge. Its rounded
corners use `--ka-radius-corner`; every target has a uniform 8 px outset hugging
the projected tiles. One rounded rectangle encloses all three Chop boards.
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

## Requests

Integrator: run `games/tabao-rush/host/tutorial.dom.test.ts`,
`apps/web/src/tabao-tutorial-ring.dom.test.ts`,
`apps/web/src/tabao-tutorial.dom.test.ts` and
`games/tabao-rush/host/text.dom.test.ts`. Run T-10 UAT with three phones on ports
6260/6261/6262. Confirm the completed-round step stays below 60 seconds, both
rooms finish, and inspect all stills and strips, including labels at pulse peak.
The existing `uat/evidence/T-10-tutorial/t10b-round2/` belongs to the earlier run
and does not prove this round. Update shared trackers through integration.
