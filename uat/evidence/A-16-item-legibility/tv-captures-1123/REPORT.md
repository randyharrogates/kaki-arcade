# ZZ-a16-tv UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Integrator TV capture for A-16 r11 (temporary, not committed).

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs ZZ-a16-tv --phones 1 --timeout-min 10 --max-mb 64 --out tv4-1123`
Commit: `b8cf2b4ffc967c26c50c420ffa9e083de4b12f9e`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| scenes players=8 | 24412.2 | completed |
| scenes players=8&versus=1 | 22848.4 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Soft check failures:
None

Independent step failures:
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
