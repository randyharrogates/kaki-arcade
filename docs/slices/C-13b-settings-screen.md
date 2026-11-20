# C-13b — Settings screen

## Goal and requirements

Ship Randy's chosen option C (D-316 on main): a 1.618 : 1 settings list beside a
live preview, reached from the lobby by the leader. DATA-002 (TV-only persisted
preferences), PERF-002 (detail choice / no recurring settings work), PLAT-006
(leader controls). Shared sound controls retain PLAT-036 behaviour.

## Acceptance

- Production lobby and leader phone expose Settings without a development query.
  Non-leaders cannot open or change TV preferences; losing leadership closes it.
- Only Detail level (Auto / Full / Lower), Music and Effects persist on this TV.
  Storage records and measurements never travel to phones or the pairing server.
- Option C retains the golden split and illustrative table. Full / Lower change
  decoration; Auto shows the last matching TV measurement when available and says
  that checks happen per game. This does not claim an illustrative thumbnail is a
  full/half game atlas or an actual frame-cadence preview.
- Meter tracks and fills use UI tokens and expose labelled numeric meter values.
  Heading/subtitle spacing is 21 px on the design canvas (scaled with the TV).
- Settings adds zero recurring callbacks or work per gameplay frame.

## Implementation

`apps/web/src/settings-screen.tsx` and `.css` replace the development options
module. A/B and the layout query are removed. The production host registers the
existing authenticated settings command route; the phone remote remains gated on
connected current leadership and the lobby. The host independently checks sender,
leadership and phase. Keyboard events within Settings do not reach lobby shortcuts.
Native buttons/select support Tab, Enter/Space and select keys; Escape returns.

The bars use panel-from tracks and panel-ink fills (including dark theme contexts),
with visible percentages. The preview's supporting copy uses the 21 px type token
to keep the last measured Auto result legible within the existing card. Auto only
shows a stored result when UA hash, screen dimensions and DPR still match; it is
explicitly a **last** result, not a fresh refresh-rate probe. Preparation still
validates cadence and each game's cache before reuse.

Part A from round 1 is retained: the versioned host record migrates detail-only v1
and imports legacy sound levels; blocked/future storage is tolerated. First-round
preparation uses the separate idle cadence probe and refresh-aware v3 cache. The
workload remains 1,000 ms, timeout 1,400 ms, five warm-up callbacks. Explicit Full /
Lower bypasses probing; Lower awaits half-resolution resources before Start.
No preference was added, no dependency or contract changed.

## UAT and DOM tests (integrator)

No browser was launched in round 2. Existing options evidence was present before
this round and is preserved; it is not evidence of the production changes.

With the assigned dev stack running:

```sh
KAKI_PORT_WEB=5210 KAKI_PORT_SIGNAL=5211 KAKI_PORT_UAT=5212 pnpm dev
node tools/design/c13-settings-options.mjs
VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/web/src/settings-screen.dom.test.ts
```

The reworked capture script visits `/host`, joins a real local keyboard seat and
captures only C at 1920×1080 and 1280×720, Default and Changed (Lower / music 50 /
effects 65). Four PNGs plus an index and capture metadata go under
`uat/evidence/C-13b-settings-screen/production/`. Inspect all four for fit, focus,
contrast and heading clearance. The DOM test covers both sizes in light console
and dark Rabakz theme contexts, blocked non-leader opening, leadership loss,
Enter/Space/select/Escape operation, both initial meter values and an edited value,
Full / Lower preview, known Auto result, and heading/subtitle bounding-box clearance.

Also run `apps/web/src/host-keyboard.dom.test.ts` and
`apps/web/src/detail-preparation.dom.test.ts` as regression checks. Exercise two real
phones: only the leader can open/navigate/change; transfer leadership and repeat.
Reload to check persistence, prepare each game's first round to check Auto and
half-resource loading, and inspect normal/reduced motion. Real-TV PERF-002 remains
an integrator check on a quiet machine.

## Cost against PERFORMANCE.md

`tools/design/c13b-settings-cost.mjs` builds HEAD
and current production sources in memory without source/output mutation, counting
minified emitted files and public shell files with per-file gzip. Manifest-named
round full/half atlases are excluded as in PERF-022; their manifest and other public
assets are counted. No assets changed. Run from the repository root.

| Production build | Minified shell raw bytes | Shell gzip bytes |
| --- | ---: | ---: |
| Round 1 HEAD | 3,273,523 | 968,563 |
| Production C | 3,280,771 | 970,711 |
| Added | 7,248 | 2,148 |

PERF-022 budget: **1,500,000 bytes**; remaining headroom **529,289 gzip bytes**.
Both builds include identical public shell assets (186 raw / 146 gzip bytes).
The measured emitted closure excludes round atlases; no texture-memory cost is
added. This replaces round 1's zero-production-visual-byte claim: C now ships.

Settings has **0 recurring callbacks / 0 added work per frame**: only event-driven
renders and the token 233 ms CSS opacity entrance. No rAF, interval, polling,
renderer or gameplay textures are introduced. Actual browser layout/paint time,
input delay and real-TV PERF-002 frame times are not assessed by byte measurement.

## Checks

All check commands use a 900-second process-group timeout and
`VITEST_MAX_WORKERS=2`. No browsers, installs or commits.

- Scoped Vitest (the exact exclusions requested): **114 files passed, 1 failed;
  1,770 tests passed, 1 failed, 1 skipped (1,772 total)**. The sole failure is
  `packages/platform/src/room/invariants.test.ts`, PLAT-003 deterministic builds
  and golden hash, which exceeded its existing 5,000 ms test timeout (5,103 ms).
  A separate retry with `host-settings.test.ts` reproduced the same timeout
  (5,220 ms); the five host-settings tests passed. No timeout was loosened and no
  room code was changed (outside this lane).
- `pnpm exec tsc -b tsconfig.build.json`: passed, including final recheck.
- ESLint: **8 changed TS/TSX/script files passed; 0 errors / 0 warnings**.
- `pnpm lint:design`: **passed; 591 files scanned**.
- Production byte comparison: passed, two in-memory builds, numbers above.

Typecheck/lint first exposed script typing and optional-chain style issues, which
were fixed. Final results above supersede those attempts. No 900-second timeout
fired. Full verify and browser suites were not run, per the explicit brief.

## Close-out

Production C and its unit/DOM coverage implement DATA-002 / PERF-002 / PLAT-006 in
the authorised web lane. Capture and byte-measurement scripts are in tools/design.
No visual inspection, DOM pass, TV performance pass or independent review is
claimed. No shared trackers, contracts, lockfile or assets were edited.

## Requests

Integrator: run and inspect production stills and DOM tests above, exercise real
leader phones and real-TV performance, then review and integrate. Record D-316 and
tracker updates in the integration lane. No budget or contract change requested.
