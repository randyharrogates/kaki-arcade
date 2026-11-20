# C-29d — production room code and waiting panel

PLAT-034, PLAT-035; D-298, D-301, D-315. Randy chose **w: first free corner** and **c: golden ratio**.

The TV now mounts the room-code chip in production during play. It measures settled screen content once per screen, viewport change or mounted renderer readiness, tries top-right, bottom-right, bottom-left, then top-left, and exhausts the full code/address footprint before trying the compact code-only footprint. Raster Tabao content reserves the complete floor and HUD; DOM measurements also include the new tutorial rail and ring. Corner changes crossfade with the shared ease-in-out token, with no animation under reduced motion; stalled animation timelines still remove the outgoing snapshot.

The waiting panel uses code : controls = 1.618 : 1, vertically centred content, token spacing and the chosen divider. The DEV selector, x/y/z, a/b and choice-capture tooling are removed. The existing game renderer and tutorial fixtures remain because they serve other slices.

Round-3 options6 bounds are preserved in `apps/web/src/room-code-bounds.fixture.ts`: ten screen/viewport cases across Tabao play, Peek Poker memorise/pick and Rabakz question/reveal at 1920×1080 and 1280×720. The production placement test requires a free footprint and no play-area/HUD intersections for every recorded case. These are recorded geometry checks, not new visual evidence for the merged tutorial or additional game phases.

## Close-out

All five merge conflicts resolved. Tabao rules are byte-for-byte main's version. The renderer retains the chip measurement event and main's tutorial/texture cleanup. The rejoin script retains main's leader Continue and reveal wait. No commit, browser, UAT or performance run was made by this agent.

Checks ran one at a time with `VITEST_MAX_WORKERS=2`, all under the 15-minute cap:

- Vitest: apps/web, packages/platform and all three merged/touched games; excluded `**/*.dom.test.ts`, `**/layout-fixtures*`, `**/team-polish*`. 194 files passed; 2,725 tests passed, 1 skipped (459.14 seconds).
- `pnpm exec tsc -b tsconfig.build.json`: passed, including a final incremental check after lint fixes.
- ESLint: 132 changed source files, zero errors/warnings after fixing redundant optional checks and normalising recorded floating-point bounds outward.
- `pnpm lint:design`: passed, 595 files scanned.
- Focused check after conservative bounds normalisation: 2 chip test files, 6 tests passed.

`git diff --check` passed. The conflicts were resolved and integrated; main is merged into the issue branch. No fresh browser or performance evidence was generated.

## Requests

Under D-318, the integrator runs production UAT and quiet-machine PERF-001 in the batch after merge. Include `apps/web/src/room-code.dom.test.ts`, `apps/web/src/rejoin-panel.dom.test.ts` and `apps/web/src/pause-panel.dom.test.ts` in browser validation. The production-chip and rejoin commands recorded below are batch inputs, not a separate pre-merge slice gate. Capture both TV sizes, game phases, corner changes, waiting and reduced motion; inspect every generated still/strip and complete REPORT.md before accepting visual fit. C1–C3 (interface deferral, veil decision and shared trackers) remain integrator work.


## Round 5

PLAT-034, PLAT-035; review 1 fixes for D-298, D-301 and D-315. Decisions supplied by the integrator under D-316; no new design choice was made here.

| Review item | Change and file:line |
|---|---|
| Blocking 1 | `apps/web/src/style.css:255`: veil uses existing `--ka-opacity-taken` (0.3), exposing the paused game's own treatment without another texture. |
| Blocking 2 | `uat/slices/C-29d-production-chip.mjs:7`: separate production-only runner; Wok Kaki tutorial/kitchen, Ali Bomb memorise/pick, Rabakz question/reveal/results, each at 1920×1080 and 1280×720. `:76` captures and asserts a tutorial-to-kitchen corner change; `:106` captures reduced motion. Three phone contexts are reused, seats are cleared for each new room, Ready is retried until acknowledged, and paused clocks are advanced. Script prepared only; production pixels remain unvalidated. |
| Should fix 4 | `apps/web/src/room-code-layout.ts:29`: no-fit returns compact top-right; `apps/web/src/room-code.tsx:34` flags fallback separately without changing placement identity. Unit assertion at `apps/web/src/room-code-layout.test.ts:25`; DOM visibility/flag assertions at `apps/web/src/room-code.dom.test.ts:104`. |
| Should fix 5 | `apps/web/src/room-code.tsx:35`: retain previous placement for identical corner/compact; `:46` separates fading from address fitting. `apps/web/src/room-code.dom.test.ts:71` observes outgoing insertions and verifies none across unchanged placements. |
| Should fix 6 | `apps/web/src/host-route.tsx:191`: chip remains mounted in paused sessions. `uat/slices/C-29d-production-chip.mjs:90` asserts chosen pause and chip visibility during a Rabakz question. |
| Should fix 7 | `apps/web/src/pause-panel.tsx:40`: veil opacity animates with the panel using ease-out and shared entrance/exit tokens, and skips animation under reduced motion. `apps/web/src/rejoin-panel.dom.test.ts:23` checks entrance, `:59` checks shortened exit, and reduced-motion assertions follow. |
| Should fix 9 | `games/tabao-rush/host/screen.ts:249`: diagnostic bounds use `tv.safeMargin`, `tv.width` and spacing tokens. Measurement interface unchanged. |
| Nit 10 | `apps/web/src/style.css:256`: consolidated waiting rule keeps `minmax(0, 1.618fr) minmax(0, 1fr)`; duplicate gaps removed. |
| Nit 11 | `apps/web/src/pause-panel.tsx:45`: only the countdown numeral is keyed and animated; the words remain mounted. |
| Nit 15 | `docs/slices/C-29d-design-options.md:1`: historical options marked superseded by D-315 and this note. |

