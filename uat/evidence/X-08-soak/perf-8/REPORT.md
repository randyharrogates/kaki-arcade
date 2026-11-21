# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless`
Commit: `70847c3d39587b1b83d56a46fb26797a2b4b1d9e`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1352.7 | completed |
| Join Soak 1 | 258.8 | completed |
| Join Soak 2 | 222.1 | completed |
| Join Soak 3 | 240.4 | completed |
| Join Soak 4 | 221.8 | completed |
| Join Soak 5 | 220.8 | completed |
| Join Soak 6 | 238.0 | completed |
| Join Soak 7 | 223.8 | completed |
| Join Soak 8 | 240.2 | completed |
| Soak 1 | 115.4 | joined |
| Soak 2 | 105.7 | joined |
| Soak 3 | 118.0 | joined |
| Soak 4 | 107.4 | joined |
| Soak 5 | 105.5 | joined |
| Soak 6 | 118.0 | joined |
| Soak 7 | 108.8 | joined |
| Soak 8 | 115.6 | joined |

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
