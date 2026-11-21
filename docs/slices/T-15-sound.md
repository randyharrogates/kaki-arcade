# T-15 — Wok Kaki kitchen percussion

Goal: give Wok Kaki the chosen set A action cues through the existing TV audio engine.
Requirements: TR-063; DATA-002 (existing host-local settings reused). Decisions: D-314, D-346.

Acceptance: host state transitions select kitchen cues; duplicate bursts are bounded; Effects
zero schedules nothing; original B/C music alternates per round and is ready before Start;
Music and Effects use the existing saved settings; simulation remains pure.

## Implementation

`games/tabao-rush/host/sound.ts` ports the board's set A recipes and synthesis: three partials,
4 ms attack, 130 ms base decay, 70 ms pulse spacing (144 ms for results), triangle for bases
below 400 Hz and sine otherwise. Every oscillator and gain disconnects on ended. The shared
engine already supplies its limiter, compensation, Effects bus and first-gesture unlock.
No audio files, fetches, timers, persistent audio nodes or second engine were added.

The host calls the detector on published state updates, outside both simulation and render
frames. Session sound history survives remounts and consumes silent/inactive updates. Same
cue bursts collapse to one; a cue may recur after five simulation steps (83.33 ms), no faster
than the board's 83 ms cook-lane staggering. There is no deferred queue. Station work cues
repeat only when a 0.4-second progress beat rises; warnings/completions sound on entry. Tutorial
work can sound, but picker and tutorial entry are silent. Countdown covers the last three
seconds. Trolley warning sounds once with the visual warning at tick 120, before the first move at tick 300;
blocked follows the exposed item-block timestamp. A cook waiting in the path has no blocked
timestamp in current rules and does not add a separate blocked cue.

B/C rotation is already declared in `src/rules/meta.ts`. Existing shell `host.ts` rotates on
successful Start with per-game room snapshot indices; `session-loading.ts` preloads both
tracks before play. Existing `host-sound.ts` routes both channels through saved host-device
settings and unlocks on the first gesture. Menu A is unchanged. These files needed no edits.

## Event → cue table

Set A values below are base Hz / contour / pulse count. Positive/negative contours step
up/down two semitones per pulse; magnitudes greater than one also glide within each note.

| Kitchen event | Cue | Set A recipe |
|---|---|---|
| Pick up | pickup | 440 / 1 / 1 |
| Put down | putdown | 330 / -1 / 1 |
| Throw | throw | 350 / 2 / 1 |
| Catch | catch | 660 / -1 / 2 |
| Dash | dash | 220 / 3 / 1 |
| Chop step | chop | 260 / 0 / 1 |
| Chopping finished | chopped | 520 / 1 / 2 |
| Wok or pan cooking starts | cooking | 180 / 2 / 3 |
| Cooking finished (also washing finished) | cooked | 620 / 1 / 3 |
| Food about to burn | warning | 740 / -1 / 3 |
| Fire starts | fire | 150 / -2 / 3 |
| Use extinguisher | extinguish | 200 / 3 / 3 |
| Wash step | wash | 390 / 2 / 2 |
| Plate up / assembly complete | plate | 780 / 0 / 2 |
| Order served | served | 880 / 1 / 3 |
| Wrong dish / rejected action | wrong | 240 / -1 / 2 |
| New order | order | 550 / 1 / 2 |
| Order running out | impatient | 690 / -1 / 3 |
| Order expired | expired | 290 / -1 / 3 |
| Trolley coming | trolley | 460 / 0 / 3 |
| Trolley blocked by item | blocked | 190 / -1 / 2 |
| Lunch rush starts | rush | 580 / 1 / 4 |
| Round countdown | countdown | 420 / 0 / 1 |
| Round finished | finished | 390 / -1 / 5 |
| Stars earned | stars | 660 / 1 / 6 |
| Round starts | start | Reuses lunch rush: 580 / 1 / 4 |
| Food burns | burnt | Reuses wrong dish: 240 / -1 / 2 |
| Fire goes out | fireOut | Reuses catch: 660 / -1 / 2 |

## Verification

Targeted only, sequential, VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; each command limited to ten minutes.

- `host/sound.test.ts` and `src/levels/levels.test.ts`: 125 tests passed, including event
  transitions, eight-cook burst/mute, every voice's cleanup, B/C/B rotation and purity scanner.
