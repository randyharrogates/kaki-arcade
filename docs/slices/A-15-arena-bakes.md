# A-15 — versus arena bakes

> **Current state:** see "Integrator close-out (HEAD)" at the end. Earlier sections are kept as history; where they disagree with that close-out (gold board, UI-token hashing, tutorial preload in versus, pending renders and screenshots, missing renders README), the close-out supersedes them.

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

DOM test authored in round 3 and subsequently run by the integrator:
`games/tabao-rush/host/arena-bakes.dom.test.ts`,
“TR-052/TR-057/TR-058 shows each packed arena beneath the versus HUD at both details”.
It serves production modules with Vite, mounts real Pixi and packed assets, checks
the selected bake request and readiness, and saves six 1920×1080 review screenshots
only when `KAKI_EVIDENCE_DIR` names a folder. Round 4 loads the UI tokens and
sets the round to play before creating the screen. Assertions remain active without
captures. Codex has not run the DOM test; the integrator ran the earlier fixture.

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
The integrator confirms that the renders README exists and was looked at during
review 1. It is not present in this worktree; Codex claims no independent visual
review. Earlier pick-phase captures do not establish play-phase acceptance.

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


## Round-4 Close-out (TR-052, TR-058; D-292, D-360) — superseded by the integrator close-out below

Review-1 fixes replace the standing gold board with a flat gold counter plaque,
move pantry shelves towards the counter front to clear the plaque above, use a
steel sabo accent, and clean arena backgrounds through the existing pipeline
function after rendering. A Blender-free screen-box test projects all twist
props with the bake camera plus the versus camera offset and checks no plaque
covers more than half a prop. All three arenas enter the D-292 floor-band check
at crop (400, 400, 700, 500). Arena freshness has no exemption and arena jobs no
longer hash colour.ts. Versus preloading excludes the tutorial bake and anchors.

The integrator ran the prior DOM fixture and reviewed the renders README. Updated
play screenshots remain pending the integrator's run with
`KAKI_EVIDENCE_DIR=uat/evidence/A-15-arena-bakes/play/`; the integrator will inspect
them and write `play/REPORT.md`. Visual acceptance remains pending the new renders
and that play evidence. Codex ran no git, Blender, render, production packing or
DOM test and made no commit. Targeted check logs are in `round-4/` under the
slice evidence folder.

Debt: arena_props.build copies material treatments and counter-surround code from
levels.build. Share a helper when the co-op bakes are next deliberately refreshed;
a co-op visual change currently does not automatically reach arena geometry.

## Requests (round 4; all done — see the integrator close-out)

Integrator: render the three changed arena jobs, pack, run the updated DOM test
into `uat/evidence/A-15-arena-bakes/play/`, inspect all six captures and write its
REPORT.md. Recheck freshness after rendering. Arena-3 hatch columns remain T-14a
rules work; no level JSON was changed. Shared trackers remain integrator-owned.

Round-4 checks: 42 host tests, the screen-box test, three existing arena geometry
tests and five level-pipeline tests passed. Typecheck, changed-file ESLint and
design lint passed. Cook-body has eight passes and one expected failure:
`test_retired_jobs_and_stamp_changes` finds arena 1's content stamp differs.
A read-only check confirms all three arena jobs await re-rendering. Logs and
exact commands are in `uat/evidence/A-15-arena-bakes/round-4/README.md`.


## Integrator close-out (HEAD) — TR-052, TR-058; D-292, D-331, D-360, D-365

- **Renders:** the integrator re-rendered all three arenas at f29c461a. `python3 tools/assets/pipeline.py --check-stale` reports every job fresh, and the pack passes PERF-023/024. A Python error under `blender -P` exits 0, which once let a failed bake be stamped. `arena_props.py` now exits non-zero on any error, and runs the D-331 cleaning through `KAKI_PIPELINE_PYTHON` or `python3` on PATH, which must be the pipeline's pinned Pillow interpreter (22b24bb9; see ART-PIPELINE). Alpha outside the contact bounds is 0 in all three bakes.
- **Arena twist props:** the arena-1 gold-order prop is a flat gold plaque on the counter top, visible between the "Plates" and "Gold order" labels. The sabo hatches have a steel and ink accent. `tools/assets/test_arena_plaques.py` asserts that the union of all plaques covers at most half of each twist prop's projected box (renamed from `test_arena_props.py`, so it no longer shadows `tools/blender/test_arena_props.py`).
- **Hash inputs:** `packages/ui/src/colour.ts` is no longer an arena hash input. `teamColours` lives in the arena JSON.
- **Preload:** versus rounds do not fetch or decode the tutorial bake. Each arena round loads only its own bake.
- **Packed budgets at HEAD** (from `assets/dist/manifest.json`, all within PERF-023/024):
  - arena 1: 4,320,048 B full, 2,801,698 B half;
  - arena 2: 4,323,493 B full;
  - arena 3: 4,313,629 B full.
- **Checks:**
  - `cd tools/assets && python3 -m unittest test_arena_plaques test_cook_body test_level_pipeline` → OK, with freshness now covering the arenas and the D-292 floor band covering the arenas with crop 400 400 700 500;
  - `tools/blender/test_arena_props.py` → OK;
  - `games/tabao-rush/host/arena-bakes.dom.test.ts` passes, run by the integrator.
- **Evidence:** `uat/evidence/A-15-arena-bakes/play/`. These are six play-phase screenshots at full and half detail, and the integrator looked at each one (REPORT.md). `renders/` holds the round-1 bare renders and is superseded.
- **Hatch columns:** arena 3's hatches sit against the centre counter, one on each side, and are accepted as built (D-365).
- **Debt:** `arena_props.build` copies about 90 lines of `levels.build`. Every Blender script still catches `BaseException`. Other Blender scripts still exit 0 on a Python error; the pipeline-wide `--python-exit-code 1` fix waits for the next co-op re-render, because `pipeline.py` is a hash input of every level job.
