# C-29d-production-chip UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 30 --max-mb 32 --out x21-3p-1124`
Commit: `ff8ecf72769840447d58b9f363620a29ec0639f2`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 7.3 | completed |
| install host clock | 16.8 | completed |
| Create room through host page | 953.8 | completed |
| click Join | 69.3 | completed |
| click Join | 29.3 | completed |
| click Join | 29.0 | completed |
| click Pick a game | 38.8 | completed |
| TV expands game | 550.5 | completed |
| Focus ○ Start | 235.1 | completed |
| Start selected game | 239.4 | completed |
| Ready seat 1 with own Circle | 237.7 | completed |
| Ready seat 2 with own Circle | 206.9 | completed |
| Ready seat 3 with own Circle | 149.9 | completed |
| clock.runFor blocked (600 ms) | 1676.6 | completed |
| settle room chip measurement and fade | 1632.2 | completed |
| clock.runFor blocked (600 ms) | 1554.4 | completed |
| settle room chip measurement and fade | 1636.7 | completed |
| capture wok-kaki-tutorial | 7849.1 | completed |
| clock.runFor blocked (600 ms) | 1665.5 | completed |
| clock.runFor blocked (100 ms) | 260.2 | completed |
| press tutorial button | 20.7 | completed |
| clock.runFor blocked (200 ms) | 608.9 | completed |
| tutorial input acknowledgement | 735.7 | completed |
| clock.runFor blocked (100 ms) | 272.4 | completed |
| clock.runFor blocked (100 ms) | 272.5 | completed |
| clock.runFor blocked (100 ms) | 274.8 | completed |
| clock.runFor blocked (100 ms) | 303.4 | completed |
| clock.runFor blocked (100 ms) | 266.3 | completed |
| clock.runFor blocked (100 ms) | 270.4 | completed |
| clock.runFor blocked (100 ms) | 260.7 | completed |
| clock.runFor blocked (100 ms) | 314.8 | completed |
| clock.runFor blocked (100 ms) | 271.1 | completed |
| kitchen | 1.3 | completed |
| settle room chip measurement and fade | 1797.7 | completed |
| clock.runFor blocked (600 ms) | 1815.8 | completed |
| settle room chip measurement and fade | 1835.0 | completed |
| clock.runFor blocked (600 ms) | 1720.6 | completed |
| settle room chip measurement and fade | 1809.9 | completed |
| capture wok-kaki-kitchen | 8515.2 | completed |
| PERF-023 full production round ends | 240006.4 | failed |
| tabao-rush: production chip flow | 270686.6 | failed |
| Fatal / aborted: Error: PERF-023 full production round ends; last predicate value: false; clock.runFor blocked timed out after 3792 ms<br>    at Timeout.<anonymous> (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/core.ts:236:39)<br>    at listOnTimeout (node:internal/timers:685:17)<br>    at process.processTimers (node:internal/timers:618:7) | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1

Soft check failures:
- tabao-rush: production chip flow — PERF-023 zero unexpected app-origin requests from tutorial to results: AssertionError [ERR_ASSERTION]: App fault PERF-023 requests: http://127.0.0.1:6910/assets/portrait-cap-mask.3f2688b9cd6918b4.webp, http://127.0.0.1:6910/assets/portrait-uncle-mask.3c6174dc171bd1de.webp, http://127.0.0.1:6910/assets/portrait-auntie-mask.8912a97c4ca75ba4.webp
+ actual - expected

+ [
+   'http://127.0.0.1:6910/assets/portrait-cap-mask.3f2688b9cd6918b4.webp',
+   'http://127.0.0.1:6910/assets/portrait-uncle-mask.3c6174dc171bd1de.webp',
+   'http://127.0.0.1:6910/assets/portrait-auntie-mask.8912a97c4ca75ba4.webp'
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/uat/slices/C-29d-production-chip.mjs:164:115
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/harness.ts:150:17)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/uat/slices/C-29d-production-chip.mjs:164:21
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/core.ts:235:16)
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/core.ts:235:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/harness.ts:170:26)
    at async productionChip (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/uat/slices/C-29d-production-chip.mjs:94:7)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/runner.ts:119:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/run.mjs:15:3
  Evidence: [16-host-failure.png](16-host-failure.png), [17-phone1-failure.png](17-phone1-failure.png), [18-phone2-failure.png](18-phone2-failure.png), [19-phone3-failure.png](19-phone3-failure.png)

Independent step failures:
- Fatal / aborted: Error: PERF-023 full production round ends; last predicate value: false; clock.runFor blocked timed out after 3792 ms
    at Timeout.<anonymous> (file:///Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-21/tools/uat/core.ts:236:39)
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
| ![17-phone1-failure.png](17-phone1-failure.png) | | |
| ![18-phone2-failure.png](18-phone2-failure.png) | | |
| ![19-phone3-failure.png](19-phone3-failure.png) | | |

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
