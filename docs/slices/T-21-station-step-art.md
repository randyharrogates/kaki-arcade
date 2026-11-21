# T-21 — Station and recipe-step art

Goal: replace the TV's station and recipe-step placeholders with packed A-05/A-11 art.

Requirements: TR-001, TR-030, TR-031, TR-010.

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
at three icons, retain 34 px glyphs/13 px gaps, and fit titles at 34 px on one or two lines before falling back to 21 px.
Versus cards are 233 px tall to leave room for the measured title and two icon rows. Urgency marks sit clear of icons. No versus-specific screen logic changes.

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

## Round 4 — review 1 corrections

Requirements claimed: TR-001, TR-030, TR-031, TR-010.

The pure stationCuePosition helper centres left/right plaques on their own row's adjacent
floor tile. Top/bottom plaques stay in their column, above the label strip; both plaque
and progress bar clear labels. Four-edge unit cases check row membership, mirror placement
and non-intersection with the label box. Packed art and smoke retain their authored anchors.

Restored main's versus title fit order: body token on one line, body token on two lines,
then label token on two lines. Icons begin 5 px below the measured title ink. The existing
144 px height cannot contain a wrapped title plus two 34 px icon rows with 13 px gutters;
versus cards therefore use 233 px (144 + 89), anchored to the same bottom edge. Co-op cards
keep their height. Measured-width tests cover Chicken rice, Char kway teow and Kaya toast set,
including icon/patience clearance. Removed versusSteps and the obsolete text-step layout;
updated the existing DOM test source to stop calling removed helpers, without running it.

validateStationArt now requires bodies with empty stateLayers for all 12 StationTypes,
each progress frame 0–7, a nonempty smoke animation with positive fps, every manifest smoke
frame, and valid reducedMotionFrame references. Tests independently remove each body,
stateLayers, progress frame, animation and smoke frame, and corrupt a reduced reference.
Smoke rendering uses manifest frame order, fps and reducedMotionFrame. Recipe icon lists
assert the four-icon limit during module initialisation; removed the stale steps comment.

T-07 now schedules versus card shots at 1920/1280, a reduced-motion burning-smoke shot,
and a right-column cue shot. The renderer fixture supports a versus arena and seeds all
three named dishes on both teams. These are instructions for the integrator; no screenshots
were produced or visually assessed in this round.

Item 5 remains unchanged. Smoke and cue share a container; a one-line depth adjustment
cannot be established to preserve cue readability without the excluded visual checks.

Close-out: targeted unit checks passed (5 files / 106 tests); TypeScript passed. Changed-file
ESLint passed after correcting style findings. Design lint passed. Checks used the requested
environment and ran one at a time. No git, DOM/browser tests or pnpm uat ran.
Evidence: uat/evidence/T-21-station-step-art/round-4-checks.md.

Requests: integrator run the new T-07 shots and inspect the taller versus cards at both sizes,
side cue ownership/labels, and reduced smoke before closure. Re-shoot review images 03/07.

## Round 5 — restore north/south cue anchors

Requirements: TR-030, TR-031, TR-061.

Corrected stationCuePosition so only left/right edge stations on interior rows move their
plaques onto the adjacent floor column's own row. Top/bottom stations now pass their
unmodified station origin to placeCue, restoring the round-3 authored cue/progress anchors
above the station. The round-4 shared vertical centring incorrectly lowered those cues
into the north cook's cap and badge area.

Four-edge helper tests now explicitly require north/south origins to remain unchanged and
both bars to end above the station; west/east plaques remain centred in their own rows.
All four retain label clearance and column alignment assertions. Added a TR-061 regression
sweeping a cook along the adjacent north floor tile, including its nearest legal boundary,
and checking the full seat badge against both plaque and bar at rest and maximum pulse.
Inspected draw order: cues remain at zIndex 20000, while seat badges remain at
30000 + projected cook y; no layer change is needed or made. No browser-script edits.

Close-out: checks ran one at a time with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. station-cue.test.ts passed (14 tests);
pnpm exec tsc -b passed; ESLint on station-cue.ts and station-cue.test.ts passed;
design lint passed (729 files). No git, DOM/browser tests or pnpm uat ran.
Evidence: uat/evidence/T-21-station-step-art/round-5-checks.md.

