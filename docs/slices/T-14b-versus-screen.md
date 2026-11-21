# T-14b — Wok Kaki versus TV screen

Round 1 scope: TR-052, TR-061, PLAT-025; D-046 and D-347. Based on T-14a;
no simulation or rule changes. No assets, dependencies, contracts or app changes.

## Implementation

- `host/versus-model.ts`: persistent two-kitchen draw model, stable team identity
  independent of standings order, normalised/raw scores, stars, win/draw results
  presentation data, centre-piece anchors/stock, separate order rows and one clock.
- `host/panels.ts`: team paper score panels in the top corners, team trim, pantry
  stock, trade strip and sabo/gold hatches. Gold card enters from its hatch on the
  existing ease-out timing, including repeated offers of the same dish. Ordinary
  cards enter/exit their own kitchen's serving hatch; both queues fit five cards.
  Versus cards use a 144 px horizontal footprint (178 px source raster), 13 px
  gaps and unchanged 144 px height. The clock has a fixed 233 px footprint in the
  bottom centre; co-op retains its existing layout. Score pops stay within their
  team's area. Extra card slots allow outgoing/incoming states to overlap.
- `host/screen.ts`, `host/model.ts`: existing no-bake generated kitchen and cook
  scale; correct arena lookup on mount; sabo plate arcs with publication and RAF
  sampling, including a plate waiting at its destination. Exclude sabo items from
  ordinary held-item drawing. Reduced motion draws sabo/trade at their destination
  while retaining the published state change. All rasters/pools upload before Ready.
- `host/view-model.ts`: shared UI team themes feed apron/cap masks and seat markers;
  the same theme supplies trim, score and team name. Platform setup currently uses
  fixed Red/Blue names and tokens, with team IDs 0/1; no custom-name contract exists.
- `host/view-key.ts`: versus state and player team changes invalidate the TV draw key.

View fields: no simulation public fields added. The host `View` type now declares the
already-published `versus`, `pantry`, `gold`, `sabo` and `standings` fields from T-14a.

All update/render backing storage is fixed. Text uploads are guarded by displayed
score, stock/piece or gold-offer changes; PERF-001 recognises these specific guards.
Co-op rule, layout and identity behaviour are retained.

## Batch UAT (integrator; not run here)

At 1920 × 1080, with the 55 px safe margin and no scrolling:

- [ ] Arena 1 Hawker face-off: both full-size kitchens, both team colours on apron,
  cap, numbered marker, trim and score; separate orders, normalised/raw scores and
  one clock. Check uneven teams and five simultaneous orders in each row.
- [ ] Arena 2 Pasar trade: same layout/colour checks; trade strip; throw/catch in
  both directions, with an arc and no duplicate held item.
- [ ] Arena 3 Zi char sabo: same layout/colour checks; both pantry stock counts and
  sabo hatches; dirty plate arcs into each opposing sink, including blocked arrival.
- [ ] Gold order appears from the hatch at 30 seconds, refreshes at the next offer
  even for the same dish, and disappears when served by either team; score pop.
- [ ] Both ordinary queues enter/exit their own serving hatch; no card/pop crosses
  the safe margin or overlaps the middle clock in its settled state.
- [ ] Results: Red win, Blue win and draw; both normalised scores, raw points and
  stars. **Requires the app integration request below before this can pass.**
- [ ] Reduced motion: gold/card state changes remain visible; no entrance/pulse or
  sabo/trade arc motion. Sabo plate remains at its sink until the rules consume it.
- [ ] Co-op regression: original HUD, order row, player colours, trolley, picker
  and tutorial. A-15 bakes remain a separate follow-up.

## Close-out

Non-DOM model tests cover two kitchen identities/order rows/corner scores/one clock,
shared team names/colours and cook tints, all three arenas' centre pieces, pantry
stock/dirty caching, win/draw results, sabo arc/reduced-motion endpoints and co-op
aggregation/layout. Existing screen tests retain the PERF-001 reachable hot-path scan.

Checks use VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, run
one command at a time with a 900-second timeout. No servers, installs, network,
DOM/browser tests, full workspace checks or commits were run.

- Initial required run: 4 files, 104 tests passed (levels 68, versus rules 14,
  screen 15, initial versus model 7).
- After the endpoint/layout refinements: final host run, 2 files / 23 tests passed
  (screen 15, versus model 8). The levels/rules code did not change and those suites
  were not repeated. Total distinct passing cases: 105.
- `pnpm exec tsc -b tsconfig.build.json`: passed. An earlier type error from assuming
  station views carried kitchen identity was fixed by reading the authored level tile;
  no public field was added.
- ESLint on all eight changed/new TypeScript files with `--max-warnings 0`: passed.
- `pnpm run lint:design`: passed, 677 files scanned.
- `git diff --check`: passed.

These are automated checks only; no visual or performance acceptance is claimed.

## Requests

**Results integration is outside the allowed lane.** The actual end-of-round screen
is `apps/web/src/results.tsx`, not a game-host surface. It already renders team
normalised scores, names/colours and winner/tie headings, but ignores
`TeamResult.extras` and also renders individual player rows. The integrator must add
Wok Kaki team raw points/stars to that existing results style (and verify that both
teams fit). T-14a already supplies `extras.rawPoints` and `extras.stars`; no rule or
contract change is needed. `versusResultsModel` provides tested win/draw presentation
data but is deliberately not represented as a wired replacement for the app screen.

This part is stopped under the explicit no-app-change rule. The requested final
results UI is therefore not complete in this branch. No permission or lane expansion
is assumed; no shared trackers were edited. Visual UAT and quiet-machine performance
measurement remain with the integrator.
