# T-21 — Station and recipe-step art

Goal: replace the TV's station and recipe-step placeholders with packed A-05/A-11 art.

Requirements: TR-001, TR-030, TR-031, TR-010, TR-061.

Acceptance: every reachable station state resolves to packed layers; working progress uses
8 cells; burnt food loops smoke at 8 fps (smoke-2 with reduced motion); fire uses the
station root's fire position; step glyphs retain process order and end with a container,
with no more than four glyphs. Both atlas sets decode before readiness in full and half detail.
Side-column cues and bars move together into adjacent floor space to clear station labels.
The developer caption is removed. Sprite records are reserved before readiness.

Implementation: `host/station-art.ts` reads manifest stateLayers and rejects unknown states.
`host/panels.ts` draws pooled station overlays and recipe glyphs, using the loader's existing
full-coordinate / half-texture convention. Empty/done/fire use their authored layers;
working adds quantised progress cells and switches to the done plaque at eight cells;
burning plays the packed smoke loop. Bodies already baked into backgrounds stay baked;
`host/screen.ts` draws packed bodies for fallback kitchens and aligns fire at root minus 8 px.
Bins now participate in cue visibility. Static serving/rack/return fixtures have no cue layers.

Recipe mapping: chicken rice = rice/chop/chop/plate; char kway teow = chop/wok/plate;
satay = chop/grill/chop/plate; laksa = pot/pot/bowl; rojak = chop/mix/plate;
kaya toast = grill/spread/drinks/plate; kopi/teh = drinks/cup.
Repeated processes are retained when they fit; rojak collapses its three chops to one
so its assembly and container fit D-220's four-icon limit.
Co-op icons are a 34 px row with 13 px gaps below the title. Shared versus cards wrap
at three icons, retain 34 px glyphs/13 px gaps, and fit the title on one line using canvas
maximum width. Urgency marks sit clear of icons. No versus-specific screen logic changes.

Out of scope: source art, generated atlases, rules, trackers, dependency changes, browser UAT,
transfer-size/performance runs and git operations, per the round-1 brief.

UAT for integrator: run T-07/T-18/T-17 at 1920 and 1280, full/half detail, normal/reduced
motion. Inspect every station state, north/side labels (especially the second left Rack),
burnt smoke/fire anchors, done pulse and six simultaneous recipe cards, plus shared versus
cards including four-step dishes and urgent orders. Confirm no round-time asset requests
and assess PERF-023/024 and frame/allocation budgets.

## Close-out

Code: `games/tabao-rush/host/{assets,station-art,station-cue,panels,view-model,screen}.ts`.
Tests: `station-art.test.ts` covers every station × reachable state, unknown states and every
dish's exact glyph sequence; `assets.test.ts` asserts both atlas sets decode at both details;
`screen.test.ts` checks fixed render storage and rejects reachable hot-path allocations.
Placeholder raster-upload and bin-visibility assertions were updated.

Checks: TypeScript build and changed-file ESLint passed. Host non-DOM run: 15 files passed;
two files exposed obsolete placeholder expectations, corrected and rerun with station-art:
3 files / 44 tests passed. Design lint passed (729 files). See evidence report for final checks.
Browser tests and UAT/performance were deliberately left to the integrator. No git was run.

## Requests

Integrator: review the card mapping (especially collapsed rojak chops), narrower versus title
fit, side-cue floor placement, and run the UAT/performance checks above before marking done.

Final follow-up: after adjusting title/icon/urgency spacing and reading the named fire anchor,
TypeScript and ESLint passed; the targeted screen suite passed 22/22, and design lint passed.

## Round 2 — rules status to art state

Integrator T-07/T-18 UAT found serving counters with `working`/`done` status crashing
`stationLayers`. Rules derive status from content/progress for passive stations too.
`host/station-art.ts` now uses authored working/done/burning layers where present and
maps those known content statuses to empty when that art state is absent. This covers
serving, dish rack, return counter and bin with content; burnt content also resolves for
non-cooking stations. Fire maps to on-fire (from either the fire flag or fire status),
retaining authored fire/burning art. Missing empty/fire art and unknown statuses still throw.
No rules, packed art or card rendering changed.

`station-art.test.ts` now enumerates every packed rules-station body and checks empty,
working, done and burnt against exact authored/fallback layers and existing frame IDs;
it checks fire for every burnable kind across content statuses. Ingredient crates have an
empty stateLayers map but are supplies excluded by prepareStations, not rules stations.
Unknown station art and unsupported safe-station fire remain explicit failure tests.

Round-2 checks, sequential with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false: targeted station-art unit suite passed
(14 tests); `pnpm exec tsc -b` passed; changed-file ESLint passed; design lint passed
(729 files). ESLint's initial non-null assertion finding was corrected. No git, DOM/browser
tests or UAT ran. Evidence: `uat/evidence/T-21-station-step-art/round-2-checks.md`.

Round-2 close-out: TR-030/TR-031 mapping fix and regression coverage are ready for review.
Requests: integrator rerun the previously crashing T-07-tv-renderer and T-18-served-dishes
UATs, including occupied serving/rack/return/bin fixtures, before closure.

## Round 3 — done plaque pulse and art-aware T-07 checks

The A-05 path retained its success pulse: panels.render scales the container holding the
packed cue layers using cuePulse, duration.base (233 ms) and PULSE_SCALE (1.05). Reduced
motion returns scale 1. No motion restoration or timing change was needed. A targeted
non-DOM regression now drives working → done through createPanels with a packed plaque,
checks the visible texture and rest/peak/return scales, and checks reduced motion at each
sample. It passes. The allocation scan also found round 2's per-call known-status array
in station-art; direct comparisons now retain its exact fallback behaviour without allocation.

T-07's gold-bar pixel scan was obsolete: D-275 explicitly makes that gold a placeholder,
and D-279 describes the packed plaque/bar geometry. The done art has a ✓ plaque without
the old full gold done bar. A DEV-only __trDonePlaque hook on the renderer root locates
the visible done sprite and reports its actual Pixi world bounds plus packed rest dimensions
(full source coordinates, also correct with half textures). The UAT reads that hook through
the fixture's canvas root, checks nonzero rest width/height against the packed art, checks
both axes at rest → 1.05 peak → rest with the original sampling times and ratio tolerance,
and requires every reduced-motion sample to remain at rest. It also checks stage containment.
The other assertions retain their intent; the remaining colour/geometry scans measure HUD
borders and seat-marker contrast, not station placeholders.

Depth review: inspected t21-r2/36-strip-done.jpg. Cook 1 overlaps the north done station and
its name. D-271 specifies cue/rejection/seat marker order; D-291 changes only seat-marker
ordering. Neither requires station names above cooks. Station name plaques keep station
world depth, so a nearer cook can cover them. No depth change was made. DESIGN §3 requires
a completed-station pulse; D-272 also reserves the maximum pulse box around cues.

Round-3 checks, one at a time with the requested environment: targeted screen,
station-cue and station-art unit tests passed (3 files, 46 tests); pnpm exec tsc -b passed;
ESLint on screen.ts, screen.test.ts, station-art.ts and T-07-tv-renderer.mjs passed;
design lint passed (729 files). The first unit run exposed the allocation above; the rerun
passed after its correction. No git, browser/DOM tests or pnpm uat ran.

Round-3 close-out: art pulse regression and revised T-07 measurement are ready for review.
Requests: integrator rerun T-07 normal/reduced motion and inspect the new strips; browser
validation of the geometry hook and visible pulse remains with the integrator.
Evidence: uat/evidence/T-21-station-step-art/round-3-checks.md.
