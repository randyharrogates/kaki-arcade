# F-11 — Shared UAT helpers

Requirement: NFR-TEST. D-313. Round 4 addresses F-11.review2.md findings 1–8 and room-creation diagnostics.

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
retried. Chop records one hold; square-up records one push per continuous action.

Polling caps simulated advancement and real work, excluding measured 30 ms network yields;
failures include actual wall time. Animation settling ignores paused animations, requires two
quiet Node-timer polls even on paused-clock pages, retains a Node deadline and surfaces page errors with their message.

## Evidence

Committed evidence predates this round's changes:

- `uat/evidence/T-10-tutorial/f11-round12/`: T-10 tutorial, second-round suppression and skip
  evidence. The independent review found the sampled stills consistent with their step names.
- `uat/evidence/R-19-rabakz-phone-polish/f11-round3/`: R-19 phone polish evidence, including
  lock-out, right-answer pulse and team results samples described in the review.

T-10 `f11-round13` is pending the integrator rerun after round 4. These existing runs do not
validate the round 4 implementation. REPORT.md's “What it shows”
and “Looked at by” columns remain for the integrator to complete after inspecting every still
and strip, including those the independent reviewer did not open.

## Validation

Checks run one at a time with VITEST_MAX_WORKERS=2; each finished within ten minutes:

- `pnpm exec vitest run tools/uat`: 5 files, 62 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript and JavaScript files: passed.
- `node --check uat/slices/T-10-tutorial.mjs`: passed.

Tests cover early/late orWhen acknowledgement, Ready tick-name regex matching, detached
attribute reads, click timeouts, bounded dropped taps, toggle stability and 300 ms paused-clock
advancement, excluded yield time, the pure animation predicate and page errors, alongside the
existing harness, runner, core and thumb tests. No browsers or UAT were run in round 4.

## Close-out

Round 4 code and documentation are ready for integrator review and browser reruns. No installs,
commits, tracker edits or evidence acceptance edits were made. Closure awaits fresh UAT,
complete visual inspection and independent review.

## Requests

Integrator: rerun T-10 as f11-round13 with KAKI_PORT_WEB=4920, KAKI_PORT_SIGNAL=4921 and
KAKI_PORT_UAT=4922; inspect all stills/strips and retry counts, complete the evidence report
acceptance columns, then handle shared trackers and closure through the normal workflow.

Room creation now waits 45 seconds for the code and saves all host console messages and
pairing request URL/status/timing/failure diagnostics on failure in run.json and REPORT.md.

The flip-back test fails with the post-acknowledgement stability check replaced by a bare
`return`; the original check was restored. The real test observes acknowledgement, simulates
a late first press during the paused-clock stability window, and requires a third click.
