# F-11 — Shared UAT helpers

Requirement: NFR-TEST. D-313. Shared UAT helpers, through six rounds and five reviews (F-11.review1–5).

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

Final evidence, every still and strip looked at by the integrator (2026-11-20):

- `uat/evidence/R-19-rabakz-phone-polish/f11-round5` (21/21, commit `521a938b`, round 5 helpers).
  Stills 15 and 32 show main's known clipped third Results button at 844 × 390, which C-30 fixes.
- `uat/evidence/T-10-tutorial/f11-round16` (9/9, commit `3265e074`, round 6 helpers). Only phone 1's
  Ready retries (2 presses at each of the three Ready steps), which is the platform bug T-19; every
  other press landed first time; no click timeouts or zero-press flags. Round 15 failed on a 279 s
  step under heavy load (limit 260 s); its two host errors (426, `net::ERR_ABORTED`) came from the
  teardown after that timeout. The step took 214.7 s in round 16, a thin margin: see Known limits.
- `uat/evidence/K-10-selected-card/f11-round3` (all 7 steps, the four PP-005 checks, commit `01fbc40a`).
  Rounds 1 and 2 passed the 667 × 375 checks, then failed at the resize to 844 × 390: the phone now
  goes fullscreen when a game starts (`apps/web/src/phone-fullscreen.ts`, K-12) and Chromium refuses
  to resize a fullscreen window. The script now leaves fullscreen before each resize; its stills are
  taken outside fullscreen, with the CSS viewport set explicitly. No retries.

Earlier runs (T-10 rounds 11 to 14, R-19 rounds 1 to 4) are superseded by these.

## Known limits

- T-10's "After a completed real round" step plays a 3:30 round in real time and can pass its 260 s
  limit on a loaded machine. Stepping the paused clock through that round is left for T-10b.
- `abort()` (`tools/uat/harness.ts:59-60`) records only the innermost active step. Accepted: after an
  abort only the innermost active step is recorded, and the runner's save captures the error.
- Failure shots are taken only in the outermost step, so an outer action that catches a nested step's
  failure and carries on gets none; no script does this.

## Round 5

- M1: corrected the evidence paths, commit and T-19 attribution.
- S1: REPORT.md flags every nonzero click-timeout count.
- S2: REPORT.md flags zero-press success, including T-10 cross state and ended paths.
- S3: nested steps restore outer notes, active step, error expectations and crash rejection.
- S4: room creation has an 80-second step deadline and timed WebSocket diagnostics alongside
  console and HTTP requests; a simulated failure past 60 seconds tests diagnostic retention.

## Validation

Checks run one at a time with VITEST_MAX_WORKERS=2; each limited to 15 minutes:

- `pnpm exec vitest run tools/uat`: 5 files, 72 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript and JavaScript files: passed.
- `node --check uat/slices/T-10-tutorial.mjs`: passed.

Tests cover early/late orWhen acknowledgement, Ready tick-name regex matching, detached
attribute reads, click timeouts, bounded dropped taps, toggle stability and 300 ms paused-clock
advancement, excluded yield time, the pure animation predicate and page errors, alongside the
existing harness, runner, core and thumb tests.

## Close-out

Code, tests and evidence are complete. Closure needs a clean review; the integrator updates the trackers at merge.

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
