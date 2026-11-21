# T-18-served-dishes UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-18-served-dishes --phones 8 --timeout-min 20 --max-mb 32 --out t21-r1`
Commit: `3935db19aa976341b4fd2b6a41a4c6867fec9429`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| full kopi servings at 1920 | 2171.7 | failed |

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

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