- `pnpm exec tsc -b tsconfig.build.json`: passed after correcting tuple/fixture types.
- ESLint on five changed TypeScript files: passed after correcting lint findings.
- `pnpm run lint:design`: passed, 669 files scanned.
- `pnpm run build` (once): passed, including final TypeScript check. Budget output:
  - `PERF-022 shell (landing to lobby, one menu encoding): 840049 bytes gzip / 1500000`
  - `PERF-022 shell without music: 356891 bytes gzip`
  - `PERF-022 /privacy: 737073 bytes gzip / 1500000`
  - `PERF-022 /credits: 737073 bytes gzip / 1500000`
  - `PERF-022 /tv-help: 728498 bytes gzip / 1500000`
  - `PERF-023 tabao-rush: 6911662 bytes gzip / 8000000 (largest round: zi-char-test-kitchen)`
  - `PERF-023 peek-poker: 4046689 bytes gzip / 8000000`
  - `PERF-023 rabakz: 7541510 bytes gzip / 8000000`
  Vite emitted config-loader, large-chunk and ineffective dynamic-import warnings; no budget
  or build failure.

No browser, DOM, server, network, install, full-suite, UAT or performance run was performed.
0 bytes of new audio assets. TV scheduling/frame/memory budgets are not assessed by unit tests.

## Batch UAT

1. Unlock sound with the TV's first gesture. Start Wok Kaki with eight bots; listen through a
   busy round for handling, throwing/catching, chopping, washing, cooking and serving. Listen
   for distinct warnings, no harsh stacking, and no delayed backlog after activity stops.
2. Use fire-enabled and trolley levels; verify burn, fire, extinguisher, fire-out, trolley
   warning/block and lunch-rush cues; confirm countdown, results and stars.
3. Change Music and Effects separately in TV settings/pause controls. Set each to zero and
   restore it; ensure only its channel changes. Reload and confirm both saved levels remain.
4. Start three Wok Kaki rounds: hear Arcade bright, Gamelan pop, Arcade bright. Pause/resume
   and screen remount must not advance rotation. Return to menu: hear Kopitiam lo-fi.
5. Verify no music requests during play, and assess PERF-001/002/030 on the batch hardware.

## Close-out

TR-063 implementation: `host/sound.ts`, `host/screen.ts`, `host/model.ts`; automated coverage:
`host/sound.test.ts`, existing `src/levels/levels.test.ts`. Music/loading/settings reuse existing
integration unchanged. DATA-002 remains supplied by shared host-device settings. Listening
UAT, hardware performance and independent Claude review remain pending; no claim of closure.

Outside game: `packages/platform/src/sound.ts` adds optional frequency scheduling/ramp methods
to the structural oscillator port, a small game-neutral typing addition for Web Audio glides.
This adds no runtime service or behaviour. This slice note is the only other outside file.

## Requests

Integrator: run the batch listening UAT and performance checks above, then independent review.
No contract, dependency, tracker or asset changes requested. No commits made, per round brief.

## Review 1 fixes — round 2b (TR-063; D-346)

1. Work cues now use `floor(progress / (0.4 * STEPS_PER_SECOND))` crossings for chop,
   wash and assembly, and the same beat for extinguishing. Completion remains a separate
   transition cue. The real held-Circle full-WORK_STEPS chop test hears seven work cues and
   one completion; 60 extinguish progress steps produce two cues.
2. Served and expired use each kitchen's public running totals, emitting once per rise even
   if the total rises by two and intermediate publications were skipped. These two cues bypass
   the five-step burst throttle so consecutive increases cannot be lost. Refused remains a
   best-effort order event.
3. Trolley sounds once on the same warning crossing/window as panels.ts (tick 120), never
   on movement, blockage or reversal. The timing test calls advanceTrolley and observes real
   moves at ticks 300, 480, 660 and 840, with only one warning at 120.
4. Fresh history past the first second no longer plays start. Rejection fixtures retain the
   real `{ code, ... }` reason object; serviceEvents.step distinguishes repeated rejections
   with the same code and suppresses an already-seen event.
5. Removed per-view JSON serialisation. Order event arrays compare by identity; reusable
   entity/order maps replace per-view Map construction and repeated entity find scans.
6. Batch listening cue reuse: burnt deliberately sounds like wrong; cooked also sounds on
   washing completion. Listen for whether these remain understandable in the busy kitchen.

Round 2b checks (sequential, both requested environment variables set, all below ten minutes):
- Targeted Vitest: sound.test.ts and levels.test.ts — 131 tests passed (2 files).
- `pnpm exec tsc -b tsconfig.build.json` — passed.
- ESLint on sound.ts, sound.test.ts and model.ts — initially found a test non-null assertion;
  replaced it with the known fixture station; rerun passed with zero warnings.

No servers, browser/DOM tests, installs, network, commits or src edits. Batch listening UAT
and hardware performance remain with the integrator; the fixes do not claim those checks.
