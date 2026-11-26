# C-29d-production-chip UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Integrator and independent reviewer inspected all 43 images, including each frame of both strips. The Wok Kaki chip clears the tutorial and kitchen HUD at 1920 and 1280. The first room has three browser players and five ready bots. Image 17 shows 988 points with three seconds left. The score read from the prepared Results screen is also 988. Foreground Results is unverified because the selector missed an inert ancestor. Across all four pages there were zero requests in the 219.630-second observation. The separate 1280 observation covers 13.136 seconds in the second room. The Ali Bomb chip clears both card layouts. The Rabakz chip clears the question and pause controls.

The run failed after TV Resume on Rabakz question one. The host and all three phone failure captures show the question again. The host clock advance timed out before the scoreboard, final-round card or podium could be checked. X-47 tracks this failure.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 60 --max-mb 32 --out codex-batch19-3p-1126`
Commit: `009a2111b03e0ec9a19d69683d3b39f6b61bfa8b`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 6.1 | completed |
| install host clock | 3.6 | completed |
| Create room through host page | 920.5 | completed |
| click Join | 50.3 | completed |
| click Join | 35.5 | completed |
| click Join | 36.0 | completed |
| click Pick a game | 9.4 | completed |
| TV expands game | 547.0 | completed |
| Focus ○ Start | 233.2 | completed |
| Start selected game | 233.4 | completed |
| Ready seat 1 with own Circle | 141.4 | completed |
| Ready seat 2 with own Circle | 130.5 | completed |
| Ready seat 3 with own Circle | 124.3 | completed |
| clock.runFor blocked (600 ms) | 700.0 | completed |
| settle room chip measurement and fade | 712.8 | completed |
| clock.runFor blocked (600 ms) | 710.8 | completed |
| settle room chip measurement and fade | 739.8 | completed |
| capture wok-kaki-tutorial | 4211.3 | completed |
| clock.runFor blocked (600 ms) | 697.0 | completed |
| clock.runFor blocked (100 ms) | 90.3 | completed |
| press tutorial button | 11.5 | completed |
| clock.runFor blocked (200 ms) | 229.6 | completed |
| tutorial input acknowledgement | 349.4 | completed |
| clock.runFor blocked (100 ms) | 112.6 | completed |
| clock.runFor blocked (100 ms) | 87.1 | completed |
| clock.runFor blocked (100 ms) | 94.7 | completed |
| clock.runFor blocked (100 ms) | 94.0 | completed |
| clock.runFor blocked (100 ms) | 104.8 | completed |
| clock.runFor blocked (100 ms) | 88.1 | completed |
| clock.runFor blocked (100 ms) | 92.6 | completed |
| clock.runFor blocked (100 ms) | 88.7 | completed |
| clock.runFor blocked (100 ms) | 108.5 | completed |
| kitchen | 1.3 | completed |
| settle room chip measurement and fade | 718.7 | completed |
| clock.runFor blocked (600 ms) | 715.5 | completed |
| settle room chip measurement and fade | 746.4 | completed |
| clock.runFor blocked (600 ms) | 740.1 | completed |
| settle room chip measurement and fade | 757.6 | completed |
| capture wok-kaki-kitchen | 4307.3 | completed |
| resume production round clock | 0.4 | completed |
| production round clock is running | 102.5 | completed |
| tabao-rush: production chip flow | 224488.9 | completed |
| Create room through host page | 815.1 | completed |
| click Join | 28.2 | completed |
| click Join | 32.5 | completed |
| click Join | 34.3 | completed |
| click Pick a game | 33.3 | completed |
| TV expands game | 532.6 | completed |
| Focus ○ Start | 267.9 | completed |
| Start selected game | 253.2 | completed |
| Ready seat 1 with own Circle | 111.3 | completed |
| Ready seat 2 with own Circle | 12.2 | completed |
| Ready seat 3 with own Circle | 128.6 | completed |
| clock.runFor blocked (600 ms) | 684.1 | completed |
| settle room chip measurement and fade | 714.9 | completed |
| clock.runFor blocked (600 ms) | 711.9 | completed |
| settle room chip measurement and fade | 741.6 | completed |
| capture wok-kaki-tutorial | 4199.4 | completed |
| clock.runFor blocked (600 ms) | 701.9 | completed |
| clock.runFor blocked (100 ms) | 98.1 | completed |
| press tutorial button | 15.4 | completed |
| clock.runFor blocked (200 ms) | 209.8 | completed |
| tutorial input acknowledgement | 335.6 | completed |
| clock.runFor blocked (100 ms) | 104.3 | completed |
| clock.runFor blocked (100 ms) | 87.4 | completed |
| clock.runFor blocked (100 ms) | 90.4 | completed |
| clock.runFor blocked (100 ms) | 91.9 | completed |
| clock.runFor blocked (100 ms) | 103.9 | completed |
| clock.runFor blocked (100 ms) | 96.5 | completed |
| clock.runFor blocked (100 ms) | 84.8 | completed |
| clock.runFor blocked (100 ms) | 90.5 | completed |
| clock.runFor blocked (100 ms) | 104.4 | completed |
| kitchen | 1.1 | completed |
| settle room chip measurement and fade | 696.9 | completed |
| clock.runFor blocked (600 ms) | 722.2 | completed |
| settle room chip measurement and fade | 729.9 | completed |
| clock.runFor blocked (600 ms) | 721.6 | completed |
| settle room chip measurement and fade | 726.2 | completed |
| capture wok-kaki-kitchen | 4265.3 | completed |
| tabao-rush: production chip flow | 17442.2 | completed |
| Create room through host page | 817.0 | completed |
| click Join | 32.4 | completed |
| click Join | 32.4 | completed |
| click Join | 32.9 | completed |
| click Pick a game | 34.7 | completed |
| TV game highlight moves | 218.5 | completed |
| TV expands game | 294.0 | completed |
| Focus ○ Start | 220.7 | completed |
| Focus ○ Start | 165.3 | completed |
| Start selected game | 356.1 | completed |
| clock.runFor blocked (600 ms) | 330.2 | completed |
| settle room chip measurement and fade | 331.6 | completed |
| clock.runFor blocked (600 ms) | 317.6 | completed |
| settle room chip measurement and fade | 345.6 | completed |
| capture ali-bomb-memorise | 2686.8 | completed |
| .pp-table[data-phase="pick"] | 11315.3 | completed |
| clock.runFor blocked (600 ms) | 439.6 | completed |
| settle room chip measurement and fade | 315.2 | completed |
| clock.runFor blocked (600 ms) | 342.6 | completed |
| settle room chip measurement and fade | 331.6 | completed |
| capture ali-bomb-pick | 2808.1 | completed |
| peek-poker: production chip flow | 20246.3 | completed |
| Create room through host page | 815.5 | completed |
| click Join | 32.5 | completed |
| click Join | 33.9 | completed |
| click Join | 33.8 | completed |
| click Pick a game | 25.6 | completed |
| TV game highlight moves | 222.7 | completed |
| TV game highlight moves | 206.9 | completed |
| TV expands game | 285.1 | completed |
| Focus ○ Start | 228.0 | completed |
| Focus ○ Start | 198.4 | completed |
| Focus ○ Start | 186.2 | completed |
| Focus ○ Start | 187.7 | completed |
| Focus ○ Start | 208.0 | completed |
| Start selected game | 242.3 | completed |
| clock.runFor blocked (600 ms) | 334.7 | completed |
| settle room chip measurement and fade | 327.8 | completed |
| clock.runFor blocked (600 ms) | 349.7 | completed |
| settle room chip measurement and fade | 345.4 | completed |
| capture rabakz-question | 2720.0 | completed |
| clock.runFor blocked (600 ms) | 421.2 | completed |
| settle room chip measurement and fade | 330.4 | completed |
| click TV Resume | 39.7 | completed |
| clock.runFor blocked (600 ms) | 15001.4 | failed |
| rabakz: production chip flow | 22332.5 | failed |
| Fatal / aborted: Error: clock.runFor blocked (600 ms); last predicate value: not sampled timed out after 15000 ms<br>    at Timeout.<anonymous> (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:236:39)<br>    at listOnTimeout (node:internal/timers:685:17)<br>    at process.processTimers (node:internal/timers:618:7) | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- tabao-rush: production chip flow: tutorial-to-kitchen-1920 longest sampled chip hide (ms): 0
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- tabao-rush: production chip flow: tutorial-to-kitchen-1280 longest sampled chip hide (ms): 0
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1

Soft check failures:
None

Independent step failures:
- Fatal / aborted: Error: clock.runFor blocked (600 ms); last predicate value: not sampled timed out after 15000 ms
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
| ![01-host-production-eight-cook-picker-1920.jpg](01-host-production-eight-cook-picker-1920.jpg) | | |
| ![02-host-wok-kaki-tutorial-1920.jpg](02-host-wok-kaki-tutorial-1920.jpg) | | |
| ![03-host-wok-kaki-tutorial-1280.jpg](03-host-wok-kaki-tutorial-1280.jpg) | | |
| ![15-host-wok-kaki-kitchen-1920.jpg](15-host-wok-kaki-kitchen-1920.jpg) | | |
| ![16-host-wok-kaki-kitchen-1280.jpg](16-host-wok-kaki-kitchen-1280.jpg) | | |
| ![17-host-production-round-end-1920.jpg](17-host-production-round-end-1920.jpg) | | |
| ![18-host-wok-kaki-tutorial-1920.jpg](18-host-wok-kaki-tutorial-1920.jpg) | | |
| ![19-host-wok-kaki-tutorial-1280.jpg](19-host-wok-kaki-tutorial-1280.jpg) | | |
| ![31-host-wok-kaki-kitchen-1920.jpg](31-host-wok-kaki-kitchen-1920.jpg) | | |
| ![32-host-wok-kaki-kitchen-1280.jpg](32-host-wok-kaki-kitchen-1280.jpg) | | |
| ![33-host-ali-bomb-memorise-1920.jpg](33-host-ali-bomb-memorise-1920.jpg) | | |
| ![34-host-ali-bomb-memorise-1280.jpg](34-host-ali-bomb-memorise-1280.jpg) | | |
| ![35-host-ali-bomb-pick-1920.jpg](35-host-ali-bomb-pick-1920.jpg) | | |
| ![36-host-ali-bomb-pick-1280.jpg](36-host-ali-bomb-pick-1280.jpg) | | |
| ![37-host-rabakz-question-1920.jpg](37-host-rabakz-question-1920.jpg) | unsettled (live animation) | |
| ![38-host-rabakz-question-1280.jpg](38-host-rabakz-question-1280.jpg) | unsettled (live animation) | |
| ![39-host-chosen-pause-chip.jpg](39-host-chosen-pause-chip.jpg) | | |
| ![40-host-failure.png](40-host-failure.png) | | |
| ![43-phone3-failure.png](43-phone3-failure.png) | | |
| ![41-phone1-failure.png](41-phone1-failure.png) | | |
| ![42-phone2-failure.png](42-phone2-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![04-host-tutorial-to-kitchen-chip-clearance-1920-frame01.jpg](04-host-tutorial-to-kitchen-chip-clearance-1920-frame01.jpg) | | |
| ![05-host-tutorial-to-kitchen-chip-clearance-1920-frame02.jpg](05-host-tutorial-to-kitchen-chip-clearance-1920-frame02.jpg) | | |
| ![06-host-tutorial-to-kitchen-chip-clearance-1920-frame03.jpg](06-host-tutorial-to-kitchen-chip-clearance-1920-frame03.jpg) | | |
| ![07-host-tutorial-to-kitchen-chip-clearance-1920-frame04.jpg](07-host-tutorial-to-kitchen-chip-clearance-1920-frame04.jpg) | | |
| ![08-host-tutorial-to-kitchen-chip-clearance-1920-frame05.jpg](08-host-tutorial-to-kitchen-chip-clearance-1920-frame05.jpg) | | |
| ![09-host-tutorial-to-kitchen-chip-clearance-1920-frame06.jpg](09-host-tutorial-to-kitchen-chip-clearance-1920-frame06.jpg) | | |
| ![10-host-tutorial-to-kitchen-chip-clearance-1920-frame07.jpg](10-host-tutorial-to-kitchen-chip-clearance-1920-frame07.jpg) | | |
| ![11-host-tutorial-to-kitchen-chip-clearance-1920-frame08.jpg](11-host-tutorial-to-kitchen-chip-clearance-1920-frame08.jpg) | | |
| ![12-host-tutorial-to-kitchen-chip-clearance-1920-frame09.jpg](12-host-tutorial-to-kitchen-chip-clearance-1920-frame09.jpg) | | |
| ![13-host-tutorial-to-kitchen-chip-clearance-1920-frame10.jpg](13-host-tutorial-to-kitchen-chip-clearance-1920-frame10.jpg) | | |
| ![14-strip-tutorial-to-kitchen-chip-clearance-1920.jpg](14-strip-tutorial-to-kitchen-chip-clearance-1920.jpg) | | |
| ![20-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg](20-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg) | | |
| ![21-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg](21-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg) | | |
| ![22-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg](22-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg) | | |
| ![23-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg](23-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg) | | |
| ![24-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg](24-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg) | | |
| ![25-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg](25-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg) | | |
| ![26-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg](26-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg) | | |
| ![27-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg](27-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg) | | |
| ![28-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg](28-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg) | | |
| ![29-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg](29-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg) | | |
| ![30-strip-tutorial-to-kitchen-chip-clearance-1280.jpg](30-strip-tutorial-to-kitchen-chip-clearance-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
