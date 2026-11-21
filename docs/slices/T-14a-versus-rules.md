# T-14a — Wok Kaki versus rules

Goal: TR-052, TR-058, TR-057 and PLAT-025 pure versus rules and three authored arenas (D-347).
TR-009 throw/catch remains the trade transport; TR-061 team identity is exposed for T-14b.
No screen, art, bots, recipe, co-op data, score constant or star threshold changes.

## Acceptance and layouts

All three definitions validate at 15 × 6 tiles, using the existing 120 px tile scale:
1800 px wide within 1810 px safe width; floor projection, props and HUD total 887.52 px
within 970 px safe height. Teams have four spawn slots each. One to four people per team,
including uneven splits; the clock is shared, 210 seconds / 12600 steps.

Top is row 0; left is column 0. Tile = row × 15 + column. Team 0 occupies the left
floor and team 1 the reflected right floor. Work stations, racks and spawns reflect
through column 7. Trade crate contents differ intentionally. Floor components cannot
connect across the centre; floor drop fallbacks stay in their origin component.

```
Arena 1 Hawker face-off       Arena 2 Pasar trade          Arena 3 Zi char sabo
#c#cCCC#CCCc#c#               #cccCCC#CCCccc#               #c#cCCC#CCCc#c#
P......I......P               P......T......P               P......I......P
P......Q......P               P......T......P               P......Q......P
#......G......#               #......T......#               b......#......b
#......#......#               #......T......#               #.....S#S.....#
#Kphrsb#bsrhpK#               #Kphrsb#bsrhpK#               #Kphrs###srhpK#
```

Key: `#` wall, `.` floor, `c` ingredient crate, `C` chopping board, `K` rice cooker,
`p` plating counter, `h` ordinary serving hatch, `r` return counter, `s` sink,
`b` bin, `P` plate rack, `I` scarce chicken pantry,
`Q` shared plates, `G` gold hatch, `T` throw-only counter, `S` sabo hatch.
Spawns: team 0 tiles 32, 33, 47, 48; team 1 tiles 42, 41, 57, 56.
All arenas use chicken rice, already on their venue's co-op menu. Per kitchen:
three chopping boards, rice cooker, plating counter, ordinary serving hatch, return
counter, sink, bin and two racks (eight clean plates). No arena fires or trolley.

## Interaction rules and numbers

- Shared pantry (arenas 1 and 3): tile 22 supplies raw chicken, tile 37 clean plates.
  Each starts with four (cap four). Chicken adds one every 240 steps / 4 seconds; plates add one every 360 steps / 6 seconds.
  Cross takes one into an empty hand. Sequential seat-order input resolution settles
  simultaneous requests. There is no chicken crate in either kitchen. Both centre
  pieces have adjacent reachable floor on both sides. Pantry plates supplement the
  ordinary racks; no stock is created by inspecting an action preview.
- Trade (arena 2): team 0 lacks chicken and has cucumber; team 1 lacks cucumber and
  has chicken. Both have rice. Three mirrored crate bodies per side, with the absent
  ingredient's body supplying a second crate of the export ingredient. Tiles 22, 37,
  52, 67 refuse Cross pickup/placement. The existing four-tile, 23-step ingredient
  throw crosses the counter; the other cook catches it or picks it up from their
  floor. Raw/chopped ingredients only; player throws still refuse plates and dishes.
- Gold (arena 1): tile 52 first offers chicken rice at step 1800 / 30 seconds,
  then refreshes every 1800 steps. An unserved offer stays until the next refresh.
  The first valid Cross serve consumes the shared offer immediately and adds 200
  points (double the unchanged 100-point base, no tip). It does not consume an
  ordinary order. Later requests cannot score the consumed offer. The dirty plate
  returns to the winner's return counter after the normal five seconds.
- Sabo (arena 3): team 0 hatch tile 66, team 1 hatch tile 68, reflected on either
  side of the centre line. Cross with a dirty plate sends it to the other sink on
  a 23-step / 377 ms arc. Clean plates and ingredients do nothing. The sink
  destination is preferred. A busy sink sends the arc to the nearest free adjacent
  counter, else adjacent floor, inside that kitchen. Launch and landing events include
  the destination tile; a sink filled during flight adds a 9-step / 144 ms hop from the old endpoint to the fallback tile. No launch that cannot land before
  the round ends. The receiving cook washes the plate normally. The item remains
  in the published sabo list and the complete item inventory throughout its trip.

