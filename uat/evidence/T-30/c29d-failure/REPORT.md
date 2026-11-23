# C-29d-production-chip UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 20 --max-mb 32 --out batch3b-1124`
Commit: `31b95cec17ff6bfced73f312869d842a52083f9d`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 5.3 | completed |
| install host clock | 3.6 | completed |
| Create room through host page | 885.9 | completed |
| click Join | 37.0 | completed |
| click Join | 45.0 | completed |
| click Join | 44.9 | completed |
| click Pick a game | 26.1 | completed |
| TV expands game | 545.7 | completed |
| Focus ○ Start | 241.8 | completed |
| Start selected game | 225.6 | completed |
| Ready seat 1 with own Circle | 119.5 | completed |
| Ready seat 2 with own Circle | 229.0 | completed |
| Ready seat 3 with own Circle | 166.9 | completed |
| clock.runFor blocked (600 ms) | 1756.0 | completed |
| clock.runFor blocked (600 ms) | 1592.8 | completed |
| capture wok-kaki-tutorial | 4709.0 | completed |
| clock.runFor blocked (600 ms) | 1694.4 | completed |
| clock.runFor blocked (100 ms) | 264.1 | completed |
| press tutorial button | 13.2 | completed |
| clock.runFor blocked (200 ms) | 603.2 | completed |
| tutorial input acknowledgement | 723.0 | completed |
| clock.runFor blocked (100 ms) | 304.4 | completed |
| clock.runFor blocked (100 ms) | 276.4 | completed |
| clock.runFor blocked (100 ms) | 275.4 | completed |
| clock.runFor blocked (100 ms) | 266.1 | completed |
| clock.runFor blocked (100 ms) | 338.9 | completed |
| clock.runFor blocked (100 ms) | 300.4 | completed |
| clock.runFor blocked (100 ms) | 318.3 | completed |
| clock.runFor blocked (100 ms) | 262.9 | completed |
| clock.runFor blocked (100 ms) | 316.5 | completed |
| kitchen | 1.1 | completed |
| clock.runFor blocked (600 ms) | 1733.3 | completed |
| clock.runFor blocked (600 ms) | 1754.0 | completed |
| capture wok-kaki-kitchen | 4833.1 | completed |
| tabao-rush: production chip flow | 20880.1 | failed |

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
None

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
| ![18-phone2-failure.png](18-phone2-failure.png) | | |
| ![19-phone3-failure.png](19-phone3-failure.png) | | |
| ![17-phone1-failure.png](17-phone1-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![03-host-tutorial-to-kitchen-chip-clearance-frame01.jpg](03-host-tutorial-to-kitchen-chip-clearance-frame01.jpg) | | |
| ![04-host-tutorial-to-kitchen-chip-clearance-frame02.jpg](04-host-tutorial-to-kitchen-chip-clearance-frame02.jpg) | | |
| ![05-host-tutorial-to-kitchen-chip-clearance-frame03.jpg](05-host-tutorial-to-kitchen-chip-clearance-frame03.jpg) | | |
| ![06-host-tutorial-to-kitchen-chip-clearance-frame04.jpg](06-host-tutorial-to-kitchen-chip-clearance-frame04.jpg) | | |
| ![07-host-tutorial-to-kitchen-chip-clearance-frame05.jpg](07-host-tutorial-to-kitchen-chip-clearance-frame05.jpg) | | |
| ![08-host-tutorial-to-kitchen-chip-clearance-frame06.jpg](08-host-tutorial-to-kitchen-chip-clearance-frame06.jpg) | | |
| ![09-host-tutorial-to-kitchen-chip-clearance-frame07.jpg](09-host-tutorial-to-kitchen-chip-clearance-frame07.jpg) | | |
| ![10-host-tutorial-to-kitchen-chip-clearance-frame08.jpg](10-host-tutorial-to-kitchen-chip-clearance-frame08.jpg) | | |
| ![11-host-tutorial-to-kitchen-chip-clearance-frame09.jpg](11-host-tutorial-to-kitchen-chip-clearance-frame09.jpg) | | |
| ![12-host-tutorial-to-kitchen-chip-clearance-frame10.jpg](12-host-tutorial-to-kitchen-chip-clearance-frame10.jpg) | | |
| ![13-strip-tutorial-to-kitchen-chip-clearance.jpg](13-strip-tutorial-to-kitchen-chip-clearance.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
