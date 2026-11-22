# C-84 — Level select offset

Requirements: TR-064, PLAT-006, PLAT-025.

## Cause

The ready renderer attachment in `MountedScreen` was an unstyled div. The
transition layer uses a grid with `align-items: center`. The imperative renderer
has absolutely positioned content, so the attachment had no intrinsic height;
its percentage-height descendants also collapsed. The grid centred this
zero-height attachment at y=540 in the 1080 px stage. Level select correctly used
`top: 0`, but its containing block started halfway down the TV.

The supplied screenshot was opened and inspected. Its geometry JSON confirms
three zero-height ancestor divs at y=540 underneath a correctly sized incoming
transition layer at y=0. This persisted after the UAT's 15-second transition wait;
it was not a remaining translate or an outgoing screen occupying a second row.
The supplied C-12 script enters Wok Kaki through Pick a game, Select and Start
with host keyboard activation while a phone retains leadership.

## Change

Give the ready attachment `mounted-game-content` and absolutely fill its incoming
transition layer with `inset: 0`, as for the preparation attachment. This provides
a definite full-stage containing block throughout the crossfade. Both keyboard
and phone entry use this same mounting path. No new visual values or tokens.

The existing mount unit test now checks that preparation and ready attachments
retain the same callback and that the ready attachment receives the stage class.
The revised `level-select-offset.dom.test.ts` mounts the production Wok Kaki
`ConsoleScreen` from `games/tabao-rush/host/index.ts` through `HostGameScreen` and
`MountedScreen`. Its normal selector preparation loads and decodes local fixture
previews; only the manifest URL and asset responses are substituted. The fixture
adds no renderer wrappers or sizing styles. Keyboard Enter and a simulated phone
Choose each enter from a picker surface. This remains a mounting regression
fixture, not an end-to-end pairing or host input-routing test.

Both integrator corrections are retained: halfway through the crossfade it checks
the untransformed offsetTop chain and offsetHeight, and the phone fixture uses
`element.click()` to avoid scrolling to the button below the stage. Once the
animations finish it checks the screen box, header safe area and eight cards.

Round 2 expected outcomes (integrator to execute; not claimed as observed):

- With the pre-C-84 stylesheet saved at
  `/tmp/claude-502-c84-style-old.css`, the regression must fail: the screen's
  untransformed layout top is 540 rather than 0 (height remains 1080). Its settled
  screen top is likewise expected to be 540.
- With the accepted `.mounted-game-content` full-stage stylesheet, both keyboard
  and phone cases must pass: layout top 0 and height 1080 halfway through the
  crossfade, then settled screen top 0, header top at most 89 and all eight cards
  inside the 55 px safe area.

## Validation

Passed:

- `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run apps/web/src/host-game-screen.test.ts` — 3 tests.
- `pnpm exec tsc -b`.
- `pnpm exec tsc -b tsconfig.build.json`.
- ESLint on the three changed TypeScript files, with no warnings.
- `pnpm run lint:design`.

No DOM tests, UAT, performance runs, installs, network or git commands were run,
as instructed. Source evidence and check results are recorded in
`uat/evidence/C-84-level-select-offset/validation.md`.

## Close-out

Implementation and permitted checks are complete. Browser geometry and visual
confirmation remain with the integrator; no post-fix screenshot is claimed.

## Requests

Integrator: run the revised DOM test against both the saved old stylesheet and
the accepted fix, then repeat the supplied C-12 picker route with
host keyboard and real phone Choose. Check the same geometry both during the
crossfade and after settling, and inspect the screenshots before closure.

## Round 3 — fixture manifest substitution

The fixture lacked an effective manifest URL substitution, rather than a session
ready signal, atlas field or valid preview. Vite 8's Oxc TypeScript transform runs
before normal user transform plugins and changes the manifest expression to
`new URL("../../../assets/dist/manifest.json", import.meta.url)`. The fixture's
single-quoted exact replacement therefore silently missed. Vite's later asset
transform then handled the production manifest, bypassing the routed fixture
manifest and its data-URL previews. Production manifest preview paths were not
supplied as images by the fixture's catch-all HTML route.

The fixture plugin now uses `enforce: 'pre'` to substitute the original source
before Oxc and asset rewriting. It throws if the expression no longer matches.
ConsoleScreen still performs the real fetch, both preview decode passes and font
readiness, with no app change or readiness bypass. The 30000 ms timeout and
`codeSplitting: false` integrator fixes are retained.

Validation: confirmed Oxc's double-quoted output directly; built the fixture
without launching a browser and asserted that the resulting chunk contains
`http://c84.test/assets/dist/manifest.json`. `tsc -b`, changed-fixture ESLint and
design lint passed. Browser acceptance remains for the integrator: current CSS
must pass both paths; saved old CSS must fail at layout top 540.

Round 3 Close-out: fixture correction complete; no DOM run or visual pass claimed.
Round 3 Requests: integrator to run both stylesheet variants as requested.

## Integrator changes at merge
Across rounds 1–3 the integrator ran the DOM test and edited it: mid-crossfade it checks the untransformed layout position (the incoming layer's entrance transform reads top −89 at half duration); the phone path presses the fixture's Choose with element.click() (a Playwright click scrolled the shell 89 px); a 30 000 ms timeout; `codeSplitting: false` for the inline module. Final acceptance, both run by the integrator: passes with the fix; fails against the pre-C-84 style.css with `layoutTop: 540`.