Scores are raw kitchen points divided by time-averaged cooks (`cookSteps / elapsedSteps`),
with current count used before the first step and a minimum divisor of one. Published
scores round half up to whole points; places use those published scores. Both team
rows always appear, sorted by place; equal published normalised scores share first place and draw. Each team has extras `rawPoints`,
`stars` and `cooks`. Player rows carry their team's normalised score; each place is one plus the number of non-bot player rows with a higher published score.
Existing per-kitchen star calculation is unchanged.

## Integration anchors and follow-ups

T-14b: `meta.teams` is `none` until the integrator enables versus alongside T-14b,
A-15 and the platform per-team maximum. `context.teams` selects versus; existing platform
team handoff supplies `PlayerInfo.team` 0 or 1. Default versus arena is `arena-1`;
`createRound({ versus: true, levelId: 'arena-2' })` (or arena-3) selects another when
initialised with teams enabled. Co-op uses the existing catalogue/default. Public
view adds `versus`, `pantry`, `gold`, `sabo`, `standings`; missing pantry/gold is null.
`kitchens`, orders, stations, cooks, timer, service/order events retain their existing
shape. Read `standings[].score` for normalised scores, and `players[].team` for team
apron/cap colour alongside the existing head and seat marker. Gold service uses
order event id -1 and its shared hatch tile, with normal service sound events.
Draw sabo arcs from `start` to `end` over `startStep`..`due`; consume `saboEvents`
for launch and landing, including fallback tile. No new TV screen is provided.

T-14c: versus deliberately offers no bot team-size control and ignores its actions.
Keep team IDs and kitchen spawn ownership when adding bots. Normalisation already
counts simulation cooks. Team joins during play keep the existing spectator policy;
no `joinTeam` hook is offered yet. Empty initial teams fail locally (the platform already prevents them). Oversized
teams seat the first four in input seat order as cooks and retain extras as watchers
until next round (TR-056), with no picker or Ready requirement for watchers.

A-15: `ARENAS` is exported by catalogue.ts, source definitions in levels/arenas.ts.
Bake the definitions' station IDs/tiles/facings, floor/wall map and four spawns per
side at the existing co-op scale. Centre pieces are authored twist tiles, not normal
station anchors, and need separate bodies/overlays. Gold hatch: 52; shared chicken:
22; shared plates: 37; trade lanes: 22/37/52/67; sabo hatches: 66/68. Mirrored fixture
geometry and ingredient labels must preserve these exact collision footprints.

## Validation and evidence

Automated rules tests cover arena fit/validation, team seating and uneven teams,
co-op default, pantry contention/refill, both teams winning gold, both directions of
sabo, ingredient throw/catch across trade, score normalisation and results shape.
The shared kit runs solo co-op and eight-cook team rounds to completion, including
membership replay. Purity is checked by levels.test.ts and conformance source scans.
No DOM/browser UAT is run; the integrator owns later TV/art UAT with T-14b/A-15.

PERF-040: see `uat/evidence/T-14a-versus-rules/perf.json`. Seed 808, eight people,
random-walk stick and button input, one unmeasured warm-up round then 12600 measured step calls per complete arena.
Only `GameModule.step` is timed; input generation and sorting are outside timing.
These local rules timings are diagnostic evidence; the integrator owns quiet-machine
release measurements.

## Close-out

Implementation: levels/arenas.ts, levels/catalogue.ts, levels/loader.ts,
levels/round.ts, levels/validator.ts; rules/versus.ts, rules/state.ts,
rules/game.ts, rules/meta.ts, rules/items.ts, rules/cook-picker.ts.
Tests: rules/versus.test.ts; levels/levels.test.ts (updated obsolete unimplemented-twist
expectation); required host/screen.test.ts and src/conformance.test.ts.
Final checks (each command used VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, a 900-second process timeout, and ran
without another check process):

- Required levels.test.ts: 68 passed, including purity; host/screen.test.ts: 15 passed;
  original src/conformance.test.ts: 1 passed.