Requests: integrator rerun T-07 and inspect north cook 1's red cap/badge and all four cue
edges, including the restored south position. Visual confirmation remains outstanding.

## Integrator note (round 5 merge prep)
No level has a cue-bearing station in the right column (versus arenas put only dish racks there; co-op puts racks and the extinguisher, none with a cue), so the right-column cue shot and its `right-cue` fixture state were removed; the mirrored placement rule stays covered by station-cue.test.ts.

## Round 6 — restore the versus card band

Requirements: TR-001, TR-030, TR-058; D-220.

Restored versus order cards to main's 144 px height, with their top at y=881 and
bottom at y=1025. This supersedes round 4's 233 px card decision. Kitchen geometry
and co-op cue placement are unchanged.

Titles try 34 px on one line, then two, then 21 px on up to two lines, accepting
only layouts whose measured ink plus the icon row fits above the urgency band.
The first baseline follows the selected font size. Chicken rice, Char kway teow
and Kaya toast set use 21 px with the measured font fixture. Short titles keep 34 px.
D-220 icons retain recipe order/container last and occupy exactly one centred row:
34 px where space permits, scaling to 22.25 px for four icons with 13 px gaps.
This stays above A-11's smallest supplied glyph size (17 px half detail). Trim offsets
and full/half sprite scales follow the same scale factor. The urgency triangle has
its own band at y=84, with its 5 px stroke clear of icons and the patience bar at y=123.

Updated text.test.ts for the three named titles, card height, one-row icon positions,
atlas size floor and urgency/patience clearance; retained all-recipe title checks.
Updated the existing DOM test's inline scale tokens and clearance expectation with
balanced function/loop braces; it was not run.

Close-out: targeted text unit tests passed (15 tests); pnpm exec tsc -b passed;
changed-file ESLint passed after replacing a forbidden non-null assertion; design
lint passed (729 files). Checks ran one at a time using VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. No git, DOM/browser tests or pnpm uat ran.
Evidence: uat/evidence/T-21-station-step-art/round-6-checks.md.

Requests: integrator rerun and visually inspect the versus cards at 1920 and 1280,
including urgent orders, all four icons, bottom station labels and kitchen clearance.
Visual confirmation remains pending; no new screenshots were produced in this round.

## Round 7 — keep wide display titles renderable

Requirements: TR-001, TR-058; D-220.

The three preferred title layouts remain: 34 px on one line, 34 px on two lines,
then 21 px on two lines, with measured ink clearance above the icon row. When
none fits, versusCardTitle now draws the entire title on one 21 px baseline with
canvas fillText's maxWidth set to the 128 px content band. This horizontally
squeezes wide titles without dropping words, shrinking the label token or moving
icons into another row. Removed the per-title render-path throw.

Added all-RECIPE_LABELS unit coverage at 1920 and 1280 stage scales with deliberately
wide glyph metrics and 13 px descenders, including an unbreakable word. The Char
kway teow regression explicitly requires the maxWidth fallback. Both stages use
the same logical 144 px card canvas; screen.ts scales the 1920 px stage to the
viewport, yielding 144 and 96 px displayed cards respectively. Assertions cover
complete text, at most two lines, label floor, scaled width and icon clearance.

Corrected both DOM test pages to load the display stack and await document.fonts.ready
before canvas measurement. The versus test checks every recipe at both stage scales,
including effective maxWidth, label size, line count and icon clearance. Both inline
scripts were syntax-parsed without launching a browser; their braces are balanced.

Font investigation: this checkout has no display @font-face declaration, FontFace
loader or DM Serif Display asset. packages/ui/src/type.ts explicitly documents device
fallbacks until font bundling is implemented. screen.ts loads 55px fontStack.display
through document.fonts.load; the DOM test now mirrors that exact load. The only font
asset found is DM Sans Bold for art tooling. No substitute font asset was introduced.

Close-out: checks ran one at a time with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Targeted text.test.ts passed (17 tests);
pnpm exec tsc -b passed; ESLint on text.ts, text.test.ts and text.dom.test.ts passed;
design lint passed (729 files). Static parsing of both generated DOM inline scripts
passed. No git, DOM/browser tests or pnpm uat ran.
Evidence: uat/evidence/T-21-station-step-art/round-7-checks.md.

