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
