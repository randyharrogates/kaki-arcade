# C-13b — Host settings and Settings design options

## Goal and scope

DATA-002, PERF-002 and PLAT-006 (C-13 part 2), with existing shared audio
controls from A-12 / PLAT-036. Implemented on `issue/C-13b-settings-screen`.
The round 1b brief explicitly supersedes the old lobby-benchmark wording:
PERFORMANCE.md governs timing. No benchmark moved into the lobby.
No dependency, contract, tracker, lockfile or governing-document changes; no commit.

Acceptance: restore host preferences using versioned host storage; use valid,
device-keyed benchmark results for Auto during first-round preparation; reject
non-leader phone changes; offer three query-gated development layouts and a
repeatable capture script. Browser execution and visual approval belong to the integrator.

## Settings inventory

| Existing preference | Source before this slice | Unified host model / screen |
| --- | --- | --- |
| Detail: Auto / Full / Lower | `detail-preparation.ts`; part 1 `storage/settings.ts` | `HostSettings.detailMode`; Display / Detail level (PERF-002) |
| Music: 0–100, default 55 | platform `sound.ts`, `host-sound.ts`, pause panel; menu music uses the same engine | `HostSettings.music`; Sound / Music (PLAT-036) |
| Effects: 0–100, default 70 | same sound engine and pause panel | `HostSettings.effects`; Sound / Effects (shared volume controls, PLAT-036) |
| Reduced motion | OS `prefers-reduced-motion`, UI tokens / UI motion helper | Remains an OS preference, respected by these options; no existing saved toggle to expose |

The detail measurement is cache metadata, not another user setting. The existing
per-game choices are also inventoried: Rabakz Questions / Categories / Difficulty
(`games/rabakz/src/index.ts`); Peek Poker Rounds / Difficulty
(`games/peek-poker/src/rules/game.ts`); Tabao Rush has an empty settings schema.
Optional teams are room/match setup, and cook selection/readiness are player setup.
Those remain in their existing generic game-settings model and setup screens;
they are not TV preferences or newly persisted settings. No new preference invented.

## Part A — what was missing and what is wired

- The existing off-screen workload and first-round preparation path already existed.
  Its **1,000 ms duration, 1,400 ms timeout and five warm-up callbacks are unchanged**.
  Missing: the separate idle cadence probe and refresh discriminator. Preparation
  now takes part 1's fresh 30-interval idle probe before cache reuse, uses
  `createDetailMeasurement` and `effectiveDetail`, and keys the per-game cache by
  game, UA hash, screen dimensions, DPR and quantised refresh. Old v2 cache entries
  are ignored; v3 includes refresh. No scene / invalid probe or sample falls back
  to uncached Full. Explicit Full / Lower bypasses the probe and workload. Lower
  still awaits half-resolution resources before Start. Cancellation removes the
  probe listener and cancels its pending callback.
- Missing: one host preference record for the previously separate detail and audio
  paths. `host-settings.ts` uses part 1's lazy `createHostDeviceStore`, validates
  detail/measurement with its codec, and adds strict bounded audio fields in a v2
  codec. It migrates detail-only v1 records and imports existing `kaki.sound.levels`
  values without writing on read. Adjustments save the complete record at explicit
  settings/pause adjustment points; valid workload results save during preparation,
  before play. Future schema records remain protected. The legacy audio key is
  read only; the shared engine and pause panel now save the canonical host record.
- Missing: an authenticated host-side route for TV settings commands. The host
  resolves the sender's currently connected seat, requires current leadership and
  the lobby, validates the command, then calls the local settings handler. Unknown,
  departed and non-leader phones cannot edit. Leadership transfer uses the existing
  room election. Host keyboard controls use the same authenticated route for opening
  and the trusted local TV controls for adjustments.
- Phones receive **no preference values, benchmark data or storage records**. They
  send only Open / Close / Previous / Next / Increase / Decrease. Existing picker
  state continues unchanged. The development layout query is copied into the QR
  join URL so the phone remote appears only for this explicit development preview.
  No preference travels to the pairing server or enters room checkpoints.

Unit coverage: `detail-preparation.test.ts` checks refresh invalidation, invalid
probe non-caching, device discriminators, valid/invalid workloads, explicit
settings, half-resource waits and cancellation; `host-settings.test.ts` checks the
inventory, restore, bounds, migration, blocked/future storage, development gate,
current-leader authorisation/transfer and outbound privacy; `host-sound.test.ts`
checks that existing controls persist through the new record and still drive gains.

## Part B — the options

Only `/host?settingsLayout=a|b|c` in development imports the options module.
The leader can enter from the lobby; the TV also supports Tab, native select keys,
Enter/Space, the volume buttons and Escape. Settings keyboard events do not reach
the lobby's picker shortcuts. The leader's phone has a stateless TV remote; watch
its highlighted TV row, select Previous/Next, then Increase/Decrease. Other phones
have no remote controls, and the host independently rejects forged commands.

- **A:** one column, label left and control right.
- **B:** Display and Sound cards, with the Sound card taking the wider side.
- **C:** settings list : live illustrative table preview at **1.618 : 1**, using
  `--ka-golden-columns`. The table itself uses `--ka-golden-aspect`; Lower removes
  decorative sparkles, while cards and their contents remain present. Volume meters
  reflect the same live levels as the controls. This is a UI illustration, not a
  claim to render a game's full/half atlas or its frame cadence in the thumbnail.

