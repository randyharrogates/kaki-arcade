# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 253 | 24.42578125 | 62.51025390625 | 81.837890625 |
| clearMs | 250 | 23.40966796875 | 48.0693359375 | 76.138671875 |

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry4-1121`
Commit: `2bb3d2c1c9682057ba32d9e23a68afa0bf14dcc2`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1353.2 | completed |
| Join Soak 1 | 238.6 | completed |
| Join Soak 2 | 238.4 | completed |
| Join Soak 3 | 252.9 | completed |
| Join Soak 4 | 236.4 | completed |
| Join Soak 5 | 220.4 | completed |
| Join Soak 6 | 222.7 | completed |
| Join Soak 7 | 239.6 | completed |
| Join Soak 8 | 226.3 | completed |
| Soak 1 | 117.1 | joined |
| Soak 2 | 121.4 | joined |
| Soak 3 | 114.9 | joined |
| Soak 4 | 119.7 | joined |
| Soak 5 | 105.5 | joined |
| Soak 6 | 106.6 | joined |
| Soak 7 | 108.4 | joined |
| Soak 8 | 107.9 | joined |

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
