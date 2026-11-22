# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 280 | 20.63232421875 | 61.49853515625 | 70.5302734375 |
| clearMs | 280 | 22.054931640625 | 45.418701171875 | 55.21240234375 |

Clamped input samples: 7 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 34; max inversion: 13.80078125 ms (D-388).

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry6-1121`
Commit: `2bb3d2c1c9682057ba32d9e23a68afa0bf14dcc2`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1433.3 | completed |
| Join Soak 1 | 258.3 | completed |
| Join Soak 2 | 235.1 | completed |
| Join Soak 3 | 238.8 | completed |
| Join Soak 4 | 220.8 | completed |
| Join Soak 5 | 238.0 | completed |
| Join Soak 6 | 224.5 | completed |
| Join Soak 7 | 243.9 | completed |
| Join Soak 8 | 243.7 | completed |
| Soak 1 | 119.9 | joined |
| Soak 2 | 118.2 | joined |
| Soak 3 | 121.8 | joined |
| Soak 4 | 106.1 | joined |
| Soak 5 | 120.4 | joined |
| Soak 6 | 108.6 | joined |
| Soak 7 | 125.3 | joined |
| Soak 8 | 120.7 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-soak-host.jpg](01-host-soak-host.jpg) | | |
| ![02-phone1-soak-phone.jpg](02-phone1-soak-phone.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
