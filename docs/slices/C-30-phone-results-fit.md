# C-30 — Phone Results fit

Requirements: PLAT-022, CTRL-005. Integrator decision: D-312.
Branch: `issue/C-30`.

## Changes

- Mark the shared Results page and picker so the fix affects only Results.
- **Superseded by round 5’s leader-only scoping (and round 6 for summary gaps):**
  At landscape heights up to 430 px, use 8 px page padding, a 5 px shell
  gap and picker gaps, zero space between the existing summary lines, and
  smaller token padding on Results buttons and Leave. Safe-area insets remain
  respected. Existing grid placement, wrapping, type sizes, control order,
  minimum 55 px targets and Play again cross are retained. The landscape compaction does not change portrait spacing.
- No game-specific production changes or changes to the TV Results component.
- Added `apps/web/src/phone-results-fit.dom.test.ts`, rendering the actual
  PhonePage with stubbed transport/state. It covers 667 × 375, 844 × 390,
  932 × 430 and 390 × 844, leaders/watchers, Teams on/off and the starting
  Continue branch. Peek Poker uses a three-stat fixture (Place/Score/Best);
  Rabakz uses two (Place/Score). These are layout fixtures, not game simulations.
  The test checks expected controls, viewport containment, 55 px minimum boxes,
  content overflow and clipping ancestors, and page overflow.

## Validation

Checks ran sequentially with VITEST_MAX_WORKERS=2; none exceeded 10 minutes.

- `pnpm exec vitest run apps/web --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' --exclude '**/team-polish*'`:
  passed, 60 files / 628 tests (20.74 s).
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript/TSX: passed after fixing test lint findings.
  CSS is covered by design lint.
- `pnpm run lint:design`: passed, 587 files scanned.
- No browsers, DOM tests, UAT, perf, installs or commits were run.

## Close-out

Implementation and regression test are ready for integrator execution and review.
No rendered measurements or visual pass are claimed. The spacing-only budget
allows the existing three grid rows, including the wrapping picker button;
actual font/layout and safe-area behaviour still require browser verification.

## Requests

Integrator: run `pnpm exec vitest run apps/web/src/phone-results-fit.dom.test.ts`
and inspect the Results at all four sizes with the supplied ports (web 5110,
signal 5111, UAT 5112). Confirm the original Rabakz leader final screens and
Peek Poker's three-stat summary fit with every control visible. If browser
measurements still require a new arrangement, escalate to Randy's design board
as instructed by D-312. Shared trackers and decision logging remain integrator-owned.

## Round 2 — CSS height arithmetic (PLAT-022, CTRL-005)

No browser was run. These are CSS line-box calculations, not rendered measurements.
At 667 × 375 with safe-area insets at most 8 px, the shell costs
8 + 55 + 5 + 8 = **76 px**: top padding, intrinsic header, shell gap,
bottom padding. This leaves **299 px** for the picker. The header badge and
Leave target are 55 px; the fixture name fits on one line. Larger safe-area
insets or wrapping names consume additional space and need integrator checking.

The heading is 34 × 1 = **34 px**. Each stat and “Watch the TV.” is
21 × 1.3 = **27.3 px**, with zero summary gaps. Thus Peek Poker's three stats
and watch line cost 34 + 4 × 27.3 = **143.2 px**; Rabakz's two stats and watch
line cost 34 + 3 × 27.3 = **115.9 px**.

The picker remains the existing 1 : 1.618 grid. Its 649 px inner width minus
5 px gap gives columns approximately **246 px / 398 px**. With Teams offered,
the summary occupies row 1 / column 1, Teams row 2 / column 1, Play again
row 2 / column 2, and Back to game picker row 3 / column 1. Continue replaces
the two actions in the starting branch. Teams on/off changes the visible
label, not the row or its size; the round-2 fixture offered Teams to every leader (expanded in round 5).
Non-leaders have neither Teams nor action buttons, regardless of teams state.

Round 1 accidentally applied the action's 5 px vertical padding to the Teams
toggle, whose state already has 8 px vertical padding. Its row was therefore
max(55, 27.3 + 16 + 10 + 6 border) = **59.3 px**. Inline SVGs also make action
line heights depend on the font's middle-alignment metrics. For example a
34 px SVG line plus a wrapped 27.3 px text line and 10 px padding / 6 px border
requires **at least 77.3 px** for Back. It is not sound to claim an exact
round-1 rendered height from font size alone: the inline strut may enlarge
that first line further. With this lower bound, the leader's full shell was
at least 76 + summary + 59.3 + 77.3 + 2 × 5 = **365.8 px** (Peek Poker) or
**338.5 px** (Rabakz). Starting was at least **283.5 / 256.2 px**, respectively.
Non-leaders were **219.2 / 191.9 px**. These figures apply independently to
Teams off and Teams on. The reported H2 failure alone does not prove that the
whole layout exceeded 375 px: the old test also rejected visible heading ink
whose scrollHeight exceeds its 34 px line box.

