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

## Round 3 — all co-op render jobs (TR-050, TR-051, TR-057, PERF-023/024)

D-281, D-292, D-331. Ran `node tools/assets/export_levels.mjs`; all nine
sources already matched the merged catalogue, including test-kitchen tile 45
(`id: plating-extra`, `kind: plating`). No generated source diff was needed.

The seven remaining co-op levels each have one Terrazzo render job, shipped
background set, round with anchors/collision sidecars extending `tabao-rush`,
and generated-source declaration. Round keys equal catalogue IDs, as used by
`roundLevelId`, host preload and the manifest's `levelBackgrounds` lookup.
The two existing levels retain their alternative jobs; no new alternatives
are registered. All jobs retain source/script/geometry/kalib/argument hashes
and the pipeline post-processing input.

Venue floors use the same single Terrazzo treatment and unchanged chip settings:
kopitiam **#EFEAE2**, hawker centre **#E2E6DF** (muted jade-grey from the
steel/jade family), pasar malam **#E9DFD5** (pale warm wood family), zi char
**#E6DCC3**. Only the latter two new venue selections change; no shared palette,
station body, lighting or other look settings change. Rendered contrast and
D-292 floor-band measurements remain for integrator review, using clear crops
for the new footprints.

Levels 4, 6 and 8 have floor collision and no station anchor on every trolley
path tile. The builder consequently draws only the common floor slab there;
the runtime TV owns the trolley. A catalogue-driven test checks every path.
Projection/collision tests now exercise all nine source definitions without
requiring unrendered sidecars. The test-kitchen anchor test pins tile 45.
The set/round test enforces one shipped Terrazzo background per catalogue level
plus the test kitchen, exact round keys/sidecar paths and all source declarations.

The temporary `levels.py` exemption is **gone** from
`test_retired_jobs_and_stamp_changes`. Integrator rendering must precede that
check. Cook exemptions are unchanged. `station_geometry.py` is byte-identical
to main.

### Exact render and pack commands

From the repository root, render every shipped job sequentially:

```sh
node tools/assets/export_levels.mjs
for level in \
  kopitiam-first-shift kopitiam-coffee-break \
  hawker-wok-line hawker-satay-supper \
  pasar-laksa-lane pasar-rojak-night \
  zi-char-toast-shift zi-char-full-house zi-char-test-kitchen
do
  python3 tools/assets/pipeline.py --render --only "level-${level}-terrazzo" --no-pack || exit 1
done
```

All four retained alternative jobs also hash the changed builder, so refresh
these before the global freshness check (no new-level alternatives):

```sh
for level in kopitiam-first-shift zi-char-test-kitchen
do
  for look in tile golden
  do
    python3 tools/assets/pipeline.py --render --only "level-${level}-${look}" --no-pack || exit 1
  done
done
python3 tools/assets/pipeline.py
python3 tools/assets/pipeline.py --check-stale
```

Packing is the bare `python3 tools/assets/pipeline.py` command above. Budget
roughly 1–5 minutes/job (600-second timeout); level 1 previously took the
integrator 40 seconds. No new render timing or decoded-size claim is made.

### Round 3 checks

Checks ran sequentially, each below 15 minutes, with
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` for pnpm checks.

- Targeted Vitest `tools/assets games/tabao-rush/host`, DOM excluded:
  **104 passed, 1 expected freshness failure / 17 files**, 39.74 s.
  `pipeline.test.ts` → `packs, reconstructs, downsamples, checks budgets and validates manifests`
  wraps 128 Python asset tests: the only failure is
  `test_cook_body.CookDecisionJobTests.test_retired_jobs_and_stamp_changes`,
  first reporting `level-kopitiam-first-shift-terrazzo: content stamp differs`.
- Blender-free `test_levels.py`: **7 passed** (including final projection/collision assertions).
- `pnpm exec tsc -b tsconfig.build.json`: **passed**.
- ESLint changed TypeScript: **passed** after replacing a non-null assertion
  with an explicit missing-set guard. Final targeted level-export Vitest:
  **11 passed**. Python and JSON are outside ESLint configuration.
- `node tools/assets/export_levels.mjs --check`: **passed**.
- `git diff --check` and comparison of station_geometry.py with main: **passed**.
- Read-only `pipeline.py --check-stale`: expected exit 1, **only 13 level jobs
  stale** (six existing stamps differ, seven new jobs lack background.png).
  No non-level job is stale. The retained four alternative jobs must be refreshed
  too for the restored global freshness assertion to pass.

Logs are under `uat/evidence/A-06b-coop-bakes/round-3/`.

### Close-out

Render configuration and tests are ready for integrator rendering and review.
No Blender, render, production packing, browser/DOM test, install, network or
commit was run, following the round-1 brief. No game code or generated art changed.
The explicit targeted check list supersedes full `pnpm verify` for this round.

### Requests

Integrator: run the commands above before the freshness tests, inspect every
shipped output, check new venue floor contrast with clear measurement crops,
confirm empty racks and corrected tile 45, and review full/half quality and budgets.
