# C-29d-production-chip UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 60 --max-mb 32 --out batch6-3p-1124`
Commit: `69e1d4025aff957f9db2d310e112333be1d497d4`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 4.8 | completed |
| install host clock | 4.0 | completed |
| Create room through host page | 917.5 | completed |
| click Join | 32.3 | completed |
| click Join | 45.3 | completed |
| click Join | 46.7 | completed |
| click Pick a game | 34.4 | completed |
| TV expands game | 561.5 | completed |
| Focus ○ Start | 245.9 | completed |
| Start selected game | 234.8 | completed |
| Ready seat 1 with own Circle | 175.0 | completed |
| Ready seat 2 with own Circle | 144.0 | completed |
| Ready seat 3 with own Circle | 178.9 | completed |
| clock.runFor blocked (600 ms) | 1686.9 | completed |
| settle room chip measurement and fade | 1807.5 | completed |
| clock.runFor blocked (600 ms) | 1639.9 | completed |
| settle room chip measurement and fade | 1664.0 | completed |
| capture wok-kaki-tutorial | 8138.8 | completed |
| clock.runFor blocked (600 ms) | 1652.0 | completed |
| clock.runFor blocked (100 ms) | 253.7 | completed |
| press tutorial button | 18.7 | completed |
| clock.runFor blocked (200 ms) | 643.9 | completed |
| tutorial input acknowledgement | 769.2 | completed |
| clock.runFor blocked (100 ms) | 266.2 | completed |
| clock.runFor blocked (100 ms) | 262.6 | completed |
| clock.runFor blocked (100 ms) | 313.0 | completed |
| clock.runFor blocked (100 ms) | 255.5 | completed |
| clock.runFor blocked (100 ms) | 266.9 | completed |
| clock.runFor blocked (100 ms) | 260.1 | completed |
| clock.runFor blocked (100 ms) | 312.9 | completed |
| clock.runFor blocked (100 ms) | 261.0 | completed |
| clock.runFor blocked (100 ms) | 261.5 | completed |
| kitchen | 1.0 | completed |
| settle room chip measurement and fade | 1797.9 | completed |
| clock.runFor blocked (600 ms) | 1771.3 | completed |
| settle room chip measurement and fade | 1850.9 | completed |
| clock.runFor blocked (600 ms) | 1750.7 | completed |
| settle room chip measurement and fade | 1915.1 | completed |
| capture wok-kaki-kitchen | 8621.3 | completed |
| PERF-023 full production round ends | 900002.5 | failed |
| tabao-rush: production chip flow | 930419.4 | failed |
| Fatal / aborted: Error: PERF-023 full production round ends; last predicate value: not sampled timed out after 900000 ms<br>    at Timeout.<anonymous> (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:236:39)<br>    at listOnTimeout (node:internal/timers:685:17)<br>    at process.processTimers (node:internal/timers:618:7) | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1

Soft check failures:
None

Independent step failures:
- Fatal / aborted: Error: PERF-023 full production round ends; last predicate value: not sampled timed out after 900000 ms
    at Timeout.<anonymous> (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:236:39)
    at listOnTimeout (node:internal/timers:685:17)
    at process.processTimers (node:internal/timers:618:7)

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-wok-kaki-tutorial-1920.jpg](01-host-wok-kaki-tutorial-1920.jpg) | | |
| ![02-host-wok-kaki-tutorial-1280.jpg](02-host-wok-kaki-tutorial-1280.jpg) | | |
| ![14-host-wok-kaki-kitchen-1920.jpg](14-host-wok-kaki-kitchen-1920.jpg) | | |
| ![15-host-wok-kaki-kitchen-1280.jpg](15-host-wok-kaki-kitchen-1280.jpg) | | |
| ![16-host-failure.png](16-host-failure.png) | | |
| ![19-phone3-failure.png](19-phone3-failure.png) | | |
| ![18-phone2-failure.png](18-phone2-failure.png) | | |
| ![17-phone1-failure.png](17-phone1-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![03-host-tutorial-to-kitchen-chip-clearance-1920-frame01.jpg](03-host-tutorial-to-kitchen-chip-clearance-1920-frame01.jpg) | | |
| ![04-host-tutorial-to-kitchen-chip-clearance-1920-frame02.jpg](04-host-tutorial-to-kitchen-chip-clearance-1920-frame02.jpg) | | |
| ![05-host-tutorial-to-kitchen-chip-clearance-1920-frame03.jpg](05-host-tutorial-to-kitchen-chip-clearance-1920-frame03.jpg) | | |
| ![06-host-tutorial-to-kitchen-chip-clearance-1920-frame04.jpg](06-host-tutorial-to-kitchen-chip-clearance-1920-frame04.jpg) | | |
| ![07-host-tutorial-to-kitchen-chip-clearance-1920-frame05.jpg](07-host-tutorial-to-kitchen-chip-clearance-1920-frame05.jpg) | | |
| ![08-host-tutorial-to-kitchen-chip-clearance-1920-frame06.jpg](08-host-tutorial-to-kitchen-chip-clearance-1920-frame06.jpg) | | |
| ![09-host-tutorial-to-kitchen-chip-clearance-1920-frame07.jpg](09-host-tutorial-to-kitchen-chip-clearance-1920-frame07.jpg) | | |
| ![10-host-tutorial-to-kitchen-chip-clearance-1920-frame08.jpg](10-host-tutorial-to-kitchen-chip-clearance-1920-frame08.jpg) | | |
| ![11-host-tutorial-to-kitchen-chip-clearance-1920-frame09.jpg](11-host-tutorial-to-kitchen-chip-clearance-1920-frame09.jpg) | | |
| ![12-host-tutorial-to-kitchen-chip-clearance-1920-frame10.jpg](12-host-tutorial-to-kitchen-chip-clearance-1920-frame10.jpg) | | |
| ![13-strip-tutorial-to-kitchen-chip-clearance-1920.jpg](13-strip-tutorial-to-kitchen-chip-clearance-1920.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
