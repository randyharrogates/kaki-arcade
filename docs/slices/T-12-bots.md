# T-12 — Wok Kaki bots, review round 2

## Goal and scope

TR-053 useful simulation cooks, TR-006 crew scaling, TR-056 joining, CTRL-006
sampled taps and PERF-040 simulation cost. Changes stay in Wok Kaki source, host
and tests, and this note. No dependencies, assets, shared trackers, contracts,
platform code, network, commits or performance-harness runs.

## Review close-out

1. **Tutorial joins:** admission removes a simulation participant before assigning
   the phone's seat, in every phase. A tutorial joiner spectates and receives no
   cook. The test enters the actual first-room tutorial with eight participants
   before joining a second phone. Legacy gameplay fixtures retain their tick-zero
   spawn behaviour; a real started round keeps TR-056 spectating.
2. **Parallel work and scaling:** active orders have separate recipe owners and
   helper groups. Up to two dishes have ingredients in preparation together;
   per-ingredient inventory counts bound production, including the assembled
   portion, and favour the least supplied ingredient. Owners initiate containers;
   helpers can fetch one when its owner has occupied hands. Station reservations
   arbitrate shared preparation, plating and transport; no kitchen-wide recipe
   cook remains. Ready ingredients wait for a plate that lacks that ingredient,
   allowing another order's portion to wait without being added twice. Bots
   continue to count as cooks for the existing arrival and star rules.
3. **Same-step taps (integrator, D-333):** the early `break` stays. Once everyone is
   Ready the round starts and the new layout offers no picker controls, so later taps
   in that step are refused (CTRL-006 conformance `repeat-taps`: a tap the new layout
   refuses must not change the result). Review item 3 read this the other way and is
   withdrawn. `bots.test.ts` covers Ready/unready and both orders of Ready and a
   team-size tap; the three conformance tests assert `report.ok` unchanged.
4. **Human priority:** the fixture has two open rooms joined by a real one-tile
   doorway. The bot carries rice towards a station across the gap, and an
   unopposed bot control run must actually cross it. The human follows the corridor centre within 0.06 tiles, crosses no
   more than three steps later than an unobstructed human, and the bot leaves the
   line before close approach. A separate idle run requires settled positions to be cached safe parking
   tiles. Safe tiles exclude doorways and their mouths, including tiles adjacent
   to a two-exit gap. These are finite fixture assertions, not a general proof for
   every kitchen or obstruction.
5. **Progress:** forty complete runs cover twenty seed numbers, with and without
   the idle human. Each complete 60-second window must contain a bot-held item
   change or station work attributed to a bot seat; each round must serve a dish.
   Automatic cooking, burning and returns alone cannot pass. Level 1 permits only
   chicken rice, so seeds rotate spawn assignments rather than introducing an
   unapproved dish: twenty seeds cover eight distinct spawn rotations. The
   separate 808–810 comparison also rotates spawns. A prolonged two-bot traffic
   conflict triggers a deterministic higher-seat passing manoeuvre.
6. **Seat uniqueness:** the same admission path replaces a bot sharing the phone's
   seat, or another bot when the chosen team is full. Tutorial and mid-round
   tests require eight distinct participant seats, seven cooks and a spectating
   joiner. The join never creates a ninth cook.
7. **Connected humans:** the picker starts only if a human is connected. Ready
   bots cannot start a room whose humans are all disconnected.
8. **Next round:** team size now survives the tutorial-to-play reset. A fresh
   session round still loses the in-picker choice. The game has no options-update
   or next-round-options hook: `session/index.ts:259–262` validates the original
   session settings and calls `init(seed, seats, checked.settings, context)`.
   `pickStep` changes simulation state, not those settings. The game exposes no
   team-size setting, and mutating shared settings or retaining module-global
   state would violate the pure state boundary. `save/context.saved` is persistent
   device progress, not a round-options handoff. No platform change was made.
   Integrator: log this remaining persistence question.
9. **Cost and navigation:** cache ingredient-crate lookups and static safe parking candidates in serialisable
   state and reuse a valid parking goal. Removed sorted/joined obstacle strings.
   Paths re-plan for changed tasks, relevant obstruction or stalls; an empty path
   to a different goal counts as stalled and has a regression test. Act emits a
   press only when its hold starts; continued work holds it without repeated
   presses. Measurements are diagnostics, with no wall-clock assertions.
   No bare-perf scenario was added: `tools/perf/registry.ts` discovers browser
   scenarios only; simulation discovery and `runMatch` are in `headless.ts`, which
   calls `createMatch` with a numeric player count and default settings, and has
   no module scenario/options hook. A registry-only edit or Wok Kaki hook cannot
   supply a one-human/seven-bot scenario to that call. Integrator: extend that
   simulation entry point if desired, then measure GC and PERF-040 in the harness.
