# C-105 — Preserve an unsampled stick flick

## Goal and requirements

Preserve a short stick excursion through phone send coalescing and host sampling
(CTRL-001, PLAT-030, TR-064; D-355), without delaying held input or changing the wire contract.

## Acceptance

- Round 110's receive-left, receive-neutral, sample sequence yields left for one step,
  then neutral. Button edge behaviour remains unchanged.
- A phone press/release inside a capped send interval sends the excursion before neutral,
  including when backpressure initially refuses the send; the 120 Hz cap still applies.
- Newest non-neutral input wins immediately on every sample. Releasing already sampled
  input does not produce another excursion.
- A reversal before release retains the largest squared-magnitude unsampled stick vector;
  earliest wins ties, so -1 → +1 → 0 yields -1 once, then neutral.
- Identical received sequences produce identical sampled frames.
- A missed 80 ms picker flick moves exactly one tile; a gameplay excursion moves the cook
  for one step only.

## Implementation

`packages/sim-core/src/input.ts` keeps a preallocated per-seat excursion vector and magnitude.
Only accepted newer ticks contribute. Sampling uses the latch only when both current stick
axes are zero, then clears it. Other axes (including tilt) remain newest-state values.
Reset, pause discard and stale release clear the latch. Existing sequencing, button queues,
late-button recovery and button masks retain their behaviour. Sampled seq/age still describe
the newest applied packet, even when the sampled stick comes from an earlier excursion.

`packages/netcode/src/input-sender.ts` retains the largest unsent quantised stick vector,
using the same tie rule. A released excursion goes out on the next permitted send and neutral
on the existing following tick. A refused send does not consume the latch or sequence.
Held input follows the existing immediate/capped path and normal heartbeat cadence; no queue,
new wire fields, extra idle frames, dependencies or game-specific production code were added.
Neutral here means zero: the controller's existing physical dead zone is applied before
transmission. Rules retain their own gameplay thresholds unchanged.

The existing duplicate-release test had explicitly expected an unsampled queued axis value
to disappear. Its exact expected axes now require the preserved excursion, with an added
next-step neutral assertion; all original button and deferral assertions remain strict.

## Validation and evidence

- `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run packages/sim-core/src packages/netcode/src --exclude '**/*.dom.test.ts'`: **377/377**, 15 files.
- `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all six changed TypeScript files, with `--max-warnings 0`: passed.
- `pnpm run lint:design`: passed, 769 files scanned.
- Logs: `uat/evidence/C-105-stick-flick-latch/`.

Pure-game regressions are in `packages/netcode/src/stick-game.test.ts`, so no game production
or test files needed changing. The tests call the real pure game step with borrowed buffer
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
> by current neutral at the normal cadence. The host retains the largest unsampled stick
> vector (earliest on equal squared magnitude) until one simulation step consumes it when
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
Requirements: CTRL-001 and PLAT-030 (generic preservation), TR-064 and D-355 (TV picker regression).
Evidence: `uat/evidence/C-105-stick-flick-latch/`; integration UAT/review pending.
No commit made: the issue brief explicitly prohibits git.
