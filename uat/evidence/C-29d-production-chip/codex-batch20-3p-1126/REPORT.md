# C-29d-production-chip UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Visual review complete. The near-end kitchen at 0:03 and the foreground Results screen both show 988 points. The host and three phones made zero app-origin requests over 222.433 seconds. Rabakz resumed and reached the scoreboard, double-points final round and tied-first podium at both widths. Both transition strips and all captures reviewed.

Command: `node tools/uat/run.mjs C-29d-production-chip --phones 3 --timeout-min 60 --max-mb 32 --out codex-batch20-3p-1126 --production --frames`
Commit: `60ddb5efd113b218ea8d6d656ce748aec836c12f`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 5.7 | completed |
| install host clock | 3.4 | completed |
| Create room through host page | 921.5 | completed |
| click Join | 38.1 | completed |
| click Join | 36.6 | completed |
| click Join | 35.5 | completed |
| click Pick a game | 31.6 | completed |
| TV expands game | 545.7 | completed |
| Focus ○ Start | 218.3 | completed |
| Start selected game | 222.3 | completed |
| Ready seat 1 with own Circle | 143.2 | completed |
| Ready seat 2 with own Circle | 20.2 | completed |
| Ready seat 3 with own Circle | 126.5 | completed |
| clock.runFor blocked (600 ms) | 705.1 | completed |
| settle room chip measurement and fade | 738.2 | completed |
| clock.runFor blocked (600 ms) | 710.4 | completed |
| settle room chip measurement and fade | 730.3 | completed |
| capture wok-kaki-tutorial | 4273.6 | completed |
| clock.runFor blocked (600 ms) | 710.8 | completed |
| clock.runFor blocked (100 ms) | 98.3 | completed |
| press tutorial button | 5.2 | completed |
| clock.runFor blocked (200 ms) | 227.6 | completed |
| tutorial input acknowledgement | 343.0 | completed |
| clock.runFor blocked (100 ms) | 115.5 | completed |
| clock.runFor blocked (100 ms) | 94.3 | completed |
| clock.runFor blocked (100 ms) | 87.4 | completed |
| clock.runFor blocked (100 ms) | 100.0 | completed |
| clock.runFor blocked (100 ms) | 103.7 | completed |
| clock.runFor blocked (100 ms) | 91.3 | completed |
| clock.runFor blocked (100 ms) | 89.2 | completed |
| clock.runFor blocked (100 ms) | 96.0 | completed |
| clock.runFor blocked (100 ms) | 105.3 | completed |
| kitchen | 1.2 | completed |
| settle room chip measurement and fade | 754.1 | completed |
| clock.runFor blocked (600 ms) | 721.6 | completed |
| settle room chip measurement and fade | 716.7 | completed |
| clock.runFor blocked (600 ms) | 761.6 | completed |
| settle room chip measurement and fade | 774.1 | completed |
| capture wok-kaki-kitchen | 4345.3 | completed |
| resume production round clock | 0.5 | completed |
| production round clock is running | 102.6 | completed |
| tabao-rush: production chip flow | 227113.8 | completed |
| Create room through host page | 816.8 | completed |
| click Join | 29.6 | completed |
| click Join | 32.1 | completed |
| click Join | 30.5 | completed |
| click Pick a game | 30.6 | completed |
| TV expands game | 538.0 | completed |
| Focus ○ Start | 259.2 | completed |
| Start selected game | 253.2 | completed |
| Ready seat 1 with own Circle | 126.0 | completed |
| Ready seat 2 with own Circle | 122.3 | completed |
| Ready seat 3 with own Circle | 114.9 | completed |
| clock.runFor blocked (600 ms) | 680.5 | completed |
| settle room chip measurement and fade | 715.2 | completed |
| clock.runFor blocked (600 ms) | 713.8 | completed |
| settle room chip measurement and fade | 712.0 | completed |
| capture wok-kaki-tutorial | 4182.8 | completed |
| clock.runFor blocked (600 ms) | 714.1 | completed |
| clock.runFor blocked (100 ms) | 97.0 | completed |
| press tutorial button | 16.3 | completed |
| clock.runFor blocked (200 ms) | 218.0 | completed |
| tutorial input acknowledgement | 343.0 | completed |
| clock.runFor blocked (100 ms) | 99.7 | completed |
| clock.runFor blocked (100 ms) | 86.3 | completed |
| clock.runFor blocked (100 ms) | 86.7 | completed |
| clock.runFor blocked (100 ms) | 102.0 | completed |
| clock.runFor blocked (100 ms) | 111.5 | completed |
| clock.runFor blocked (100 ms) | 90.9 | completed |
| clock.runFor blocked (100 ms) | 85.8 | completed |
| clock.runFor blocked (100 ms) | 86.1 | completed |
| clock.runFor blocked (100 ms) | 100.8 | completed |
| kitchen | 1.3 | completed |
| settle room chip measurement and fade | 714.9 | completed |
| clock.runFor blocked (600 ms) | 706.4 | completed |
| settle room chip measurement and fade | 736.2 | completed |
| clock.runFor blocked (600 ms) | 707.2 | completed |
| settle room chip measurement and fade | 724.1 | completed |
| capture wok-kaki-kitchen | 4240.6 | completed |
| tabao-rush: production chip flow | 17724.3 | completed |
| Create room through host page | 832.7 | completed |
| click Join | 36.1 | completed |
| click Join | 31.9 | completed |
| click Join | 34.0 | completed |
| click Pick a game | 24.7 | completed |
| TV game highlight moves | 286.5 | completed |
| TV expands game | 263.1 | completed |
| Focus ○ Start | 223.7 | completed |
| Focus ○ Start | 199.9 | completed |
| Start selected game | 336.9 | completed |
| clock.runFor blocked (600 ms) | 326.2 | completed |
| settle room chip measurement and fade | 330.4 | completed |
| clock.runFor blocked (600 ms) | 334.4 | completed |
| settle room chip measurement and fade | 331.4 | completed |
| capture ali-bomb-memorise | 2693.1 | completed |
| .pp-table[data-phase="pick"] | 11573.2 | completed |
| clock.runFor blocked (600 ms) | 447.7 | completed |
| settle room chip measurement and fade | 326.7 | completed |
| clock.runFor blocked (600 ms) | 324.1 | completed |
| settle room chip measurement and fade | 336.4 | completed |
| capture ali-bomb-pick | 2814.9 | completed |
| peek-poker: production chip flow | 20959.4 | completed |
| Create room through host page | 818.7 | completed |
| click Join | 30.7 | completed |
| click Join | 34.4 | completed |
| click Join | 34.4 | completed |
| click Pick a game | 29.9 | completed |
| TV game highlight moves | 230.4 | completed |
| TV game highlight moves | 198.7 | completed |
| TV expands game | 285.3 | completed |
| Focus ○ Start | 217.1 | completed |
| Focus ○ Start | 208.3 | completed |
| Focus ○ Start | 195.3 | completed |
| Focus ○ Start | 206.8 | completed |
| Focus ○ Start | 214.8 | completed |
| Start selected game | 245.9 | completed |
| clock.runFor blocked (600 ms) | 342.2 | completed |
| settle room chip measurement and fade | 333.4 | completed |
| clock.runFor blocked (600 ms) | 354.5 | completed |
| settle room chip measurement and fade | 339.9 | completed |
| capture rabakz-question | 2768.4 | completed |
| clock.runFor blocked (600 ms) | 416.5 | completed |
| settle room chip measurement and fade | 332.1 | completed |
| click TV Resume | 39.5 | completed |
| clock.runFor blocked (600 ms) | 433.5 | completed |
| Resume acknowledged: pause dismissed | 3.3 | completed |
| .rz-frame[data-reveal="true"] | 187.4 | completed |
| clock.runFor blocked (600 ms) | 859.7 | completed |
| settle room chip measurement and fade | 638.1 | completed |
| clock.runFor blocked (600 ms) | 327.6 | completed |
| settle room chip measurement and fade | 333.2 | completed |
| capture rabakz-reveal | 3551.5 | completed |
| Reach Rabakz scoreboard | 16198.9 | completed |
| clock.runFor blocked (600 ms) | 846.8 | completed |
| settle room chip measurement and fade | 651.7 | completed |
| clock.runFor blocked (600 ms) | 325.1 | completed |
| settle room chip measurement and fade | 332.0 | completed |
| capture rabakz-scoreboard-5 | 3552.4 | completed |
| clock.runFor blocked (600 ms) | 337.5 | completed |
| settle room chip measurement and fade | 313.4 | completed |
| clock.runFor blocked (600 ms) | 332.5 | completed |
| settle room chip measurement and fade | 347.3 | completed |
| capture rabakz-scoreboard-5-reduced | 2709.6 | completed |
| Continue TV scoreboard | 286.7 | completed |
| Reach Rabakz final-round | 15332.1 | completed |
| settle room chip measurement and fade | 344.2 | completed |
| PLAT-034 Final round room code during 1920 to 1280 resize | 16226.0 | completed |
| Reach Rabakz podium | 5868.7 | completed |
| rabakz: production chip flow | 58592.2 | completed |
| cleanup clock.resume | 0.7 | completed |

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
- Continue TV scoreboard: Continue TV scoreboard presses: 1
- PLAT-034 Final round room code during 1920 to 1280 resize: Final round resize samples [{"frames":24,"elapsed":384,"checkedBefore300":29,"failures":[],"passed":true,"outcome":"pass"}]: 1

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
| ![01-host-production-eight-cook-picker-1920.jpg](01-host-production-eight-cook-picker-1920.jpg) | | |
| ![02-host-wok-kaki-tutorial-1920.jpg](02-host-wok-kaki-tutorial-1920.jpg) | | |
| ![03-host-wok-kaki-tutorial-1280.jpg](03-host-wok-kaki-tutorial-1280.jpg) | | |
| ![15-host-wok-kaki-kitchen-1920.jpg](15-host-wok-kaki-kitchen-1920.jpg) | | |
| ![16-host-wok-kaki-kitchen-1280.jpg](16-host-wok-kaki-kitchen-1280.jpg) | | |
| ![17-host-production-round-end-1920.jpg](17-host-production-round-end-1920.jpg) | | |
| ![18-host-production-scored-results-1920.jpg](18-host-production-scored-results-1920.jpg) | | |
| ![19-host-wok-kaki-tutorial-1920.jpg](19-host-wok-kaki-tutorial-1920.jpg) | | |
| ![20-host-wok-kaki-tutorial-1280.jpg](20-host-wok-kaki-tutorial-1280.jpg) | | |
| ![32-host-wok-kaki-kitchen-1920.jpg](32-host-wok-kaki-kitchen-1920.jpg) | | |
| ![33-host-wok-kaki-kitchen-1280.jpg](33-host-wok-kaki-kitchen-1280.jpg) | | |
| ![34-host-ali-bomb-memorise-1920.jpg](34-host-ali-bomb-memorise-1920.jpg) | | |
| ![35-host-ali-bomb-memorise-1280.jpg](35-host-ali-bomb-memorise-1280.jpg) | | |
| ![36-host-ali-bomb-pick-1920.jpg](36-host-ali-bomb-pick-1920.jpg) | | |
| ![37-host-ali-bomb-pick-1280.jpg](37-host-ali-bomb-pick-1280.jpg) | | |
| ![38-host-rabakz-question-1920.jpg](38-host-rabakz-question-1920.jpg) | unsettled (live animation) | |
| ![39-host-rabakz-question-1280.jpg](39-host-rabakz-question-1280.jpg) | unsettled (live animation) | |
| ![40-host-chosen-pause-chip.jpg](40-host-chosen-pause-chip.jpg) | | |
| ![41-host-rabakz-reveal-1920.jpg](41-host-rabakz-reveal-1920.jpg) | | |
| ![42-host-rabakz-reveal-1280.jpg](42-host-rabakz-reveal-1280.jpg) | | |
| ![43-host-rabakz-scoreboard-5-1920.jpg](43-host-rabakz-scoreboard-5-1920.jpg) | | |
| ![44-host-rabakz-scoreboard-5-1280.jpg](44-host-rabakz-scoreboard-5-1280.jpg) | | |
| ![45-host-rabakz-scoreboard-5-reduced-1920.jpg](45-host-rabakz-scoreboard-5-reduced-1920.jpg) | | |
| ![46-host-rabakz-scoreboard-5-reduced-1280.jpg](46-host-rabakz-scoreboard-5-reduced-1280.jpg) | | |
| ![47-host-rabakz-final-round-1920.jpg](47-host-rabakz-final-round-1920.jpg) | | |
| ![48-host-rabakz-final-round-1280.jpg](48-host-rabakz-final-round-1280.jpg) | | |
| ![49-host-rabakz-final-podium-no-preference-1920.jpg](49-host-rabakz-final-podium-no-preference-1920.jpg) | | |
| ![50-host-rabakz-final-podium-no-preference-1280.jpg](50-host-rabakz-final-podium-no-preference-1280.jpg) | | |
| ![51-host-rabakz-final-podium-reduce-1920.jpg](51-host-rabakz-final-podium-reduce-1920.jpg) | | |
| ![52-host-rabakz-final-podium-reduce-1280.jpg](52-host-rabakz-final-podium-reduce-1280.jpg) | | |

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
| ![21-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg](21-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg) | | |
| ![22-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg](22-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg) | | |
| ![23-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg](23-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg) | | |
| ![24-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg](24-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg) | | |
| ![25-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg](25-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg) | | |
| ![26-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg](26-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg) | | |
| ![27-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg](27-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg) | | |
| ![28-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg](28-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg) | | |
| ![29-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg](29-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg) | | |
| ![30-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg](30-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg) | | |
| ![31-strip-tutorial-to-kitchen-chip-clearance-1280.jpg](31-strip-tutorial-to-kitchen-chip-clearance-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
