# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 252 | 23.658935546875 | 65.15185546875 | 84.40283203125 |
| clearMs | 241 | 23.684326171875 | 50.543212890625 | 72.589111328125 |

Clamped input samples: 5 (ordering inversions within calibrated uncertainty, minimum 2 ms).

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry5-1121`
Commit: `2bb3d2c1c9682057ba32d9e23a68afa0bf14dcc2`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1373.7 | completed |
| Join Soak 1 | 250.9 | completed |
| Join Soak 2 | 238.9 | completed |
| Join Soak 3 | 253.0 | completed |
| Join Soak 4 | 220.1 | completed |
| Join Soak 5 | 227.3 | completed |
| Join Soak 6 | 241.2 | completed |
| Join Soak 7 | 238.7 | completed |
| Join Soak 8 | 223.9 | completed |
| Soak 1 | 118.9 | joined |
| Soak 2 | 120.7 | joined |
| Soak 3 | 110.0 | joined |
| Soak 4 | 104.2 | joined |
| Soak 5 | 108.6 | joined |
| Soak 6 | 121.3 | joined |
| Soak 7 | 117.6 | joined |
| Soak 8 | 106.7 | joined |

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
