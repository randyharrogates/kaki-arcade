# A-06b — co-op bakes, round 1

TR-050, TR-051, TR-057, PERF-024; D-281, D-331; OQ-060, OQ-061.

The level builder uses A-05 geometry through `levels.bake_geometry`, a
bake-only variant. `station_geometry.py` is byte-identical to main. Only the plates in plating, dish-rack and return-counter disappear;
the default station geometry and all other fixture parts retain their appearance.
The backdrop slab is replaced by a shadow catcher at the floor slab's underside
(z=-0.12), and the render uses transparent film. Floor, walls, counters and
station roots retain their original projection.

Packing all level-background sets now keeps RGBA, crops to nonzero alpha bounds
(including alpha=1 shadows), rounds the bounds outward to even pixels, and keeps
1920×1080 sourceSize and full-canvas trim offsets. Half pages use premultiplied
BOX reduction. Empty images fail; legacy opaque images remain compatible.
T-20 already scales trim coordinates at load and positions the background with
them, so no host change is needed. Source PNGs remain 1920×1080 for anchors;
the decoded WebP pages shrink. Synthetic tests prove metadata, alpha and exact
reconstruction before encoding; they do not establish new rendered bounds.

Existing pipeline.levels.json already registers both levels and all three looks,
and hashes cover level JSON, levels.py, station_geometry.py, kalib.py and job
arguments. No configuration rewrite is needed. The hash tests now also mutate
arguments. Station sprite geometry and fingerprints remain unchanged; station
atlases do not need re-rendering for this slice.

## Test-kitchen tile 45 — round 2

Leave tile 45 unchanged in round 1b. The `plating-extra` source correction arrives
with T-11 on main; round 2 must incorporate it and check the resulting anchors.
No catalogue or generated anchor files were hand-edited.

## Render and pack handoff

Run sequentially from the repo root:

```sh
node tools/assets/export_levels.mjs
python3 tools/assets/pipeline.py --render --only level-kopitiam-first-shift-terrazzo --no-pack
python3 tools/assets/pipeline.py --render --only level-zi-char-test-kitchen-terrazzo --no-pack
python3 tools/assets/pipeline.py
```

These two jobs produce the shipped Terrazzo backgrounds, anchors and collision.
For complete alternative-look freshness, repeat the render commands with `tile`
and `golden` in place of `terrazzo` (four additional jobs). Refresh stale station
jobs too, then run `python3 tools/assets/pipeline.py --check-stale`.
Budget roughly 1–5 minutes per 32-sample 1080p render on the configured Metal GPU
(each job has an existing 600-second timeout); packing roughly 1–3 minutes for
the whole catalogue. These are planning estimates, not timings from this round.

## PERF-024

Level-one background baseline: full 1920×1080×4 = **8,294,400 bytes**;
half 960×540×4 = **2,073,600 bytes**. New exact costs require rendered alpha
bounds: full = `4*W*H`, half = `W*H` with even W/H. A planning example of
1440×800 gives **4,608,000 full / 1,152,000 half**, saving **3,686,400 /
921,600 bytes** (44.4%). D-331's approximately 3.8 MB full saving is plausible,
but no precise post-render value is claimed. The integrator should record the
packed level-one atlas width, height and gpuBytes at both details after rendering.

## Acceptance and UAT

Integrator: inspect both levels and every regenerated look, transparent margins
on the console dot backdrop, contact shadows, empty Plate station/racks/return
counter, stocked and emptied runtime items, alignment of every station anchor,
HUD clearance, and full/half TV quality. Recheck the empty-floor measurement for
Terrazzo/Golden. Inspect test-kitchen tile 45's corrected station in round 2 after T-11.
No new visual or performance acceptance is claimed here.

## Checks (round 1b)

- Vitest `tools/assets games/tabao-rush/host --exclude '**/*.dom.test.ts'`:
  **85 passed, 16 files**, 62.00 s, including station fingerprints and all 127
  asset Python tests (including level pipeline/hash and background-trim tests).
- Python `test_levels.py`: **5 passed**; `test_station_geometry.py`: **8 passed**.
- `pnpm exec tsc -b tsconfig.build.json`: **passed**.
- ESLint `tools/assets/background-trim.test.ts --max-warnings 0`: **passed**.
- `node tools/assets/export_levels.mjs --check`: **passed**.
- `git diff --exit-code main -- tools/blender/station_geometry.py`: **passed**.

