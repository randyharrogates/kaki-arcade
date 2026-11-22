# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry3-1121`
Commit: `2bb3d2c1c9682057ba32d9e23a68afa0bf14dcc2`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1355.7 | completed |
| Join Soak 1 | 238.4 | completed |
| Join Soak 2 | 238.1 | completed |
| Join Soak 3 | 237.7 | completed |
| Join Soak 4 | 237.7 | completed |
| Join Soak 5 | 224.9 | completed |
| Join Soak 6 | 239.4 | completed |
| Join Soak 7 | 222.0 | completed |
| Join Soak 8 | 222.9 | completed |
| Soak 1 | 115.7 | joined |
| Soak 2 | 121.7 | joined |
| Soak 3 | 109.0 | joined |
| Soak 4 | 119.4 | joined |
| Soak 5 | 107.3 | joined |
| Soak 6 | 107.6 | joined |
| Soak 7 | 107.9 | joined |
| Soak 8 | 106.0 | joined |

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