Round 2 restores Teams' original zero outer padding: max(55, 27.3 + 16 + 6)
= **55 px**. Each action now uses flex alignment inside its existing grid
cell, keeping the 34 px shape and its 13 px margin beside the text. Play again
and Continue cost max(55, 34 + 10 + 6) = **55 px**. Back's label has room for
two 27.3 px lines beside the shape, so it costs max(55, 54.6 + 10 + 6)
= **70.6 px**. This removes font-dependent inline SVG line-box expansion.

| Game | Role / branch | Teams off: total / spare px | Teams on: total / spare px |
| --- | --- | --- | --- |
| Peek Poker | Leader, two actions | 354.8 / 20.2 | 354.8 / 20.2 |
| Peek Poker | Leader, Continue | 279.2 / 95.8 | 279.2 / 95.8 |
| Peek Poker | Non-leader, either branch | 219.2 / 155.8 | 219.2 / 155.8 |
| Rabakz | Leader, two actions | 327.5 / 47.5 | 327.5 / 47.5 |
| Rabakz | Leader, Continue | 251.9 / 123.1 | 251.9 / 123.1 |
| Rabakz | Non-leader, either branch | 191.9 / 183.1 | 191.9 / 183.1 |

Two-action total = 76 + summary + 55 + 70.6 + 10.
Continue total = 76 + summary + 55 + 5.
Non-leader total = 76 + summary.
If Teams is not offered, existing auto-placement puts the first action beside
the summary and Back below: totals **294.8 / 267.5 px**; Continue totals
**219.2 / 191.9 px**. No new grid placement is needed. The same 34 px heading
and 21 px body steps apply at all three landscape sizes; larger widths give
the labels more room. Portrait spacing CSS is unchanged; the later height fix also affects portrait.

## Round 2 — Changes and checks

- Kept grid placement, order, type steps, shape cross and 55 px targets.
  Only corrected button internal alignment and redundant Teams padding within
  the existing short-landscape Results override.
- DOM test collects failed cases and asserts once after all 64 variants.
  Failed containment diagnostics include top, bottom, line-box and scroll
  heights. H2 still must fit its viewport box and clipping ancestors; its
  own visible vertical ink overflow is allowed, as required by line-height 1.
  All other overflow assertions remain.
- Sequential checks, all with VITEST_MAX_WORKERS=2, all below ten minutes:
  apps/web Vitest with the brief's three exclusions passed **60 files / 628
  tests** (24.43 s); `pnpm exec tsc -b tsconfig.build.json` passed; ESLint on
  the changed TypeScript test passed; design lint passed **587 files**.
- No browsers, DOM tests, UAT, perf, installs or commits were run, per brief.

## Round 2 — Close-out and Requests

The CSS arithmetic permits a fix within the existing arrangement. Browser
fit and painted heading containment remain unproven. Integrator: run
`pnpm exec vitest run apps/web/src/phone-results-fit.dom.test.ts` and inspect
all four supported sizes, including heading ink and safe areas. If a real
font or safe-area case still requires a new arrangement, take that evidence
to Randy's design board; no such arrangement was built here. Shared trackers
remain integrator-owned.


## Rounds 3–5 (PLAT-022, CTRL-005)

### Root cause and route fix

Preact reuses `<main>` between phone screens and keeps its stale inline height.
The rejoin `<main>` had no ref: rotating while it was shown left the previous
375 px height on the reused element when returning to lobby or Results in an
844 px portrait viewport. This is the regression identified by review 1.

The existing round 3/4 fix in `phone-route.tsx` gives every phone `<main>`,
including rejoin, the stable callback ref `setPage`. A layout effect keyed by
the mounted element measures immediately and on window resize,
orientationchange and visualViewport resize, using innerHeight as fallback.
It removes listeners when the element changes, including when GameController
replaces it. Keyboard scroll-into-view remains. This affects **every phone
screen**, including portrait; it is not limited to Results compaction.

### Round 5 review fixes

