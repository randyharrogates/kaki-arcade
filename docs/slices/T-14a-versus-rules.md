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
#......G......#               #......T......#               b......:......b
#......:......#               #......T......#               #.....S#S.....#
#Kphrsb#bsrhpK#               #Kphrsb#bsrhpK#               #Kphrs###srhpK#
```

Key: `#` wall, `.` floor, `c` ingredient crate, `C` chopping board, `K` rice cooker,
`p` plating counter, `h` ordinary serving hatch, `r` return counter, `s` sink,
`b` bin, `P` plate rack, `:` ordinary centre counter, `I` scarce chicken pantry,
`Q` shared plates, `G` gold hatch, `T` throw-only counter, `S` sabo hatch.
Spawns: team 0 tiles 32, 33, 47, 48; team 1 tiles 42, 41, 57, 56.
All arenas use chicken rice, already on their venue's co-op menu. Per kitchen:
three chopping boards, rice cooker, plating counter, ordinary serving hatch, return
counter, sink, bin and two racks (eight clean plates). No arena fires or trolley.

## Interaction rules and numbers

- Shared pantry (arenas 1 and 3): tile 22 supplies raw chicken, tile 37 clean plates.
  Each starts with two; every 720 steps / 12 seconds adds one of each, capped at two.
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
  a 23-step / 377 ms arc. Clean plates and ingredients do nothing. One flight per
  destination; a busy sink refuses launch. If the sink becomes occupied in flight,
  arrival waits without replacing its contents. No launch that cannot land before
  the round ends. The receiving cook washes the plate normally. The item remains
  in the published sabo list and the complete item inventory throughout its trip.

Scores are raw kitchen points divided by its current number of seated cooks (minimum
one for a departed team's finite result). Both team rows always appear, sorted by
place; equal normalised scores share first place. Each team has extras `rawPoints`,
`stars` and `cooks`. Player rows carry their team's normalised score and place.
Existing per-kitchen star calculation is unchanged.

## Integration anchors and follow-ups

T-14b: `meta.teams` is optional. `context.teams` selects versus; existing platform
team handoff supplies `PlayerInfo.team` 0 or 1. Default versus arena is `arena-1`;
`createRound({ versus: true, levelId: 'arena-2' })` (or arena-3) selects another when
initialised with teams enabled. Co-op uses the existing catalogue/default. Public
view adds `versus`, `pantry`, `gold`, `sabo`, `standings`; missing pantry/gold is null.
`kitchens`, orders, stations, cooks, timer, service/order events retain their existing
shape. Read `standings[].score` for normalised scores, and `players[].team` for team
apron/cap colour alongside the existing head and seat marker. Gold service uses
order event id -1 and its shared hatch tile, with normal service sound events.
Draw sabo arcs from `start` to `end` over `startStep`..`due`; if blocked at arrival,
the plate stays at the endpoint until the sink clears. No new TV screen is provided.

T-14c: versus deliberately offers no bot team-size control and ignores its actions.
Keep team IDs and kitchen spawn ownership when adding bots. Normalisation already
counts simulation cooks. Team joins during play keep the existing spectator policy;
no `joinTeam` hook is offered yet. Empty/oversized initial teams fail locally.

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

No platform or contract change requested. T-14b, T-14c and A-15 consume the anchors
and public data described above. No installs, commits, network or shared tracker edits.