10. **Bot identity:** phone picker badges, TV picker text and aria-labels, and
    in-play TV markers include “Bot”. In-play bots use the existing pill treatment
    and seat colours, while phones retain circular numbered markers. The TV picker
    badge grows with its text and has token-based 13 px horizontal padding, so
    “Bot 2 ✓” is not constrained to an 89 px width. Visual inspection remains UAT.
11. **TV heading:** update the heading only when the player count changes, after
    the picker key check. Ready toggles do not rewrite the same heading.
12. **Team control:** retained the existing leader-only cycling control and the
    TV heading showing the chosen count to everyone. Randy's interaction/copy
    question remains the integrator's responsibility, as ruled.

Other nits: use `SOFT_SEPARATION`; wrapping to the human count removes `teamSize`;
bots inherit the human team's field when present. Tutorial resets retain the
chosen team size and discard navigation caches for the old map.

## Outcomes with an idle human

Level 1, 210 seconds, ordinary controls only; thresholds include every bot.
The seed changes the spawn rotation (level 1 allows only chicken rice).

| Seed | Team size | Dishes | Score | Star thresholds | Stars |
|---|---:|---:|---:|---|---:|
| 808 | 2 | 7 | 682 | 350 / 700 / 1040 | 1 |
| 808 | 4 | 11 | 1044 | 610 / 1210 / 1820 | 1 |
| 808 | 8 | 13 | 1212 | 1060 / 2110 / 3170 | 1 |
| 809 | 2 | 7 | 683 | 350 / 700 / 1040 | 1 |
| 809 | 4 | 11 | 1043 | 610 / 1210 / 1820 | 1 |
| 809 | 8 | 13 | 1234 | 1060 / 2110 / 3170 | 1 |
| 810 | 2 | 7 | 684 | 350 / 700 / 1040 | 1 |
| 810 | 4 | 8 | 677 | 610 / 1210 / 1820 | 1 |
| 810 | 8 | 12 | 1085 | 1060 / 2110 / 3170 | 1 |

Mean dishes: **7 < 10 < 12.67**. For each seed, stars at four and eight cooks
are at least the stars at two. Tests also check distinct recipe owners and
concurrent held ingredients assigned to different orders.

Seven-bot step diagnostics from the full suite (12,600 samples per seed):

| Seed | p95 ms | p99 ms |
|---|---:|---:|
| 808 | 0.077584 | 0.099334 |
| 809 | 0.074791 | 0.089208 |
| 810 | 0.077625 | 0.098958 |

Discarding seed 808 as warm-up leaves 25,200 samples across two complete matches;
the larger per-match p95 is **0.077625 ms**, p99 **0.098958 ms**. These are
reported CPU measurements, not unit-test assertions or a GC/browser assessment.
The post-lint focused rerun reported 0.101792 / 0.129708 ms for seed 809 and
0.097625 / 0.122666 ms for seed 810 (p95 / p99), another 25,200 post-warm-up
samples. Timing varies with machine load; neither pass asserts a timing limit.

## Verification

Checks run sequentially with `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, ports 6280/6281/6282 and a separate
900-second subprocess deadline for each command. Every `*.dom.test.ts` and
browser-named test is excluded. No `pnpm perf`, full `pnpm verify`, browser UAT or
DOM test is run under this round's restrictions.

- Full non-DOM/browser Wok Kaki Vitest run: **45 files, 472 tests passed**
  (218.70 seconds), `/tmp/t12-vitest-clean-final.log`.
- After lint-only fixture assertions and equivalent departed-plan filtering were
  corrected: bot and membership regressions **37 tests passed** in two files
  (46.41 seconds), `/tmp/t12-post-lint-final.log`.
- The subsequently strengthened active-route doorway/control/idle-parking test
  passed separately (27 ms test time), `/tmp/t12-doorway-final.log`.
- `pnpm exec tsc -b tsconfig.build.json`: **passed**, `/tmp/t12-tsc-final.log`.
- ESLint on all **12 changed TypeScript files**, `--max-warnings 0`: **passed**,
  `/tmp/t12-eslint-final.log`.
- `pnpm run lint:design`: **passed**, 644 files scanned,
  `/tmp/t12-design-final.log`.
- `git diff --check`: **passed**. No subprocess deadline was reached.

Substantive outcomes are preserved above because this
brief excludes writes to evidence folders.

## Close-out and Requests

Review round 2 implementation awaits independent review and integration UAT.
The tests establish the stated seeded and fixture behaviours; they do not prove
all-dish competence, arbitrary human traffic, browser cost or absence of GC
pauses. No visual evidence has been generated or inspected in this round.

Claude: run and inspect the requested
TV/phone UAT, log the next-round choice and the existing team-control question,
and arrange the harness extension/GC measurement. Trackers and evidence remain
integration work. No stale controller-size failure or untested retreat claim is
carried forward from round 1.
