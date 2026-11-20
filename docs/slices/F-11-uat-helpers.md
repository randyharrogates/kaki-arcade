# F-11 — Shared UAT helpers

Requirement: NFR-TEST. D-313. Round 3 addresses F-11.review1.md findings 1–8,
plus the requested documentation and robustness changes in 9–10.

Shared helpers cover bounded paused-host-clock polling, phone toggle acknowledgement,
caller-labelled Ready sequences, room/phone storage resets, animation settling and exactly
one visible crossfade match. T-10 retains gameplay assertions and local cross, chop, counter
and lesson helpers; R-19 uses shared polling and animation settling and has no Ready caller.

Ready proof first waits for exactly one visible phone button. After a press attempt it accepts
that phone's aria-pressed state or the caller's narrow game-transition condition (`orWhen`).
It rechecks after 300 ms before success; `orWhen` cannot succeed before a press attempt.
T-10 supplies the Ready/tick regex explicitly. Its second-round picker disappearance proof
uses a unique picker first waited visible; its tutorial start checks tutorial visibility.
Click timeouts count as dropped taps. Every retry helper records per-call press or observation
attempt counts in step notes; run.json retains them and REPORT.md flags counts above one as
retried. Continuous chop and square-up holds record observation attempts, not extra presses.

Polling caps simulated advancement and real work, excluding measured 30 ms network yields;
failures include actual wall time. Animation settling ignores paused animations, requires two
quiet pairs of rAF frames, retains a Node deadline and surfaces page errors with their message.

## Evidence

Committed evidence predates this round's changes:

- `uat/evidence/T-10-tutorial/f11-round11/`: T-10 tutorial, second-round suppression and skip
  evidence. The independent review found the sampled stills consistent with their step names.
- `uat/evidence/R-19-rabakz-phone-polish/f11-round1/`: R-19 phone polish evidence, including
  lock-out, right-answer pulse and team results samples described in the review.

These existing runs do not validate the round 3 implementation. REPORT.md's “What it shows”
and “Looked at by” columns remain for the integrator to complete after inspecting every still
and strip, including those the independent reviewer did not open.

## Validation

Checks run one at a time with VITEST_MAX_WORKERS=2; each finished within ten minutes:

- `pnpm exec vitest run tools/uat`: 5 files, 58 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript and JavaScript files: passed.
- `node --check uat/slices/T-10-tutorial.mjs`: passed.

Tests cover early/late orWhen acknowledgement, Ready tick-name regex matching, detached
attribute reads, click timeouts, bounded dropped taps, toggle stability and 300 ms paused-clock
advancement, excluded yield time, the pure animation predicate and page errors, alongside the
existing harness, runner, core and thumb tests. No browsers or UAT were run in round 3.

## Close-out

Round 3 code and documentation are ready for integrator review and browser reruns. No installs,
commits, tracker edits or evidence acceptance edits were made. Closure awaits fresh UAT,
complete visual inspection and independent review.

## Requests

Integrator: rerun T-10 and R-19 with KAKI_PORT_WEB=4920, KAKI_PORT_SIGNAL=4921 and
KAKI_PORT_UAT=4922; inspect all stills/strips and retry counts, complete the evidence report
acceptance columns, then handle shared trackers and closure through the normal workflow.
