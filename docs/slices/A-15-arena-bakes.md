# A-15 — versus arena bakes, round 1

TR-052, TR-057, TR-051, TR-058, PERF-023, PERF-024; D-347, D-281,
D-331, D-358. Prepare the three catalogue arenas for integrator rendering.

The exporter executes ARENAS alongside the co-op catalogue. Arena sources retain
15×6 collision, stations, spawns, kitchens and declared twist tiles; teamColours
come directly from packages/ui TEAM_THEMES (red #D9483B, blue #2F7FD6).
The three Terrazzo jobs/sets/rounds inherit tabao-rush assets, hash the source,
levels.py, station_geometry.py, kalib.py, pipeline post-processing, UI tokens and
arguments, and declare background/anchor/collision outputs. Duplicate partial
hash inputs were removed. The existing packer already supports these jobs.

The builder reuses venue floors, station bodies, transparent film, empty racks
and Plate/return-counter fixtures, and bounded contact shadows. Only arena
walls/counter trim use team colours; the shared middle column retains venue trim.
Bake-only shelf, gold board, steel trade hatch and marked sabo hatch occupy exactly
the declared twist tiles. No existing fixture geometry or palette changed.
Because station_geometry.py is hashed as a whole, adding a function also makes
station render stamps stale despite unchanged existing geometry. Do not rewrite
stamps to conceal this; integrator must resolve freshness before final packing.

Host preload now resolves all three arena definitions, validates matching station
anchors and decodes only the selected arena background (plus tutorial if available).
Full/half synthetic preload tests cover all three arenas and exclude other bakes.
The existing screen uses matchingBake, trim offsets and pre-uploaded textures.

## Integration blocker

The brief names host/versus-model.ts, but that file is absent in this worktree.
Also screen.ts resolves a populated roundLevelId with roundLevel({levelId}),
which rejects arena IDs without versus:true. The permitted host lane is assets
lookup and its tests only. This screen fix needs integrator ownership or explicit
lane expansion; assets lookup alone cannot establish end-to-end versus drawing.
No versus screen or HUD acceptance is claimed.

## Render and pack handoff

Run sequentially from the repository root, after resolving existing stale jobs:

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
3–9). Record rendered transfer/decoded totals and resolve the screen blocker.
No browser, DOM or visual acceptance was performed in this round.

## Checks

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

Freshness assertions remain unchanged; their stale-job failure is expected under
the explicit prohibition on rendering. Full pnpm verify was not run because the
brief prescribes targeted checks and excludes DOM tests.

## Close-out

Render-free implementation prepared within the authorised lane. No git command,
Blender, render, pnpm assets, production pack, dependency install or network call.
No assets/dist or shared tracker edits. End-to-end TV acceptance remains blocked
by the screen integration issue above and integrator rendering/review.

## Requests

Integrator: own the small screen arena-resolution fix, reconcile the absent
versus-model.ts with T-14b, refresh stale jobs and render/inspect every output
before acceptance. Keep original fixture appearance unchanged when refreshing.
