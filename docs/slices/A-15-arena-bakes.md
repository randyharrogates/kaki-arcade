# A-15 — versus arena bakes, round 3

TR-052, TR-057, TR-051, TR-058, PERF-023, PERF-024; D-347, D-281,
D-331, D-358. Prepare the three catalogue arenas for integrator rendering.

The exporter executes ARENAS alongside the co-op catalogue. Arena sources retain
15×6 collision, stations, spawns, kitchens and declared twist tiles; teamColours
come directly from packages/ui TEAM_THEMES (red #D9483B, blue #2F7FD6).
The three Terrazzo jobs/sets/rounds inherit tabao-rush assets, hash the source,
arena_props.py, levels.py, station_geometry.py, kalib.py, pipeline post-processing, UI tokens and
arguments, and declare background/anchor/collision outputs. Duplicate partial
hash inputs were removed. The existing packer already supports these jobs.

The builder reuses venue floors, station bodies, transparent film, empty racks
and Plate/return-counter fixtures, and bounded contact shadows. Only arena
walls/counter trim use team colours; the shared middle column retains venue trim.
Bake-only shelf, gold board, steel trade hatch and marked sabo hatch occupy exactly
the declared twist tiles. No existing fixture geometry or palette changed.
Arena-only geometry, team trim and the bake entry point now live in arena_props.py.
Both levels.py and station_geometry.py are restored byte-for-byte from main.
All pre-existing level job definitions match main, and none imports or hashes
arena_props.py. Existing render stamps were not rewritten.

Host preload now resolves all three arena definitions, validates matching station
anchors and decodes only the selected arena background (plus tutorial if available).
Full/half synthetic preload tests cover all three arenas and exclude other bakes.
The existing screen uses matchingBake, trim offsets and pre-uploaded textures.

## T-14b integration handoff

TV wiring deliberately waits for T-14b to merge first. Keep the assets.ts preload
and its full/half arena tests. Historical round-2 boundary: no versus-model.ts or screen.ts changes until T-14b merges. Round 3 now integrates the screen (see below).
After T-14b merges, resolve the selected definition with
`roundLevel({ levelId: view.roundLevelId, versus: true })` (or its versus model's
already resolved `Level`). For arena-1, arena-2 and arena-3, call
`matchingBake(level, assets.levelBackgrounds, assets.stationAnchors)` from
`host/bake.ts`; its `set` is respectively `tabao-rush-level-arena-1`,
`tabao-rush-level-arena-2`, `tabao-rush-level-arena-3`.

Before readiness, get `packed = assets.frames.get(baked.set)`, use
`packed.texture` for the kitchen background and include that texture in
`app.renderer.prepare.upload(...)`. When drawing, call
`background.scale.set(assets.divisor)` and
`background.position.set(packed.frame.trim[0], packed.frame.trim[1])`.
Trim offsets use logical full-resolution coordinates at both details: expected
[40,108], with divisor 1 for full and 2 for half. Read the packed trim values
rather than hardcoding the expected offsets. Keep the normal 1920×1080 scene
projection and station anchors; do not add the trim offset to cooks or stations.
`matchingBake` validates the station identities/tiles before omitting their
runtime static bodies. T-14b owns choosing this versus level and drawing it.

## Render and pack handoff

Run sequentially from the repository root, after T-14b integration:

```sh
node tools/assets/export_levels.mjs --check
python3 tools/assets/pipeline.py --render --only level-arena-1-terrazzo --no-pack
python3 tools/assets/pipeline.py --render --only level-arena-2-terrazzo --no-pack
python3 tools/assets/pipeline.py --render --only level-arena-3-terrazzo --no-pack
python3 tools/assets/pipeline.py
python3 tools/assets/pipeline.py --check-stale
```

Expected planning time: 1–5 minutes per 32-sample 1080p job, each with a
600-second timeout; whole-catalogue packing roughly 1–3 minutes. These are
estimates inherited from A-06b, not measurements from this round.

## Expected bytes

Each arena's kitchen bounds are [60,128,1860,834]; the deterministic contact
bounds are [40,108,1880,854], giving trim [40,108], full 1840×746 and half
920×373. Each background therefore decodes to **5,490,560 full / 1,372,640
half bytes**, with a 1920×1080 logical source canvas.

The current generated manifest's shared tabao-rush round is **60,377,424 full /
17,356,884 half decoded bytes**. Adding one arena yields **65,867,984 full /
18,729,524 half bytes per arena round**, below PERF-024's 256,000,000 bytes.
This is a planning total based on the existing shared assets; rendered packing
must confirm it, and runtime-generated HUD/tutorial textures are additional.

The existing shared round transfers **4,168,432 full / 2,739,946 half bytes**.
Under PERF-023's 8,000,000-byte cap, this leaves **3,831,568 full / 5,260,054
half bytes** for the arena WebP, sidecars and added manifest cost. Encoded WebP
size cannot be calculated before rendering; no transfer pass is claimed.
Production packing enforces the actual round budgets at both details.

## Acceptance and UAT

Integrator: inspect every arena at full/half detail, team trim on both kitchens,
all declared twist props and their readability, empty plates/racks, bounded
contact shadow and console backdrop, anchor alignment, unchanged cook scale,
HUD clearance and venue floor contrast (clear-crop greyscale standard deviation
3–9). Record rendered transfer/decoded totals and complete T-14b screen wiring.
No browser, DOM or visual acceptance was performed in this round.

## Round-1 checks (historical)

Logs: `uat/evidence/A-15-arena-bakes/round-1/`. Each check ran alone with a
900-second subprocess timeout and VITEST_MAX_WORKERS=2 /
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. No DOM/browser tests.

- Named Vitest files: level-export, pipeline, background-trim, host assets,
  baked-background, screen, and levels/levels: 123 passed / one pipeline-wrapper
  failure (124 tests, seven files, 67.22 s).
- Initial pipeline wrapper ran 132 Python asset tests, with three failures:
  stale station-chop stamp and two outdated arena-sensitive catalogue counts.
  Counts corrected in test_level_select.py (11 background fixtures, still eight
  co-op previews) and test_trolley.py (16 level jobs). Each corrected file then
  passed its two Python tests.
- Blender-free test_levels.py: eight passed.
- test_station_geometry.py: nine passed after lifting pantry shelf posts by
  0.02 tiles to keep their bottoms above the counter top. The initial clearance
  test caught a 0.67-tile post bottom against its 0.675 minimum.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint changed JS/TS files with --max-warnings 0: passed.
- `node tools/assets/export_levels.mjs --check`: passed.
- Design lint: passed (686 files scanned).
- Final pipeline wrapper rerun after count fixes: six Vitest tests passed, one
  wrapper failed (51.42 s). Its 132 Python asset tests had 131 passes and only
  the unchanged freshness assertion failed: station-chop content stamp differs.
  No catalogue/count or packing regression remains in this run.

## Round-2 checks

Evidence: `uat/evidence/A-15-arena-bakes/round-2/`.
`stale.txt`: all 54 pre-existing jobs fresh; only level-arena-1-terrazzo,
level-arena-2-terrazzo and level-arena-3-terrazzo stale (missing background.png).
`main-comparison.txt`: byte-identical shared Python files and unchanged existing
level job definitions. No existing fingerprint or stamp changed.

Moved arena geometry/trim/budget tests into test_arena_props.py and added a
job isolation/dependency test. Blender-free discovery: 53 tests passed.
Asset test counts now include both bake entry points. The existing freshness
assertion still covers every existing job, with an explicit exception only for
the three new named arena jobs awaiting rendering.

Initial targeted Vitest: 122 passed, two failed (old script expectation and
Python wrapper). The first wrapper also caught the two script-filter counts.
After those fixes, level-export passed; a wrapper already running still held
the old freshness test in memory. Final pipeline wrapper: all seven Vitest tests passed, including all 132
Python asset tests and its Blender-free checks; no stale-fingerprint failure.
A synthetic arena-module mutation changed only the three arena job hashes
(`hash-isolation.txt`). Final read-only freshness check still reports 54 fresh
and only the three new arena jobs stale (expected exit 1 for absent outputs). Typecheck, changed-file ESLint, design lint and source
export check passed. No browser/DOM tests or full workspace suite ran.

## Close-out

Render-free implementation prepared within the authorised lane. No git command,
Blender, render, pnpm assets, production pack, dependency install or network call.
No assets/dist or shared tracker edits. End-to-end TV acceptance remains blocked
pending T-14b wiring and integrator rendering/review.

## Requests

Integrator: merge T-14b first and apply the TV handoff above, then render only the
three new arena jobs, pack and inspect the outputs before acceptance. Existing
jobs are fresh and need no refresh. Record actual transfer/decoded totals.


## Round-3 TV integration (TR-052, TR-057, TR-058; D-347)

T-14b is present. Its screen already resolves roundLevel with versus=true,
uses matchingBake, applies packed logical trim and assets.divisor, and uploads
textures before readiness. Retained that path and the versus camera translation
(versusProjectY(0,height) minus co-op projectY(0,height)); station and cook
coordinates do not receive the trim offset. Co-op behaviour is unchanged.

Versus now requires the selected arena bake and matching station anchors immediately
after preload, before creating the renderer. Missing/invalid arena data destroys
loaded assets and rejects readiness rather than drawing the placeholder tile floor.
The existing generated tutorial/co-op fallback remains available.

screen.test.ts mounts all three arenas at full and half detail using the real
packed manifest/anchor sidecars. It checks selected preload arguments, texture,
trim, scale, upload before return, no generated arena floor, all station identities
and projected anchors (within 2 px), no subsequent preload on update, and rejection
before renderer allocation for invalid anchors. Existing assets tests retain all
six arena preload cases. The PERF-001 reachable hot-path scanner passes.

New, deliberately **unrun** DOM test:
`games/tabao-rush/host/arena-bakes.dom.test.ts`,
“TR-052/TR-057/TR-058 shows each packed arena beneath the versus HUD at both details”.
It serves production modules with Vite, mounts real Pixi and packed assets, checks
the selected bake request and readiness, and saves six 1920×1080 review screenshots
to `/tmp/A-15-arena-{1,2,3}-{full,half}.png`. It is a visual review aid, not a claim
of browser acceptance or pixel comparison. No browser or DOM test was run.

### Packed per-round budgets

Read directly from assets/dist/manifest.json rounds[arena].totals. All values
are bytes; transfer includes the manifest's round accounting. Decoded totals
are packed RGBA assets; runtime HUD/tutorial textures remain additional and
are measured separately by screen.ts's deduplicated uploadedTextureBytes.

| Arena | Full transfer | Half transfer | Full decoded | Half decoded |
|---|---:|---:|---:|---:|
| arena-1 | 4,317,874 | 2,802,210 | 65,867,984 | 18,729,524 |
| arena-2 | 4,323,319 | 2,803,037 | 65,867,984 | 18,729,524 |
| arena-3 | 4,314,063 | 2,800,009 | 65,867,984 | 18,729,524 |

Every packed round passes PERF-023 (≤8,000,000) and PERF-024 (≤256,000,000).
The referenced `uat/evidence/A-15-arena-bakes/renders/README.md` and its directory
are absent in this checkout; no rendered PNG visual review is claimed here.

### Round-3 checks

All commands use PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and
VITEST_MAX_WORKERS=2. No installs, git, rendering, packing, browser/DOM execution,
or full workspace suite.

Named targeted run (assets.test.ts, screen.test.ts, versus-model.test.ts,
text.test.ts), real output:

```text
 Test Files  4 passed (4)
      Tests  66 passed (66)
   Start at  14:53:14
   Duration  5.55s (transform 542ms, setup 0ms, import 1.06s, tests 5.75s, environment 0ms)
```

After moving the invalid-bake rejection before renderer creation and adding its
assertions, only the affected screen suite was rerun:

```text
 Test Files  1 passed (1)
      Tests  22 passed (22)
   Start at  14:54:28
   Duration  4.30s (transform 365ms, setup 0ms, import 486ms, tests 3.73s, environment 0ms)
```

Initial checks caught an unavailable root Vite type import, an inline HTML
spacing-lint false positive, and test typing/lint issues; corrected locally.

## Round-3 Close-out

TV integration and non-browser coverage complete in the host lane. Assets and
co-op drawing remain unchanged. No git command or commit was made, as requested.

## Round-3 Requests

Integrator: run the named DOM test in the batch UAT layer, inspect its six images
for arena/HUD alignment and clearance, and supply or locate the missing rendered
review evidence before visual acceptance. Update shared trackers after review.

Final `pnpm exec tsc -b tsconfig.build.json`: exit 0, stdout/stderr empty.
Final changed-file ESLint command (real result: exit 0, stdout/stderr empty):

```sh
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 pnpm exec eslint games/tabao-rush/host/screen.ts games/tabao-rush/host/screen.test.ts games/tabao-rush/host/arena-bakes.dom.test.ts --max-warnings 0
```

Design lint real output (exit 0):

```text
$ node tools/lint_design.mjs
design lint passed: 694 file(s) scanned
```
