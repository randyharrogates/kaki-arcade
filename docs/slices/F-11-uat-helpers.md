# F-11 — Shared UAT helpers

Requirement: NFR-TEST. D-313. Round 5 addresses F-11.review3.md findings M1 and S1–S4.

Shared helpers cover bounded paused-host-clock polling, phone toggle acknowledgement,
caller-labelled Ready sequences, room/phone storage resets, animation settling and exactly
one visible crossfade match. T-10 retains gameplay assertions and local cross, chop, counter
and lesson helpers; R-19 uses shared polling and animation settling and has no Ready caller.

Ready proof first waits for exactly one visible phone button. After a completed click it accepts
that phone's aria-pressed state or the caller's narrow game-transition condition (`orWhen`).
It rechecks after 300 ms before success; `orWhen` cannot succeed before a completed click.
T-10 supplies the Ready/tick regex explicitly. Its second-round picker disappearance proof
uses a unique picker first waited visible; its tutorial start checks tutorial visibility.
Click timeouts are separate notes and do not unlock orWhen. Helpers record per-call press,
hold or push counts in step notes; run.json retains them and REPORT.md flags counts above one as
retried; every nonzero click-timeout count is flagged, as is zero-press success. Chop records one hold; square-up records one push per continuous action.

Polling caps simulated advancement and real work, excluding measured 30 ms network yields;
failures include actual wall time. Animation settling ignores paused animations, requires two
quiet Node-timer polls even on paused-clock pages, retains a Node deadline and surfaces page errors with their message.

## Evidence

Both runs were made at commit `a0f9f908`:

- `uat/evidence/T-10-tutorial/f11-round13` (9/9).
- `uat/evidence/R-19-rabakz-phone-polish/f11-round4` (21/21).

Phone 1's Ready retries (2 presses in all three Ready steps) are the platform bug T-19,
not a helper fault. Runs from round 5 onwards will follow round 5's helper changes.

Reruns on the round 5 and round 6 helpers, every still and strip looked at by the integrator (2026-11-20):

- `uat/evidence/R-19-rabakz-phone-polish/f11-round5` (21/21, round 5 helpers).
- `uat/evidence/T-10-tutorial/f11-round16` (9/9, commit `3265e074`, round 6 helpers). Only phone 1's
  Ready retries (2 presses at each of the three Ready steps), which is T-19; every other press landed first time;
  no click timeouts or zero-press flags. Round 15 failed on a 279 s step under heavy load (limit 260 s), not a helper fault.
- `uat/evidence/K-10-selected-card/f11-round3` (4/4, commit `01fbc40a`). Rounds 1 and 2 failed before any
  check: the phone now goes fullscreen when a game starts (`apps/web/src/phone-fullscreen.ts`) and Chromium
  refuses to resize a fullscreen window; the script now leaves fullscreen before each resize. No retries.

The integrator inspected every still and strip and filled the REPORT.md columns of T-10 f11-round16 and K-10 f11-round3.

## Round 5

- M1: corrected the evidence paths, commit and T-19 attribution.
- S1: REPORT.md flags every nonzero click-timeout count.
- S2: REPORT.md flags zero-press success, including T-10 cross state and ended paths.
- S3: nested steps restore outer notes, active step, error expectations and crash rejection.
- S4: room creation has an 80-second step deadline and timed WebSocket diagnostics alongside
  console and HTTP requests; a simulated failure past 60 seconds tests diagnostic retention.

## Validation

Checks run one at a time with VITEST_MAX_WORKERS=2; each limited to 15 minutes:

- `pnpm exec vitest run tools/uat`: 5 files, 69 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript and JavaScript files: passed.
- `node --check uat/slices/T-10-tutorial.mjs`: passed.

Tests cover early/late orWhen acknowledgement, Ready tick-name regex matching, detached
attribute reads, click timeouts, bounded dropped taps, toggle stability and 300 ms paused-clock
advancement, excluded yield time, the pure animation predicate and page errors, alongside the
existing harness, runner, core and thumb tests.

## Close-out

Round 5 fixes are ready for integrator review. Closure requires round 5 reruns, complete
visual inspection and independent review.

## Requests

Integrator: fill in round 5 reruns using KAKI_PORT_WEB=4920, KAKI_PORT_SIGNAL=4921 and
KAKI_PORT_UAT=4922; inspect all stills/strips and attempt counts, complete the evidence report
columns, then handle shared trackers and closure through the normal workflow.

## Round 6

Requirement: NFR-TEST. Addresses review 4 B1, S-A and the requested S-B items.

- B1: nested steps copy the outer expected-error list and restore it on exit. A regression
  test registers an outer expectation and emits the matching error inside the nested step.
  Confirmed that this test fails against round 5 code. A separate test checks that inner
  registrations do not leak into the outer step.
- S-A: changed K-10's “Room created and two phones seated through real pairing” step from
  the default 60 seconds to 120 seconds. Checked every `uat/slices/*.mjs` room-creation call:
  this is the only step needing a timeout change; T-10's “New room with reduced motion and
  leader skip at step two” already uses 120 seconds, and all other calls are outside steps.
  Added the enclosing-step timeout rule to `docs/UAT.md`.
- S-B: the report header explains retries, zero presses and click-timeout flags. Nested
  failures take failure shots only in the outermost step; a three-level regression test
  checks that all steps fail and shots are taken once with the outer step active.
- Validation: all four requested checks passed sequentially, each with
  `VITEST_MAX_WORKERS=2` and a 15-minute limit: `pnpm exec vitest run tools/uat`
  (5 files, 72 tests), `pnpm exec tsc -b tsconfig.build.json`, ESLint on all changed
  TypeScript and JavaScript files, and `node --check uat/slices/K-10-selected-card.mjs`.
