# C-29d-production-chip UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 50 --max-mb 32 --out batch5-3p-1124`
Commit: `5b6e01011e3fb66c36dc35f6fa93f3660715c36d`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 7.8 | completed |
| install host clock | 5.7 | completed |
| Create room through host page | 757.6 | completed |
| click Join | 97.4 | completed |
| click Join | 48.0 | completed |
| click Join | 38.8 | completed |
| click Pick a game | 35.1 | completed |
| TV expands game | 646.4 | completed |
| Focus ○ Start | 216.7 | completed |
| Start selected game | 205.5 | completed |
| Ready seat 1 with own Circle | 248.3 | completed |
| Ready seat 2 with own Circle | 253.7 | completed |
| Ready seat 3 with own Circle | 290.9 | completed |
| clock.runFor blocked (600 ms) | 2783.0 | completed |
| settle room chip measurement and fade | 2324.6 | completed |
| clock.runFor blocked (600 ms) | 2637.0 | completed |
| settle room chip measurement and fade | 2837.1 | completed |
| capture wok-kaki-tutorial | 12184.2 | completed |
| clock.runFor blocked (600 ms) | 2874.8 | completed |
| clock.runFor blocked (100 ms) | 315.1 | completed |
| press tutorial button | 6.4 | completed |
| clock.runFor blocked (200 ms) | 907.4 | completed |
| tutorial input acknowledgement | 1021.9 | completed |
| clock.runFor blocked (100 ms) | 406.6 | completed |
| clock.runFor blocked (100 ms) | 389.4 | completed |
| clock.runFor blocked (100 ms) | 427.4 | completed |
| clock.runFor blocked (100 ms) | 473.0 | completed |
| clock.runFor blocked (100 ms) | 634.5 | completed |
| clock.runFor blocked (100 ms) | 519.4 | completed |
| clock.runFor blocked (100 ms) | 410.3 | completed |
| clock.runFor blocked (100 ms) | 544.6 | completed |
| clock.runFor blocked (100 ms) | 547.8 | completed |
| kitchen | 1.1 | completed |
| settle room chip measurement and fade | 2859.0 | completed |
| clock.runFor blocked (600 ms) | 2666.7 | completed |
| settle room chip measurement and fade | 3114.6 | completed |
| clock.runFor blocked (600 ms) | 3732.4 | completed |
| settle room chip measurement and fade | 2677.2 | completed |
| capture wok-kaki-kitchen | 13616.6 | completed |
| PERF-023 full production round ends | 900001.9 | failed |
| tabao-rush: production chip flow | 946354.4 | failed |
| Fatal / aborted: Error: PERF-023 full production round ends; last predicate value: not sampled timed out after 900000 ms<br>    at Timeout.<anonymous> (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:236:39)<br>    at listOnTimeout (node:internal/timers:685:17)<br>    at process.processTimers (node:internal/timers:618:7) | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1

Soft check failures:
- tabao-rush: production chip flow — PERF-023 zero unexpected app-origin requests from tutorial to results: AssertionError [ERR_ASSERTION]: App fault PERF-023 requests: tutorial: http://127.0.0.1:6700/assets/portrait-auntie-mask.8912a97c4ca75ba4.webp
+ actual - expected

+ [
+   {
+     hostTimeMs: 5552,
+     page: 'host',
+     phase: 'tutorial',
+     time: '2026-11-24T02:16:48.003Z',
+     unexpected: true,
+     url: 'http://127.0.0.1:6700/assets/portrait-auntie-mask.8912a97c4ca75ba4.webp'
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:185:115
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:185:21
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async productionChip (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:95:7)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:34:3
  Evidence: [16-host-failure.png](16-host-failure.png), [18-phone2-failure.png](18-phone2-failure.png), [19-phone3-failure.png](19-phone3-failure.png), [17-phone1-failure.png](17-phone1-failure.png)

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
| ![18-phone2-failure.png](18-phone2-failure.png) | | |
| ![19-phone3-failure.png](19-phone3-failure.png) | | |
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