- The height DOM test now explicitly goes from a measured 667 × 375 page to
  rejoin, rotates to 390 × 844, then enters lobby and Results, asserting 844 px
  for each. It also uses the real `phoneController` selector (loaded through
  an unstubbed module query) to mount the actual GameController, rotate, and
  return to Results. Transport and view state remain fixtures; this is not a
  simulated match. The reported **245 px of 844 squeeze has not been reproduced**:
  browser launch is blocked here, so that path's measurements remain unverified.
- The fit fixture follows the real `offersTeamChoice` rule: leader, choice
  screen, and `teamsOffered`. It adds leaders with `teamsOffered: false` across
  all sizes, games and action branches, expecting no Teams button. There are
  now 96 variants, including 32 without Teams offered.
- Reduced page padding, shell gap and Leave padding apply only to leader
  Results via `data-leader`. Watchers retain main's padding. The leader range
  remains landscape heights up to 430 px to cover 932 × 430 and the same
  complete set of controls; limiting it to 390 px would leave the taller
  supported landscape size on different control spacing. The round-2 watcher
  totals above describe the old compaction and no longer apply to watchers.
- Teams keeps its overlapping grid states and zero outer padding; each state
  uses flex alignment to centre its label vertically and horizontally, like
  Play again. Spacing remains token based, with no new type sizes or colours.
- The R-19 script has no extra-viewport helper. Added the standalone
  `tools/design/c30-results-stills.mjs` instead; **not run**. It renders actual
  PhonePage/CSS with a three-stat Results fixture, captures leaders/watchers
  at 667 × 375 and 932 × 430, adds leaders without Teams, and captures Results
  after rejoin → rotation from 667 × 375 to 390 × 844 → lobby → Results.
  Outputs go to `uat/evidence/C-30-phone-results-fit/round5-stills/`.
  These are layout stills, not evidence of a completed real match.

### Fail-on-main comparison

The branch route was saved, main's `phone-route.tsx` temporarily installed with
`git show main:apps/web/src/phone-route.tsx`, and the same new height DOM test
attempted; the branch route was then restored. Both branch and main bundles
built successfully, but both tests stopped at Chromium launch with macOS
`MachPortRendezvousServer: Permission denied (1100)`. Neither reached an
assertion. **No fail-on-main or pass-on-branch assertion result is claimed.**
The DOM run belongs to the integrator. A non-DOM test cannot prove Preact DOM
reuse plus real viewport/layout height, so no substitute was added.

### Close-out and Requests

Review item 3 (blank UAT report and shared tracker updates) remains integrator
owned. Run both DOM files, repeat the temporary-main route comparison, run
`node tools/design/c30-results-stills.mjs`, inspect the resulting stills, and
fill the UAT report and trackers before closure. No installs or commits made.

### Round 5 checks

Checks ran one at a time with `VITEST_MAX_WORKERS=2`; all finished within the
15-minute limit. Non-DOM apps/web Vitest with the requested exclusions passed
**60 files / 628 tests** (16.00 s). Build typecheck passed after adding the
stills script's JavaScript types. ESLint passed on all four changed TS/TSX/MJS
files, with zero warnings. Design lint passed, **588 files scanned**; CSS is
covered by that check. The only attempted browser runs were the branch/main
height-test comparison described above; the fit DOM test and stills script
were not run. The original route was restored after the main comparison.

## Integrator, after round 5 (2026-11-20)

- **The page-height change stays, and is now shown to fix a real, timing-dependent defect.**
  - The sequence: Results, then rejoin at 667×375, rotate to 390×844, lobby, Results. Driven by `tools/design/c30-results-stills.mjs`, which waits up to 30 s for the page to fill the viewport.
  - With main's `phone-route.tsx`, the page stayed stuck at the old height in **2 of 6 runs**. With this branch's route, it filled the screen in **6 of 6**.
  - The rotation DOM test passes on main as well, because its waits let main's own `visualViewport` listener catch up. It stays as regression cover but is not the proof. The repeated-run comparison above is the proof.
  - The "245 px of 844" figure came from the fit test's race, since fixed; it is not claimed.
  - I briefly withdrew the change on a single passing run against main, then reversed that on the repeated runs.
- **The landscape fit fix is proven.** With main's `phone.css` swapped in, `phone-results-fit.dom.test.ts` fails because "Back to game picker" does not fit. With this branch's CSS it passes.

## Round 6 (PLAT-022, CTRL-005)

### Changes