Requests: integrator rerun the updated DOM test and T-07 versus showcase at 1920
and 1280, inspecting Char kway teow, full titles and all icons. If the UAT environment
injects a display webfont outside this checkout, provide that loader/asset so the DOM
test can reproduce it; the test currently mirrors the checked-in host loader.

## Round 9 — D-386 versus icon size and centring

Requirements: TR-001, TR-058; D-220, D-386 (main docs/DECISIONS.md).

Implemented round 8 with D-386's decided sizes: 34 px for up to three icons,
28 px for four, a 5 px token gap, one horizontally centred row inside the existing
144 px card. Recipe order and container-last mapping are unchanged. The row is
vertically centred between the title's measured bottom + 5 px and the urgency
mark's top − 5 px, reserving that band even when the mark is hidden. The patience
bar remains below the urgency band. Larger rows can select the existing complete,
width-constrained 21 px title fallback.

A-11 packs 34 px full-detail and 17 px half-detail frames. Step-icon atlases now
always preload full detail, including on half-detail displays; their per-frame
texture divisor is 1, while other half-detail art keeps divisor 2. Thus versus
icons use scale 1 or 28/34, never enlarged 17 px frames. The shared co-op drawing
also uses these full-detail step textures at its existing 34 px size. No assets
are fetched during play and pooled sprites are retained.

Unit coverage checks 2, 3 and 4 icons against measured titles, exact sizes,
horizontal bounds, vertical clearance and equal free space above/below the row.
Loader coverage checks full step frames on both display detail settings. Existing
title stubs now honour canvas fillText's maxWidth when the larger icons cause
long names to select the existing fallback.

Close-out: all checks passed, one at a time: text.test.ts and assets.test.ts
(40 tests), pnpm exec tsc -b, ESLint on the five changed TypeScript files, and
design lint (729 files). Both requested environment settings were applied.
No git, DOM/browser tests, pnpm uat, installs or network commands ran.
Evidence: uat/evidence/T-21-station-step-art/round-9-checks.md.

Requests: integrator visually inspect versus cards at 1920 and 1280 with 2, 3 and
4 icons, including urgent orders and long titles, and confirm sofa readability.
No new screenshots or visual pass are claimed.

## Round 10 — D-220 gaps, runtime clamp and showcase coverage

Requirements: TR-001, TR-058; D-220, D-386, D-387.

Two and three versus icons now use 34 px glyphs with the 13 px gap; four
use 28 px glyphs with the 5 px gap. Row origins round to whole pixels.
Oversized runtime rows clamp to four without throwing: the shared card painter
selects the first three process icons and the final container. Load-time recipe
validation remains fail-closed. The versus title size ladder is unchanged.

Text unit coverage pins sizes, gaps, card bounds, a single row and container-last
selection for 2–4 icons, integer placement for 1–4, and overflow clamping.

The renderer fixture now ranks all RECIPE_LABELS titles by canvas-measured width
at 21 px in the loaded display font. Both kitchens show the two-icon Kopi / teh,
the widest title, and Kaya toast set. The stored glyph measurements identify
Char kway teow as widest (150.765625 px; Kaya toast set is 129.78125 px).
T-07 versus shots 105/106 (1920/1280) remain in place, with the two-icon recipe
asserted and the runtime selected dish IDs recorded in coverage. No shots removed.

Close-out: checks ran individually with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. text.test.ts passed (25 tests),
screen.test.ts passed (23 tests), pnpm exec tsc -b passed, ESLint on all five
changed code files passed, and design lint passed (729 files). ESLint initially
rejected JSON.parse's unsafe assignment in the UAT metadata check; the final
check reads the string attribute directly. No git, DOM/browser tests, pnpm uat,
installs or network commands ran. Evidence:
uat/evidence/T-21-station-step-art/round-10-checks.md.

Requests: integrator run and visually inspect the retained T-07 versus shots
105/106 at 1920 and 1280, checking the two-icon row, widest title, container-last
order and sofa readability. Screenshots and visual acceptance remain pending.
