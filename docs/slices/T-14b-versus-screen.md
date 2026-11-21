# T-14b — Wok Kaki versus TV screen

TR-052, TR-061, PLAT-025; D-046, D-347. Round 2 addresses every review-1 finding
under the integrator's rulings, against T-14a's merged round-2 rules and view.
No rule, asset, dependency, contract, app or public-view field changes.

## Implementation

- `host/versus-model.ts`: fixed two-kitchen presentation storage. Team identity
  follows authored kitchen IDs, independently of standings. Pure placement helpers
  drive actual HUD boxes, hatch origins, camera and outer trim without allocating
  during update. Removed `versusResultsModel`; results belong to C-35.
- `host/panels.ts`: real 144 × 144 versus order rasters with uniform sprite scales;
  five cards per kitchen with 13 px gaps. The derived 224 px clock width leaves
  exactly 21 px to each row. Co-op keeps its 178 px rasters, HUD layout and fixed
  card obstacle widths during entrances. Versus-only textures are gated at mount.
- Team chips match board 3: team-colour fill, white name and 55 px normalised
  score on one line, raw points underneath, 377 × 89 at y = 55. Their centred
  scale pulse uses the same expression/timing as co-op's score pulse.
- The versus camera lowers the floor's north edge to y = 237. The 1.2-unit wall
  top is y = 165 (55 + 89 + 21); row-0 crate bounds and row-1 cook head/seat-marker
  bounds clear that line too. The south floor edge is y = 860.52. Kitchen trim
  occupies its outer edge at y = 860.52–873.52, above floor and counter fronts,
  before the cards at y = 881. Co-op projection is unchanged.
- Centre labels are 34 px counter-front plaques, below item, held-item, flight
  and sabo depths. Contents remain visible. Pantry identity uses each twist's
  index, independently of tile number; stock still redraws only when changed.
- Gold offers enter from the hatch and exit to it in `exitDuration('base')`
  (186 ms versus 233 ms entrance). Two preallocated rasters overlap replacement
  and outgoing offers. Reduced motion applies the state change immediately.
  The accent is `THEMES['peek-poker'].accent.fill`, the existing UI gold accent,
  also used by station cues; points are `2 * DISH_POINTS[dish]`. The accent bar
  clips to the rounded paper path.
- `host/screen.ts`, `host/model.ts`: ordinary throws use co-op's existing rule in
  both modes: published transport stays on its arc, with RAF interpolation disabled
  under reduced motion. Sabo uses the same rule and never jumps ahead of the rules.
- Existing team themes feed cook aprons/caps and numbered seat markers. No team
  size changes: T-14a caps cooking teams at four, so five order slots suffice.

View fields: none added. The host continues to consume T-14a's published `versus`,
`pantry`, `gold`, `sabo`, `standings` and existing kitchen/station/player fields.

## Batch UAT (integrator; not run here)

At 1920 × 1080, with the 55 px safe margin and no scrolling:

- [ ] All three arenas: both team themes on apron/cap/marker/trim/score; readable
  chips, normalised/raw points, one central clock and five orders on each side.
- [ ] Walk along row 1 in both kitchens: heads, markers, wall run and all row-0
  crates remain clear of chips, including during a score pulse.
- [ ] Outer trim is visible above counter fronts and below the order row.
- [ ] Pantry labels/stock remain readable without hiding counter contents.
- [ ] Arena 2 trade: throw/catch both directions across the strip; plaques never
  hide a held or airborne item.
- [ ] Arena 3 sabo: launches remain visible above hatch plaques; both sinks,
  blocked-destination arcs and landings; no duplicate held item.
- [ ] Gold: first offer, same-dish refresh, serve by either team, overlapping exit
  and replacement, rounded accent, derived points and score pulse.
- [ ] Each ordinary queue enters/exits its own hatch; settled clock gaps are 21 px.
- [ ] Reduced motion: immediate card/gold/pulse state changes; ordinary and sabo
  transport follow published arcs with no extra RAF interpolation.
- [ ] Co-op: original projection, HUD, cards, obstacle widths, colours, trolley,
  picker and tutorial. Results win/draw/raw points/stars are C-35's UAT.

## Close-out

Non-DOM tests cover all three arenas' chip clearance, trim position/colour/depth,
actual HUD placement/visibility and clock gaps, separate kitchen hatch origins,
co-op HUD layout, stable kitchen identity with reordered standings, a meaningful
same-tick team change, moved pantry tiles and reduced-motion sabo transport.
The existing screen suite checks PERF-001's reachable update/render paths.

Round-2 checks (one command at a time, VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; all completed within 15 minutes):

- Required five-file run: level and versus-rule suites passed, as did both pure
  model suites. Four screen failures exposed the changed gold dirty guard and a
  co-op plaque initialisation ordering error; both were corrected.
- Final affected host run (`versus-model.test.ts`, `model.test.ts`, `screen.test.ts`):
  3 files / 40 tests passed, including the reachable PERF-001 allocation scanner.
  The unchanged level/rules suites were not repeated.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all seven changed TypeScript files, `--max-warnings 0`: passed after
  replacing a test's non-null assertion with an explicit missing-trim check.
- `pnpm run lint:design`: passed, 678 files scanned.
- `git diff --check`: passed.

These checks do not establish visual or measured performance acceptance.
No servers, installs, network, commits or browser/DOM suites are run. The explicitly
requested screen.test.ts uses its existing mocked scene/canvas harness.

## Requests

Integrator: visual batch UAT and quiet-machine performance measurement remain.
C-35 owns the actual app results surface, including team raw points and stars;
there is no unused host results helper or app change in this issue.
