# K-04-layout-engine UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- K-04-layout-engine --phones 1 --out k13-r6`
Commit: `851649471f6f5f62b4eddd3234648d21a9205325`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| stick-faces-667x375 | 616.1 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-failure.png](01-host-failure.png) | | |
| ![02-phone1-failure.png](02-phone1-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
