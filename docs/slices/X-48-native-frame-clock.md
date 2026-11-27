# X-48 · Native animation frames during performance measurement

PERF-001

## Close-out

The 27 November Wok Kaki production benchmark calibrated the empty host at 16.7 ms, then recorded only integral frame intervals during play. Its 13,225 samples in 211.67 seconds exceeded the number of refreshes expected at 60 Hz. The TV menu driver installed Playwright’s clock when acknowledging a controller press. Resuming that clock left its substitute animation-frame scheduler in place for the measured round.

Busiest-round benchmarks now navigate the TV with the normal controller and native host clock. The runner checks for Playwright clock installation before setup and at both round boundaries. The shared tracker also recognises implicit installation through fast-forward and date-setting calls. Ordinary UAT retains clock-paused navigation where it needs repeatable evidence.

The focused menu, clock-helper and benchmark suites passed 101 tests. The menu regression starts a game in both modes and counts clock installations. Additional cases reject an explicitly or implicitly installed clock before or during a measured round.

Review: clean.

## Requests

Repeat both production eight-controller benchmarks on the 60 Hz displays. Keep the 16.7 ms p95 and 50 ms maximum budgets. Treat the earlier collected intervals as synthetic-clock diagnostics.

## Production results

On both games Chrome reported a 0.1 ms clock tick and macOS reported 60 Hz at each endpoint. The eight-player Wok Kaki round sampled 12,674 frames, with p95 17.4 ms and maximum 33.4 ms. Ali Bomb sampled 13,118 frames, with p95 17.4 ms and maximum 33.3 ms. Neither recorded a browser long task. Both missed the 16.7 ms p95 budget. These runs establish the frame interval distribution. They do not establish the cause. [Wok Kaki report](../../uat/evidence/tabao-rush-console/native-clock-1127/PERF.md) · [Ali Bomb report](../../uat/evidence/peek-poker-console/native-clock-1127/PERF.md)