- The height test installs an EventTarget-backed `visualViewport` before
  PhonePage mounts. Its height reads real `innerHeight`; only explicit test
  dispatches emit viewport resize. Initial lobby/picker/Results rotation checks
  receive those dispatches. After the 375 px baseline, rejoin → portrait →
  lobby → Results receives none, so main's listener cannot catch up during
  polling. Window resize remains real. Both rendered and inline heights must
  equal 844 px. Expected main failure: `rejoin → rotate → lobby`, with stale
  375 px inline height. Expected branch result: pass, including the real
  GameController path. These are expectations pending integrator execution.
- Scoped both short-landscape picker and summary gaps to leader Results.
  Watchers now retain main's summary spacing as well as its padding. The fit
  test asserts containment and control sizes, not watcher gap values, so needs
  no assertion change.
- Corrected the title and branch name above and marked the initial broad
  compaction description superseded. Round 2's watcher arithmetic remains
  historical; it does not describe the current watcher layout.

### Main/branch proof — integrator execution required

No DOM test or browser was run in round 6, as explicitly prohibited by the
brief. **Main outcome: not run. Branch outcome: not run.** The round 5
integrator's passing-on-main result describes the old test, now superseded.
Run the following from this worktree. It backs up the branch route under
`/tmp` before installing main, restores from that backup even on failure,
then runs the branch test. Each run has a 15-minute subprocess deadline;
keep the output and record actual assertion outcomes here before closure.
A browser launch error is not the expected main regression failure.

```bash
VITEST_MAX_WORKERS=2 python3 - <<'PY'
from pathlib import Path
import shutil
import subprocess
import tempfile

route = Path('apps/web/src/phone-route.tsx')
with tempfile.NamedTemporaryFile(prefix='C-30-round6-phone-route-', suffix='.tsx', dir='/tmp', delete=False) as saved:
    backup = Path(saved.name)
shutil.copy2(route, backup)
print(f'Branch backup: {backup}', flush=True)
command = ['pnpm', 'exec', 'vitest', 'run', 'apps/web/src/phone-page-height.dom.test.ts']
try:
    main = subprocess.check_output(['git', 'show', 'main:apps/web/src/phone-route.tsx'])
    route.write_bytes(main)
    result = subprocess.run(command, timeout=900)
    print(f'MAIN exit: {result.returncode} (expect assertion failure)', flush=True)
finally:
    shutil.copy2(backup, route)
result = subprocess.run(command, timeout=900)
print(f'BRANCH exit: {result.returncode} (expect 0)', flush=True)
PY
```

### Close-out and Requests

Integrator owns the DOM comparison, fit DOM run, REPORT completion, evidence
and tracker updates (review 2 blocking items 2 and 3). No installs, commits,
UAT or browser execution performed here. Production route unchanged this round.

### Checks

All four checks ran one at a time with `VITEST_MAX_WORKERS=2` and a 900-second
subprocess deadline; all passed within the limit.

- `pnpm exec vitest run apps/web --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' --exclude '**/team-polish*'`: **60 files / 628 tests**, 6.10 s. The latter two exclusions are necessary because those non-DOM-named files launch Chromium, forbidden by this brief.
- `pnpm exec tsc -b tsconfig.build.json`: passed, including the modified DOM test's types.
- `pnpm exec eslint apps/web/src/phone-page-height.dom.test.ts apps/web/src/phone.css docs/slices/C-30-phone-results-fit.md --max-warnings 0 --no-warn-ignored`: passed. CSS and Markdown are outside ESLint's configured scope; design lint covers CSS.
- `pnpm lint:design`: passed, **588 files scanned**.

### Integrator, after round 6 (2026-11-20)

- Proof run with `$S/adhoc-test.sh apps/web/src/phone-page-height.dom.test.ts`, the branch route backed up and restored:
  - with main's `phone-route.tsx`: **fails** at "rejoin → rotate → lobby": `expected { height: 375, inlineHeight: '375px' } to deeply equal { height: 844, inlineHeight: '844px' }`;
  - with the branch's: **passes** (1/1).
  - Logs: `uat/evidence/C-30-phone-results-fit/round6-proof/`.
- Stills re-shot on the round 6 code (`node tools/design/c30-results-stills.mjs`): `667x375-watcher.png` and `932x430-watcher.png` show main's summary spacing for watchers again; leader stills are unchanged. Looked at by the integrator.
- `c30-round3` (UAT at 41a82dfa) predates round 6; its watcher stills 16, 17, 33 and 34 show the earlier, tighter summary lines.
