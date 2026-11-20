# T-12 — Wok Kaki bots

## Goal

Let a short-handed Wok Kaki crew add useful simulation cooks (TR-053), counting the
whole crew for order rates and star thresholds (TR-006).

## Acceptance

- The leader chooses the total crew, from the human count to eight, in the existing
  cook picker header options action. Each tap cycles to the next size, wrapping at
  eight to the human count. The TV heading shows the current size. The initial
  choice adds no bots.
- Spare seats and characters belong to cooks named Bot; no phone is needed.
- Bot controls use the same movement, inventory, station and service transitions as
  human controls. The policy is pure; order selection follows the seeded orders.
- An idle human and a bot complete chicken rice during level 1's real round.
- A human crossing a single-tile doorway has priority over a bot approaching it.
- Twenty seeds, varied spawn assignments, seven bots with one idle human and seven
  bots with no human maintain inventory progress in each 60-second window.
- Eight cooks, seven bots: after a warm-up round, measure at least 10,000 steps
  against PERF-040's 1.67 ms p95 / 3.34 ms p99 limits.

## Implementation

One bot owns the current recipe in each kitchen to avoid duplicate portions. Other
bots recover burnt food and wash and restock returned containers. The recipe cook
fetches containers and missing ingredients, prepares them, assembles and serves.
Task and work-position reservations use stable cook order. Idle cooks select open
floor with four exits, away from the recipe cook and cached routes. Automatic
cooking does not require a cook to wait beside the station.

Navigation reserves humans' current tiles and their stick-directed next tiles.
Bots retreat to open floor when a human claims their tile. Other bot positions
and earlier work positions are obstacles. BFS paths live in serialisable game
state; task changes, relevant obstruction changes and stalled movement invalidate
paths. There is no unseeded randomness, clock, host side policy or dependency.

Picker joins replace simulation seats when needed. Bots are already ready and
are marked finished in tutorial lessons; real phones alone receive round results.
The existing order code counts cooks, so bots participate in TR-006 scaling.
The policy is conservative: one recipe cook per kitchen, with other bots doing
cleanup. Recipe completion and traffic fuzz coverage in this round use level 1;
all-dish and later-level visual play coverage remains for integration.

## UAT script

Deferred to Claude's integration batch; no DOM or browser test was run here.
Choose Wok Kaki with one phone, choose two cooks, verify the TV's Bot card, ready,
and leave the phone idle. Observe fetching, preparation, plating and service.
Repeat with eight cooks; walk towards a bot at the doorway and confirm it yields.
Review TV and phone labels using the existing picker panel and controls.

## Verification

Commands ran sequentially with `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, the assigned ports, and a 900-second
subprocess deadline for each command. No deadline was reached.

- `pnpm exec vitest run games/tabao-rush --exclude '**/*.dom.test.ts' --exclude '**/*browser*' --disableConsoleIntercept`:
  44 files passed, one failed; 464 tests passed, one failed (259.88 s).
  All seven TR-053 bot tests passed, including doorway yielding, immutable state
  and cloned-state replay, 40 complete fuzz rounds over 20 seeds with rotated
  spawn assignments, solo chicken-rice service, and eight-cook scaling.
  Picker, level and tutorial conformance passed.
- Existing failure: `src/controller.test.ts:39` expects a 112.2 px play button at
  844 px width; placement returns 110 px. Reproduced the same failure with
  `game.ts`, `cook-picker.ts`, `state.ts` and `tutorial.ts` temporarily restored
  from `HEAD`, then restored the implementation. No unrelated assertion or
  controller-kit code was changed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all seven changed/new TypeScript files, `--max-warnings 0`: passed.
- `pnpm run lint:design`: passed (644 files scanned).
- `git diff --check`: passed.

PERF-040 evidence from the final test run: one complete warm-up round (seed 808),
then 12,600 measured eight-cook steps with seven bots (seed 809), p95 **0.067 ms**,
p99 **0.132291 ms**, below 1.67 / 3.34 ms. Only `step` is timed. This is the
simulation test measurement; the integration performance harness and visual UAT
remain Claude's batch work. Logs are in `/tmp/t12-vitest-final.log`,
`/tmp/t12-baseline-controller.log`, `/tmp/t12-tsc-final.log`,
`/tmp/t12-eslint-final.log` and `/tmp/t12-design-final.log` in this workspace
session; the relevant results are preserved here because the allowed output
paths exclude an evidence folder.

## Close-out

Round 1 implementation awaiting independent review and batched visual UAT. These
finite seeded tests are regression evidence, not a proof for every possible
human obstruction or future kitchen layout.

## Requests

Claude: review, run and inspect the integration UAT, and record tracker/evidence
updates. Review the baseline controller-size failure separately. No commits,
installs, network calls or shared-document edits in this round.