Station source is byte-identical to main. The cook
freshness test now permits level bakes to await integrator rendering, as cook
jobs already do; unchanged station sprite fingerprints remain strictly checked.
Level input/argument hash mutation tests remain enabled. The initial run raced
station restoration; the next run confirmed station fingerprints pass and found
only expected level-bake staleness before this test scoping correction.

Commands run sequentially with a 900-second timeout each and
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

## Close-out

Script and packing implementation prepared; renders and real decoded-byte
measurements are intentionally deferred to the integrator. No Blender, production
assets build, render, browser/DOM test, dependency install, network or commit run.

## Requests

In round 2 incorporate T-11’s tile-45 correction. Render the level jobs above,
record measured decoded savings, inspect every output,
and obtain integrator review before acceptance.

## Round 2 — bounded contact shadow (TR-051, PERF-024; D-331)

Inspected the integrator's `l1-on-cream.png` and alpha×8 reference: the receiver
produces long wall shadows, distant blobs and frame-wide low alpha noise.
The integrator's modified background and stamp are left untouched.

`levels.kitchen_bounds` derives a conservative rectangle from the same camera
projection as the anchors, including the slab underside, walls and tallest body.
`contact_bounds` expands by at most 21 px, rounding inward to even edges.
The post-process zeros all RGBA outside that rectangle and alpha below **8/255**.
Exterior shadow alpha is capped by `64 * (1-distance/21)^2`, rounded to an integer,
then thresholded. This softens only the receiver/contact shadow, preserving
interior geometry, surface RGB and the shared daylight lighting. It is idempotent,
so render completion and packing can both enforce it safely. No light settings
inside the kitchen are changed. Packing uses the deterministic band bounds even
when the faded edge is transparent; it never derives trim from noisy alpha.
All six level render jobs hash pipeline.py as an additional post-process input.

Level 1 kitchen envelope: `[300,128,1620,834]` (exclusive right/bottom).
Band envelope: `[280,108,1640,854]`; frame trim `[280,108]`, size `1360×746`.
Full decoded: **4,058,240 bytes**, saving **4,236,160** (51.1%) against 8,294,400.
Half decoded: **1,014,560 bytes** (`680×373`), saving **1,059,040** against 2,073,600.
These are deterministic packing costs, not a new rendered measurement.

The render-free regression supplies frame-wide alpha=7 noise, alpha=4 inside,
and a distant alpha=128 blob, checks every pixel outside the band is exactly
RGBA zero, asserts cleanup idempotence and tests actual full/half WebP packing,
trim and decoded-byte metadata. A separate test pins the level-one anchor bounds
and verifies the exterior shadow fades while the kitchen interior is unchanged.

### Close-out

No Blender/render, production packing, browser/DOM test, install, network or
commit. `station_geometry.py` remains byte-identical to main. Existing render and
pack handoff commands above still apply; the observed level-one render took the
integrator 40 seconds. Synthetic packing writes only temporary test directories.

### Requests

Integrator: re-render and inspect short contact shadows and the transparent band
on cream; the receiver softness is implemented in post-processing so interior
lighting is preserved. Visual acceptance remains with the integrator.

### Round 2 checks

- Targeted Vitest (tools/assets + host, DOM excluded): **85 passed / 16 files**, 41.09 s.
- Blender-free `test_levels.py`: **5 passed**.
- `test_level_pipeline.py` after the final assertion update: **5 passed**, 2.75 s.
  The old board-preview encoded-size comparison assumed an opaque untrimmed image;
  it now checks decoded savings against the full-frame board-preview baseline.
- `pnpm exec tsc -b tsconfig.build.json`: **passed**.
- `node tools/assets/export_levels.mjs --check`: **passed**.
- `git diff --check` and station_geometry.py comparison with main: **passed**.
- ESLint: **not applicable** to the changed Python/JSON files; invocation returned
  only ignored/unconfigured-file warnings (no lint errors).

Checks ran sequentially with the round-1 environment limits. No `pnpm verify`
was run: the explicit brief prescribes the targeted checks and excludes DOM tests.