Review item 8 (`contentBounds()` interface) is deferred to a separate backlog item as instructed. Blocking 3 (perf), REPORT.md, decisions and trackers remain the integrator's work. No commits or installs were made.

### Round 5 checks

Checks ran sequentially, each with `VITEST_MAX_WORKERS=2` and a 900-second timeout:

1. `pnpm exec vitest run apps/web games/tabao-rush --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures.test.ts' --exclude '**/team-polish.test.ts'`: **102 files, 1,068 tests passed**, 232.42 seconds. The first invocation was interrupted after discovering the two additional browser-launching test files; the completed invocation excludes them to honour the browser restriction.
2. `pnpm exec tsc -b tsconfig.build.json`: passed after correcting viewport tuple narrowing in the new script.
3. ESLint on all nine changed TS/TSX/MJS files: passed with zero warnings after removing two obsolete null guards in the placement test.
4. `pnpm lint:design`: passed, 595 files scanned.
5. `node --check uat/slices/C-29d-production-chip.mjs`: passed.

### Round 5 integrator requests

Run the browser/DOM checks: `apps/web/src/room-code.dom.test.ts`, `apps/web/src/rejoin-panel.dom.test.ts`, `apps/web/src/pause-panel.dom.test.ts`. The two browser tests excluded from the unit run are `apps/web/src/layout-fixtures.test.ts` and `apps/web/src/team-polish.test.ts`.

Production evidence command (direct execution enables the existing harness's production build/preview extension; ordinary `pnpm uat` does not):

```sh
KAKI_PORT_WEB=5105 KAKI_PORT_SIGNAL=5106 KAKI_PORT_UAT=5107 node uat/slices/C-29d-production-chip.mjs --phones 3 --out c29d-round5 --timeout-min 15 --max-mb 24 --frames
```

Slice: `C-29d-production-chip`; output: `uat/evidence/C-29d-production-chip/c29d-round5/`. Run the existing rejoin flow separately if refreshing the waiting-panel evidence:

```sh
KAKI_PORT_WEB=5105 KAKI_PORT_SIGNAL=5106 KAKI_PORT_UAT=5107 pnpm uat -- C-29-rejoin-seat --phones 3 --out c29d-round5 --timeout-min 15 --max-mb 24 --frames
```

Inspect every generated still and strip and complete REPORT.md; the script has not been run here. The new chosen-pause assertion and both extended DOM tests also remain unrun. Integrator owns the quiet-machine production perf run and final acceptance.

### Round 5b

PLAT-035: the veil previously existed only while waiting and animated only with panel visibility; waiting changes inside an open panel could neither enter nor exit correctly. Keep the pseudo-element generated at zero opacity, drive a separate token-based fade from paused/waiting state, and preserve displayed opacity when a fade reverses. Entrance uses `duration.base`/`easing.out`, exit uses `exitDuration('base')`, and reduced motion applies the CSS state without animation. The inline DOM fixture now toggles waiting independently; assertions cover both directions while the panel stays open, final opacity, reduced motion and browser-normalised token easing (the compact token string differs from `getTiming().easing`).

Checks ran one at a time with `VITEST_MAX_WORKERS=2`: web unit tests excluding `*.dom.test.ts` and the two browser-launching files `layout-fixtures.test.ts`/`team-polish.test.ts`: **62 files, 634 tests passed**; `tsc -b tsconfig.build.json`: passed; ESLint on both changed TS/TSX files: passed with zero warnings after fixing a callback style error; design lint: passed, 595 files scanned. No browser or DOM tests, installs or commits. Integrator request: run the extended `rejoin-panel.dom.test.ts`.


## Round 6

PLAT-034, PLAT-035, PERF-001: re-review 2 findings 1–7 addressed. The chip subscribes only to game identity, Screen presence, screen key and waiting visibility; simulation-only publications do not update component state, and the join address is memoised. Game changes and leaving play clear placement, fallback, measurement and outgoing snapshots. Waiting hides the chip with the same fade timing as corner changes, immediately under reduced motion. Named pause scrim tokens retain warm ink at 0.3 independently of seat styling.

Added eight selector fixtures/unit cases for Rabakz final/results/team totals, Ali Bomb results, cook-picker title/cards and tutorial rail/ring. DOM assertions cover 100 changing views, game restart without stale placement/clones, waiting visibility and a reduced-motion corner change with no outgoing node or animations. DOM tests are written but deliberately unrun; the integrator owns browser execution. C1–C3 remain integrator work. No network, installs or commits.

### Round 6 checks

All four checks ran sequentially with `VITEST_MAX_WORKERS=2`, each completing well within 15 minutes:

1. Vitest on apps/web and packages/ui, excluding every `*.dom.test.ts` and browser-launching `layout-fixtures.test.ts`/`team-polish.test.ts`: **67 files, 710 tests passed** (8.79 seconds). An initial run caught stale generated token CSS; the typed generator and generated CSS/specimen were corrected before the passing run.
2. `pnpm exec tsc -b tsconfig.build.json`: passed.
3. ESLint on changed TypeScript/TSX files: passed, zero warnings.
4. `pnpm lint:design`: passed, 600 files scanned.

No DOM/browser, UAT or performance checks were run. No commits were made.
