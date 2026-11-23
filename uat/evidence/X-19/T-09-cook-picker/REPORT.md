# T-09-cook-picker UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-09-cook-picker --phones 4 --timeout-min 20 --max-mb 32 --out batch3-1124`
Commit: `4231e3f05bb099d98854606d3f67975cb5f1920d`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1273.7 | completed |
| Open TV picker | 132.8 | completed |
| TV expands game | 245.4 | completed |
| Focus ○ Start | 170.0 | completed |
| Start selected game | 167.8 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1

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
| ![04-phone3-failure.png](04-phone3-failure.png) | | |
| ![02-phone1-failure.png](02-phone1-failure.png) | | |
| ![03-phone2-failure.png](03-phone2-failure.png) | | |
| ![01-host-failure.png](01-host-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
