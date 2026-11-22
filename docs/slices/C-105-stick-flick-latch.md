# C-105 — Preserve an unsampled stick flick

## Goal and requirements

Preserve a short stick excursion through phone send coalescing and host sampling
(NET-005, PLAT-032, TR-064; D-355/D-447), without delaying held input or changing the wire contract.

## Acceptance

- Round 110's receive-left, receive-neutral, sample sequence yields left for one step,
  then neutral. Button edge behaviour remains unchanged.
- A phone press/release inside a capped send interval sends the excursion before neutral,
  including when backpressure initially refuses the send; the 120 Hz cap still applies.
- Newest non-neutral input wins immediately on every sample. Releasing already sampled
  input does not produce another excursion.
- Only the first excursion starting from neutral since the last sample/send is retained.
  Within that excursion a reversal retains the largest squared-magnitude stick vector;
  earliest wins ties, so -1 → +1 → 0 yields -1 once, then neutral.
- Identical received sequences produce identical sampled frames.
- A missed 80 ms picker flick moves exactly one tile; a gameplay excursion moves the cook
  for one step only.

## Implementation

`packages/sim-core/src/input.ts` keeps a preallocated per-seat excursion vector and magnitude.
Only accepted newer ticks contribute. D-447 gates arming on neutral since the last
sample; updates to an already sampled hold cannot arm it. Once that first excursion ends,
later excursions in the same interval cannot replace it. Sampling uses the latch only when both current stick
axes are zero, then clears it. Other axes (including tilt) remain newest-state values.
Reset, pause discard and stale release clear the latch. Existing sequencing, button queues,
late-button recovery and button masks retain their behaviour. Sampled seq/age still describe
the newest applied packet, even when the sampled stick comes from an earlier excursion.

`packages/netcode/src/input-sender.ts` retains the first unsent excursion starting from neutral against the last sent stick,
choosing its largest quantised vector,
using the same tie rule. A released excursion goes out on the next permitted send and neutral
on the existing following tick. A refused send does not consume the latch or sequence.
Held input follows the existing immediate/capped path and normal heartbeat cadence; no queue,
new wire fields, extra idle frames, dependencies or game-specific production code were added.
Neutral here means zero: the controller's existing physical dead zone is applied before
transmission. Rules retain their own gameplay thresholds unchanged.

The existing duplicate-release test had explicitly expected an unsampled queued axis value
to disappear. Its exact expected axes now require the preserved excursion, with an added
next-step neutral assertion; all original button and deferral assertions remain strict.

## Round 1 validation and evidence

- `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run packages/sim-core/src packages/netcode/src --exclude '**/*.dom.test.ts'`: **377/377**, 15 files.
- `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all six changed TypeScript files, with `--max-warnings 0`: passed.
- `pnpm run lint:design`: passed, 769 files scanned.
- Logs: `uat/evidence/C-105-stick-flick-latch/`.

Pure-game regressions moved to `games/tabao-rush/src/rules/stick-game.test.ts`.
The cook movement test enters play by confirming Circle through the real picker rules. The tests call the real pure game step with borrowed buffer
samples. The 80 ms scenario models both receives between simulation steps; it needs no clock
or DOM. Existing input sender cadence and button tests also pass.

No DOM tests, UAT, performance run, full workspace verify or git commands were run, as briefed.
The normal full verification and browser/visual acceptance belong to integration.

## UAT script for integrator

Repeat X-13 rerun 16's deliberate 80 ms cook-picker flicks with the C-105 fix included.
Confirm one highlight movement per flick, held repeat unchanged, neutral stopping, and no
post-pause/reconnect phantom movement. Capture TV/controller stills and a motion strip.
No browser acceptance is claimed by these pure tests.

## Requests

ARCHITECTURE.md §5 describes input sampling. Integrator: append to its Input model paragraph:

> A stick excursion released before a permitted phone send is retained for one send, followed
> by current neutral at the normal cadence. D-447: sender and host retain only the FIRST
> excursion that started from neutral since the last send/sample (last sent/sampled stick
> neutral, or a neutral change/packet applied since then). Within that excursion the largest
> vector wins (earliest on equal squared magnitude). A sampled/sent hold never re-arms it.
> The host consumes the retained vector once when
> the newest stick is neutral. Newest non-neutral stick input always wins immediately;
> sampled holds do not gain latency. Only the first two axes participate; tilt stays current.
> Pause discard, channel reset and stale release clear pending excursions. Sampled sequence
> and age still identify the newest packet. Recorded sampled frames replay unchanged.

Existing unordered unreliable transport can still lose the only frame containing a stick
excursion; this issue preserves received/unsent state and adds no protocol-level analogue
history or reliability guarantee. Late older axis packets remain ignored, as before.

## Close-out

Code: `packages/sim-core/src/input.ts`, `packages/netcode/src/input-sender.ts`.
Tests: `input.test.ts` unsampled stick excursions; `input-edges.test.ts` deferred tick;
`netcode.test.ts` pre-send stick latch; `stick-game.test.ts` picker and cook pure-step checks.
Requirements: NET-005 and PLAT-032 (generic preservation), TR-064 (TV picker regression); D-355/D-447.
Evidence: `uat/evidence/C-105-stick-flick-latch/`; integration UAT/review pending.
Round 1 was committed as fc4edb99 (provided in the round-two brief). No git commands
or further commits were made in round 2, as instructed.


## Round 2 review fixes

D-447 applied on both host and sender. Exact sampled-hold → identical/changed heartbeat →
release regressions assert immediate neutral; sender regressions count frames and assert
neutral at the first allowed 120 Hz tick. A genuine unsent flick still sends its excursion
then neutral; separate excursions retain only the first. Added older-axis rejection,
stale-silence rest and pause/resume discard-call coverage without platform imports in sim-core.
The resume test models global discard on resume and per-seat discard on acknowledgement;
platform's blocked flag itself stays in platform and is not imported into sim-core.

`input-edges.test.ts`'s [1,-1] expectation is retained: the last sampled axes were neutral,
and the deferred packets before that vector also carry neutral axes. This is a genuine
first excursion from neutral under D-447, followed by neutral, so one replay is required.

Round-two validation results and log paths: `uat/evidence/C-105-stick-flick-latch/r2/`.
Requirement IDs: NET-005, PLAT-032, TR-064; D-355/D-447. Integration UAT/review pending.

Round-two combined validation: 1,399 tests passed and one existing expected failure
across 69 files. The initial broad run's three sender-test decoder-name errors were
corrected; the affected 44-test file then passed in full. Both TypeScript builds,
changed-file ESLint and design lint passed. Logs (including the original errors):
`uat/evidence/C-105-stick-flick-latch/r2/`. No tests were loosened.