- New versus.test.ts: all 14 tests passed across focused runs. The full-round shared
  conformance test passed in the full file run; after correcting arena 3's access
  floor, the remaining 13 tests passed in a focused run excluding that already-passing
  conformance case. Its conformance scenarios use the unchanged default arena 1.
- pnpm exec tsc -b tsconfig.build.json: passed.
- ESLint on all 13 changed/new TypeScript files, --max-warnings 0: passed.
- git diff --check: passed. No DOM/browser tests or full workspace verification run.

PERF-040, ms per step (12600 samples per arena, after one complete warm-up round):

| Arena | p95 | p99 |
|---|---:|---:|
| Hawker face-off | 0.025667 | 0.034459 |
| Pasar trade | 0.021792 | 0.026000 |
| Zi char sabo | 0.022125 | 0.026500 |

All below the unchanged 1.67 ms p95 / 3.34 ms p99 limits. Evidence:
`uat/evidence/T-14a-versus-rules/perf.json` and `checks.md`.
Implementation complete for integrator review; TV/art UAT remains with later slices.

## Requests

C-35 platform request (TR-052 / PLAT-025): add a per-team maximum to game `meta`
(Wok Kaki: 4). Enforce it in `switchTeam`, the teams-start check and
`reconcileTeams`, including restoring/reconciling an 8-seat room. Refuse an overfull
team with lobby reason **"Teams hold up to 4"**. There is no normal cannot-start
return path in `GameModule.init`; this slice uses watchers as the interim fallback.
Keep Wok Kaki `meta.teams: 'none'` until this, T-14b and A-15 merge together.

TR-055 platform request: `SetupContext.firstInRoom` currently counts all rounds of
a game, so the rules cannot distinguish a prior versus round from a prior co-op
round. Wok Kaki also has no registered saved record (`apps/web/src/game-registry.ts`),
so adding a rules-only `save` does not persist a tutorial flag. Supply a room-scoped
first-co-op-round flag (or track co-op completion separately when computing
`firstInRoom`) and pass it to Wok Kaki. A first versus match must leave it true; the
first subsequent co-op must receive the tutorial; later co-op must not. This requires
platform/app changes outside the issue lane and remains outstanding.

Ruling 4 / results-contract conflict resolved in round 3 (TR-052; D-347): the
integrator replaces the round-2 ruling. Places use the published whole-number
normalised score (round half up); equal published scores share first place and
draw. Both 1001/4 versus 1000/4 and the reversed team order publish 250 / place 1
for both teams, consistent with the platform result validator. No contract or kit
change is required in this lane.

No installs, commits, network or shared tracker edits.

## Round 2 review response

TR-009/058: all versus centre pieces reject resting throws; non-trade throws land
on their origin side. Plain spare centre counters are walls (arena 1 tile 67,
arena 3 tile 52). Arena 2 column-three throw/retrieval is covered through step.
TR-052/056: oversized team members remain represented as watchers; no init failure
for 5–3 splits. Normalisation uses accumulated cook time and publishes integers.
TR-058: independent pantry clocks provide up to 56 chicken / 38 plates across the
210-second round if drained promptly (last playable step 12599). Balanced allocation
provides 28 chicken per kitchen against roughly 27 order arrivals per four cooks.
The throughput probe fixture-assists preparation/travel, but consumes the pantry
and runs real arrivals, expiry, serving and stars through step; it is a supply
ceiling check, not movement/bot UAT. No scoring constants or thresholds changed.
PERF-040 moved out of unit discovery into `games/tabao-rush/perf/versus.ts`;
use the single command in the round-4 close-out below.
The integrator can wire this into `pnpm perf` outside this lane.

Round 2 checks and any remaining limitations are recorded in the evidence folder.
The earlier close-out numbers above describe round 1, not round 2.

### Round 2 close-out (historical; superseded by rounds 3–5)

Targeted checks: 30 versus cases passed across focused runs (27 rule cases and
conformance on all three arenas), levels 72, host screen 15, original co-op
conformance 1. Build typecheck, standalone perf typecheck, changed-file ESLint,
design lint and diff whitespace check passed. See
`uat/evidence/T-14a-versus-rules/checks-round4.md` for the subsequent validation.

