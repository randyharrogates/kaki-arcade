# C-29d-production-chip UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 20 --max-mb 32 --out t31r3-1124`
Commit: `4231e3f05bb099d98854606d3f67975cb5f1920d`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 6.5 | completed |
| install host clock | 4.1 | completed |
| Create room through host page | 909.3 | completed |
| click Join | 39.1 | completed |
| click Join | 41.7 | completed |
| click Join | 40.9 | completed |
| click Pick a game | 13.8 | completed |
| TV expands game | 529.8 | completed |
| Focus ○ Start | 242.1 | completed |
| Start selected game | 247.8 | completed |
| Ready seat 1 with own Circle | 185.9 | completed |
| Ready seat 2 with own Circle | 137.8 | completed |
| Ready seat 3 with own Circle | 173.0 | completed |
| clock.runFor blocked (600 ms) | 1766.4 | completed |
| settle room chip measurement and fade | 1825.9 | completed |
| clock.runFor blocked (600 ms) | 1624.7 | completed |
| settle room chip measurement and fade | 1635.0 | completed |
| capture wok-kaki-tutorial | 8210.2 | completed |
| clock.runFor blocked (600 ms) | 1624.8 | completed |
| clock.runFor blocked (100 ms) | 259.5 | completed |
| press tutorial button | 4.9 | completed |
| clock.runFor blocked (200 ms) | 716.6 | completed |
| tutorial input acknowledgement | 827.9 | completed |
| clock.runFor blocked (100 ms) | 347.7 | completed |
| clock.runFor blocked (100 ms) | 320.2 | completed |
| clock.runFor blocked (100 ms) | 372.4 | completed |
| clock.runFor blocked (100 ms) | 308.7 | completed |
| clock.runFor blocked (100 ms) | 303.4 | completed |
| clock.runFor blocked (100 ms) | 358.7 | completed |
| clock.runFor blocked (100 ms) | 391.4 | completed |
| clock.runFor blocked (100 ms) | 336.9 | completed |
| clock.runFor blocked (100 ms) | 321.1 | completed |
| kitchen | 1.6 | completed |
| settle room chip measurement and fade | 2107.6 | completed |
| clock.runFor blocked (600 ms) | 2173.8 | completed |
| settle room chip measurement and fade | 2100.3 | completed |
| clock.runFor blocked (600 ms) | 2048.2 | completed |
| settle room chip measurement and fade | 2109.9 | completed |
| capture wok-kaki-kitchen | 9768.2 | completed |
| tabao-rush: production chip flow | 31913.3 | completed |
| Create room through host page | 812.5 | completed |
| click Join | 32.6 | completed |
| click Join | 31.4 | completed |
| click Join | 29.7 | completed |
| click Pick a game | 34.7 | completed |
| TV expands game | 548.1 | completed |
| Focus ○ Start | 243.1 | completed |
| Start selected game | 236.3 | completed |
| Ready seat 1 with own Circle | 149.1 | completed |
| Ready seat 2 with own Circle | 123.3 | completed |
| Ready seat 3 with own Circle | 170.0 | completed |
| clock.runFor blocked (600 ms) | 1992.9 | completed |
| settle room chip measurement and fade | 1707.3 | completed |
| clock.runFor blocked (600 ms) | 1605.8 | completed |
| settle room chip measurement and fade | 1647.4 | completed |
| capture wok-kaki-tutorial | 8288.3 | completed |
| clock.runFor blocked (600 ms) | 1648.3 | completed |
| clock.runFor blocked (100 ms) | 248.8 | completed |
| press tutorial button | 19.1 | completed |
| clock.runFor blocked (200 ms) | 625.4 | completed |
| tutorial input acknowledgement | 751.4 | completed |
| clock.runFor blocked (100 ms) | 263.4 | completed |
| clock.runFor blocked (100 ms) | 282.5 | completed |
| clock.runFor blocked (100 ms) | 298.0 | completed |
| clock.runFor blocked (100 ms) | 359.0 | completed |
| clock.runFor blocked (100 ms) | 338.1 | completed |
| clock.runFor blocked (100 ms) | 310.6 | completed |
| clock.runFor blocked (100 ms) | 313.0 | completed |
| clock.runFor blocked (100 ms) | 321.0 | completed |
| clock.runFor blocked (100 ms) | 288.2 | completed |
| kitchen | 1.1 | completed |
| settle room chip measurement and fade | 1938.8 | completed |
| clock.runFor blocked (600 ms) | 1878.9 | completed |
| settle room chip measurement and fade | 2028.5 | completed |
| clock.runFor blocked (600 ms) | 1816.5 | completed |
| settle room chip measurement and fade | 1870.9 | completed |
| capture wok-kaki-kitchen | 8929.1 | completed |
| tabao-rush: production chip flow | 29958.8 | completed |
| Create room through host page | 803.2 | completed |
| click Join | 33.6 | completed |
| click Join | 30.0 | completed |
| click Join | 33.1 | completed |
| click Pick a game | 32.0 | completed |
| TV game highlight moves | 228.6 | completed |
| TV expands game | 270.4 | completed |
| Focus ○ Start | 231.2 | completed |
| Focus ○ Start | 176.2 | completed |
| Start selected game | 245.2 | completed |
| clock.runFor blocked (600 ms) | 360.9 | completed |
| settle room chip measurement and fade | 371.4 | completed |
| clock.runFor blocked (600 ms) | 354.5 | completed |
| settle room chip measurement and fade | 368.2 | completed |
| capture ali-bomb-memorise | 2831.8 | completed |
| .pp-table[data-phase="pick"] | 11980.8 | completed |
| clock.runFor blocked (600 ms) | 479.3 | completed |
| settle room chip measurement and fade | 349.9 | completed |
| clock.runFor blocked (600 ms) | 371.4 | completed |
| settle room chip measurement and fade | 361.1 | completed |
| capture ali-bomb-pick | 2957.6 | completed |
| peek-poker: production chip flow | 21015.5 | completed |
| Create room through host page | 816.9 | completed |
| click Join | 30.2 | completed |
| click Join | 34.0 | completed |
| click Join | 33.8 | completed |
| click Pick a game | 31.7 | completed |
| TV game highlight moves | 239.0 | completed |
| TV game highlight moves | 215.1 | completed |
| TV expands game | 271.3 | completed |
| Focus ○ Start | 230.5 | completed |
| Focus ○ Start | 213.2 | completed |
| Focus ○ Start | 196.3 | completed |
| Focus ○ Start | 193.4 | completed |
| Focus ○ Start | 223.1 | completed |
| Start selected game | 236.8 | completed |
| clock.runFor blocked (600 ms) | 371.3 | completed |
| settle room chip measurement and fade | 345.3 | completed |
| clock.runFor blocked (600 ms) | 370.7 | completed |
| settle room chip measurement and fade | 361.5 | completed |
| capture rabakz-question | 2822.5 | completed |
| clock.runFor blocked (600 ms) | 447.7 | completed |
| settle room chip measurement and fade | 361.5 | completed |
| click TV Resume | 35.9 | completed |
| clock.runFor blocked (600 ms) | 444.2 | completed |
| Resume acknowledged: pause dismissed | 3.2 | completed |
| .rz-frame[data-reveal="true"] | 221.4 | completed |
| clock.runFor blocked (600 ms) | 908.6 | completed |
| settle room chip measurement and fade | 698.9 | completed |
| clock.runFor blocked (600 ms) | 356.6 | completed |
| settle room chip measurement and fade | 365.3 | completed |
| capture rabakz-reveal | 3663.3 | completed |
| Continue TV scoreboard | 1059.4 | completed |
| Continue TV scoreboard | 3819.3 | completed |
| Continue TV scoreboard | 3675.8 | completed |
| Continue TV scoreboard | 3816.6 | completed |
| Continue TV scoreboard | 3862.3 | completed |
| Rabakz results | 17404.3 | completed |
| clock.runFor blocked (600 ms) | 934.9 | completed |
| settle room chip measurement and fade | 599.9 | completed |
| clock.runFor blocked (600 ms) | 355.7 | completed |
| settle room chip measurement and fade | 367.9 | completed |
| capture rabakz-results | 3640.1 | completed |
| clock.runFor blocked (600 ms) | 352.9 | completed |
| settle room chip measurement and fade | 368.1 | completed |
| clock.runFor blocked (600 ms) | 349.2 | completed |
| settle room chip measurement and fade | 364.3 | completed |
| capture rabakz-chip-reduced-motion | 2829.3 | completed |
| rabakz: production chip flow | 36192.6 | completed |
| cleanup clock.resume | 0.8 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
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
- Continue TV scoreboard: Continue TV scoreboard presses: 0 — no press needed, already in state
- Continue TV scoreboard: Continue TV scoreboard presses: 0 — no press needed, already in state
- Continue TV scoreboard: Continue TV scoreboard presses: 0 — no press needed, already in state
- Continue TV scoreboard: Continue TV scoreboard presses: 0 — no press needed, already in state
- Continue TV scoreboard: Continue TV scoreboard presses: 0 — no press needed, already in state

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
| ![16-host-wok-kaki-tutorial-1920.jpg](16-host-wok-kaki-tutorial-1920.jpg) | | |
| ![17-host-wok-kaki-tutorial-1280.jpg](17-host-wok-kaki-tutorial-1280.jpg) | | |
| ![29-host-wok-kaki-kitchen-1920.jpg](29-host-wok-kaki-kitchen-1920.jpg) | | |
| ![30-host-wok-kaki-kitchen-1280.jpg](30-host-wok-kaki-kitchen-1280.jpg) | | |
| ![31-host-ali-bomb-memorise-1920.jpg](31-host-ali-bomb-memorise-1920.jpg) | | |
| ![32-host-ali-bomb-memorise-1280.jpg](32-host-ali-bomb-memorise-1280.jpg) | | |
| ![33-host-ali-bomb-pick-1920.jpg](33-host-ali-bomb-pick-1920.jpg) | | |
| ![34-host-ali-bomb-pick-1280.jpg](34-host-ali-bomb-pick-1280.jpg) | | |
| ![35-host-rabakz-question-1920.jpg](35-host-rabakz-question-1920.jpg) | unsettled (live animation) | |
| ![36-host-rabakz-question-1280.jpg](36-host-rabakz-question-1280.jpg) | unsettled (live animation) | |
| ![37-host-chosen-pause-chip.jpg](37-host-chosen-pause-chip.jpg) | | |
| ![38-host-rabakz-reveal-1920.jpg](38-host-rabakz-reveal-1920.jpg) | | |
| ![39-host-rabakz-reveal-1280.jpg](39-host-rabakz-reveal-1280.jpg) | | |
| ![40-host-rabakz-results-1920.jpg](40-host-rabakz-results-1920.jpg) | | |
| ![41-host-rabakz-results-1280.jpg](41-host-rabakz-results-1280.jpg) | | |
| ![42-host-rabakz-chip-reduced-motion-1920.jpg](42-host-rabakz-chip-reduced-motion-1920.jpg) | | |
| ![43-host-rabakz-chip-reduced-motion-1280.jpg](43-host-rabakz-chip-reduced-motion-1280.jpg) | | |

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
| ![18-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg](18-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg) | | |
| ![19-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg](19-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg) | | |
| ![20-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg](20-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg) | | |
| ![21-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg](21-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg) | | |
| ![22-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg](22-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg) | | |
| ![23-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg](23-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg) | | |
| ![24-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg](24-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg) | | |
| ![25-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg](25-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg) | | |
| ![26-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg](26-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg) | | |
| ![27-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg](27-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg) | | |
| ![28-strip-tutorial-to-kitchen-chip-clearance-1280.jpg](28-strip-tutorial-to-kitchen-chip-clearance-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