Surfaces use the shared marble, panel gradient and table-weave treatments, one per
surface. Spacing uses 5 / 8 / 13 / 21 / 34 / 55 / 89 tokens (larger dimensions are
not new spacing values). Entrance is the token 233 ms ease-out opacity transition;
press scale is 0.97. There is no bounce, held-control interpolation, blur, animation
loop or recurring settings timer. Reduced motion disables entrance animation.

### Capture and review

Start the installed dev stack with the assigned ports:

```sh
KAKI_PORT_WEB=5210 KAKI_PORT_SIGNAL=5211 KAKI_PORT_UAT=5212 pnpm dev
node tools/design/c13-settings-options.mjs
```

Optional first argument changes the output directory; `KAKI_SETTINGS_ORIGIN`
changes the origin. The default is
`uat/evidence/C-13b-settings-screen/options/`. The script opens a fresh storage
context for every layout/resolution, joins a real local keyboard seat from the
lobby, opens Settings, then captures Default and Changed (Lower, music 50, effects
65). It captures all three at **1920×1080 and 1280×720**, producing 12 PNGs,
`captures.json` and a side-by-side `index.html`. It uses reduced motion for settled
captures and waits for fonts; it follows the existing real-state capture approach
rather than fabricating a screen model. No browser was run in this round.

Integrator UAT: open every image and the comparison page; check fit, contrast,
focus, spacing and C's split at both sizes. Separately join two real phones through
the preview QR; confirm only the leader can open/navigate/change; transfer leadership
and repeat. Reload the host and check detail/audio restore, then prepare each game's
first round to check Auto and half-resource loading. Verify normal motion and OS
reduced motion. Randy chooses a layout before any production screen is selected.

## Cost against PERFORMANCE.md

Measured with installed tooling only, without a browser: two in-memory minified
Vite production builds, current sources versus HEAD sources substituted by a
pre-transform plugin (no checkout/source mutation), plus an esbuild minified
standalone development-preview closure with shared platform/Preact imports external.
Gzip counts are summed per emitted file. Production shell totals include emitted
assets and the public manifest, excluding manifest-named full/half atlases as in
the repository's PERF-022 accounting. No asset inputs changed.

| Layout | Added production visual bytes | Shared minified development JS + CSS | Added JS work per frame |
| --- | --- | --- | --- |
| A — rows | 0 raw / 0 gzip | 8,174 raw / 2,971 gzip | 0 recurring callbacks |
| B — cards | 0 raw / 0 gzip | 8,174 raw / 2,971 gzip | 0 recurring callbacks |
| C — golden split / preview | 0 raw / 0 gzip | 8,174 raw / 2,971 gzip | 0 recurring callbacks |

The same development module contains all three options, so these are shared costs,
not three separately loaded bundles. Its JS is 5,567 raw / 2,206 gzip bytes, CSS
2,607 raw / 765 gzip bytes. These are minified closure measurements, not a claim
about Vite development-server HTTP transfer (which is unminified and includes HMR).
The production outputs contain no `settings-options` JS or CSS chunk.

Common **Part A / route wiring** adds **3,428 raw / 962 gzip bytes** to production
JS/CSS/HTML. The budget-accounted host shell moves from **967,601 to 968,563 gzip
bytes**, below PERF-022's **1,500,000 bytes** for every option. Preview assets add
no round texture memory or gameplay work. There is a CSS opacity entrance for
233 ms and event-driven rerendering on edits; no settings rAF callback or polling.
Actual layout/paint/compositing time, PERF-002 frame times, phone input latency and
real-TV performance are **not assessed** here. They require integrator browser /
quiet-machine evidence; the static measurements do not claim those budgets pass.

## Checks

Checks ran **one at a time**, each under a **900 s timeout**, with
`VITEST_MAX_WORKERS=2`. No timeout fired. Final scoped unit invocation:

```sh
pnpm exec vitest run packages/platform apps/web \
  --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' \
  --exclude '**/team-polish*'
```

- Vitest: **115 files passed; 1,771 tests passed, 1 skipped, 1,772 total**.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint: **12 changed source/script files passed; 0 errors, 0 warnings**.
- `pnpm lint:design`: **passed; 590 files scanned**.

The first unit attempt exposed two test-fixture mistakes (duplicate seat tokens
and a source assertion that incorrectly disallowed the phone's existing device
identity storage); corrected and the complete scoped suite rerun. TypeScript caught
capture-script viewport/array types; corrected. ESLint caught redundant fallback
and numeric template interpolation; corrected. Final pass counts above supersede
those attempts. `pnpm verify` was not run: this brief specifies these four scoped
checks, excludes browser suites, and forbids browser execution.

## Close-out

Code and tests for DATA-002 / PERF-002 / PLAT-006 are in the web paths above;
shared music/effects controls retain PLAT-036 behaviour. All three layouts and the
capture script are built, with no production layout selected. No browser evidence,
TV performance pass, independent review or visual approval is claimed. No commits,
pushes, installs or changes outside the authorised lane.

## Requests

Integrator: run the capture script, inspect the 12 images, exercise keyboard and
leader-phone controls, and put the board to Randy. Run quiet-machine / real-TV
PERF-002 and input evidence before closure. Record Randy's choice and shared
tracker updates in the integration lane. No budget, dependency or contract change
requested.