The four-cook supply ceiling probes on arenas 1 and 3 each report fixture-assisted three-star scores
(3174 / 3056 raw points; 27 / 26 chicken consumed), with preparation/travel
fixture-assisted. PERF-040 p95 ms: arena 1 0.009542, arena 2 0.009167, arena 3
0.009625; p99 ms 0.013834 / 0.012000 / 0.012333. These historical
measurements are superseded by the round-5 perf.json refresh.

TR-009/052/056/057/058 game-side changes are ready for review. TR-055 remains
outstanding as described in Requests. The round-2 rounded-score/placement conflict
is resolved by the round-3 ruling below. No commits made.

### Round 3 close-out

TR-052 places now use the published whole-number normalised score (round half
up). Equal published scores draw, including 1001/4 versus 1000/4 in either team
order. The TR-055 tutorial platform request above remains unchanged.

Targeted checks passed with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: versus, co-op conformance and levels
(3 files, 103 tests); `tsc -b tsconfig.build.json`; ESLint on both changed
TypeScript files. Diff whitespace check passed. No commits made; no DOM or browser
tests run.

### Round 4 close-out (TR-052, TR-058; D-347)

Decisive player results use competition ranking over non-bot published player scores;
team rows remain first/second. Tests cover 4 v 4, 1 v 4 and existing draws.
Round end clears sabo events. A landing re-chosen during flight adds a short
9-step hop from the previous endpoint, with landing emitted only on arrival.
Both teams now exercise the non-trade no-cross throw boundary.

Throughput JSON is a supply ceiling check only. The end-to-end claim that a
four-cook kitchen can reach two stars stays open for T-14c bots / TV UAT;
Integrator: preserve that limitation in STATUS on integration.

PERF-040 is referenced by `tsconfig.build.json`. Run from the repository root:
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false node --import ./tools/perf/hooks.mjs games/tabao-rush/perf/versus.ts`.
Optional `T14A_EVIDENCE=1` refreshes perf.json. Request to integrator: in
`tools/perf/` dispatch and the root `pnpm perf` release gate, invoke this versus
harness alongside existing simulations, propagate non-zero exit status, and
retain its eight-cook per-arena sample counts and p95/p99 budget assertions.
Those tools/package script changes are outside this lane.

Round-2 score-conflict evidence is historical, superseded by round 3's published
score tie fix and round 4's decisive player ranking fix. See checks-round4.md
for current targeted validation. No commits or DOM/browser tests.

Round-4 validation passed: four targeted files / 125 tests (347.39 seconds),
build typecheck including PERF-040, changed-file ESLint, design lint and diff
whitespace check. The documented standalone PERF command passed with 12,600
samples per arena; p95 ms 0.017792 / 0.016709 / 0.020083 and p99 ms
0.032791 / 0.027167 / 0.035708. That round-4 command check retained the older perf.json; round 5 refreshes it.

### Round 5 close-out (TR-052, TR-058)

Sabo launch reserves flight plus the 9-step hop. If a fallback is re-chosen
with fewer than or exactly 9 steps left, it lands directly instead of scheduling
a hop beyond the round. Regression coverage includes late launch refusal,
a late filled sink, and a planned adjacent counter occupied mid-flight; the
counter case runs through tabaoRush.step. Co-op end-of-round clearing does
not introduce saboEvents.

Watchers retain required player-result rows with their own zero score and
competition-ranked place. The platform checkResults contract requires every
match player in results, so omitting watchers is not valid. Watchers receive
no team result credit; team rows are unchanged. The 5–3 case checks both the
watcher's place and the losing cooks' places against checkResults.

The round-4 PERF command above is the sole check command; add
T14A_EVIDENCE=1 only when intentionally refreshing perf.json. Round 5 refreshes
that evidence after the guard change. See checks-round4.md for historical
validation and checks-round5.md for this change.

Requests: the round-4 integrator PERF dispatch request and the end-to-end
two-star T-14c / TV UAT limitation remain open. No commits, git commands,
DOM or browser tests.

Round-5 validation: all 113 requested tests passed across the initial run
and a focused rerun correcting two new fixture errors (111 initially passed;
5 selected cases passed on rerun). Final build typecheck, changed-file ESLint
and design lint passed. Refreshed PERF-040 p95 ms: 0.024833 / 0.017042 /
0.018542; p99 ms: 0.051708 / 0.026291 / 0.026625, 12,600 samples per arena.
