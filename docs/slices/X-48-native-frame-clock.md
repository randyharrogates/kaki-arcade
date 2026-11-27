# X-48 · Native animation frames during performance measurement

PERF-001

## Close-out

The 27 November Wok Kaki production benchmark calibrated the empty host at 16.7 ms, then recorded only integral frame intervals during play. Its 13,225 samples in 211.67 seconds exceeded the number of refreshes expected at 60 Hz. The TV menu driver installed Playwright’s clock when acknowledging a controller press. Resuming that clock left its substitute animation-frame scheduler in place for the measured round.

Busiest-round benchmarks now navigate the TV with the normal controller and native host clock. The runner checks for Playwright clock installation before setup and at both round boundaries. The shared tracker also recognises implicit installation through fast-forward and date-setting calls. Ordinary UAT retains clock-paused navigation where it needs repeatable evidence.

The focused menu, clock-helper and benchmark suites passed 101 tests. The menu regression starts a game in both modes and counts clock installations. Additional cases reject an explicitly or implicitly installed clock before or during a measured round.

Review: clean.

## Requests

Repeat both production eight-controller benchmarks on the 60 Hz displays. Keep the 16.7 ms p95 and 50 ms maximum budgets. Treat the earlier collected intervals as synthetic-clock diagnostics.
