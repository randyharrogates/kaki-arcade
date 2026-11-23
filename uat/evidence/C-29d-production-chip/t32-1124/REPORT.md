# C-29d-production-chip UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 20 --max-mb 32 --out t32-1124`
Commit: `cf34656fa8b2ffb5b90fa449ffdba85e69ad6f04`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 8.1 | completed |
| install host clock | 5.4 | completed |
| Create room through host page | 562.9 | completed |
| click Join | 86.9 | completed |
| click Join | 44.4 | completed |
| click Join | 40.0 | completed |
| click Pick a game | 41.3 | completed |
| TV expands game | 648.1 | completed |
| Focus ○ Start | 245.5 | completed |
| Start selected game | 241.2 | completed |
| Ready seat 1 with own Circle | 123.1 | completed |
| Ready seat 2 with own Circle | 177.5 | completed |
| Ready seat 3 with own Circle | 174.4 | completed |
| clock.runFor blocked (600 ms) | 2661.7 | completed |
| settle room chip measurement and fade | 2197.6 | completed |
| clock.runFor blocked (600 ms) | 2258.2 | completed |
| settle room chip measurement and fade | 1966.3 | completed |
| capture wok-kaki-tutorial | 10503.2 | completed |
| clock.runFor blocked (600 ms) | 2284.1 | completed |
| clock.runFor blocked (100 ms) | 369.3 | completed |
| press tutorial button | 14.3 | completed |
| clock.runFor blocked (200 ms) | 790.0 | completed |
| tutorial input acknowledgement | 912.9 | completed |
| clock.runFor blocked (100 ms) | 461.7 | completed |
| clock.runFor blocked (100 ms) | 372.7 | completed |
| clock.runFor blocked (100 ms) | 366.5 | completed |
| clock.runFor blocked (100 ms) | 382.7 | completed |
| clock.runFor blocked (100 ms) | 413.0 | completed |
| clock.runFor blocked (100 ms) | 377.3 | completed |
| clock.runFor blocked (100 ms) | 408.9 | completed |
| clock.runFor blocked (100 ms) | 350.8 | completed |
| clock.runFor blocked (100 ms) | 403.1 | completed |
| kitchen | 1.3 | completed |
| settle room chip measurement and fade | 2463.2 | completed |
| clock.runFor blocked (600 ms) | 2447.0 | completed |
| settle room chip measurement and fade | 2307.4 | completed |
| clock.runFor blocked (600 ms) | 2306.3 | completed |
| settle room chip measurement and fade | 2112.9 | completed |
| capture wok-kaki-kitchen | 10569.7 | completed |
| tabao-rush: production chip flow | 38502.1 | completed |
| Create room through host page | 816.2 | completed |
| click Join | 31.2 | completed |
| click Join | 31.8 | completed |
| click Join | 30.4 | completed |
| click Pick a game | 37.7 | completed |
| TV expands game | 544.3 | completed |
| Focus ○ Start | 270.1 | completed |
| Start selected game | 233.4 | completed |
| Ready seat 1 with own Circle | 119.4 | completed |
| Ready seat 2 with own Circle | 213.6 | completed |
| Ready seat 3 with own Circle | 199.8 | completed |
| clock.runFor blocked (600 ms) | 2203.7 | completed |
| settle room chip measurement and fade | 1955.1 | completed |
| clock.runFor blocked (600 ms) | 1848.5 | completed |
| settle room chip measurement and fade | 1848.2 | completed |
| capture wok-kaki-tutorial | 9210.2 | completed |
| clock.runFor blocked (600 ms) | 1997.4 | completed |
| clock.runFor blocked (100 ms) | 258.2 | completed |
| press tutorial button | 9.9 | completed |
| clock.runFor blocked (200 ms) | 774.9 | completed |
| tutorial input acknowledgement | 893.1 | completed |
| clock.runFor blocked (100 ms) | 330.8 | completed |
| clock.runFor blocked (100 ms) | 335.3 | completed |
| clock.runFor blocked (100 ms) | 361.0 | completed |
| clock.runFor blocked (100 ms) | 386.3 | completed |
| clock.runFor blocked (100 ms) | 348.5 | completed |
| clock.runFor blocked (100 ms) | 324.8 | completed |
| clock.runFor blocked (100 ms) | 326.3 | completed |
| clock.runFor blocked (100 ms) | 380.7 | completed |
| clock.runFor blocked (100 ms) | 379.1 | completed |
| kitchen | 1.2 | completed |
| settle room chip measurement and fade | 2578.3 | completed |
| clock.runFor blocked (600 ms) | 2287.3 | completed |
| settle room chip measurement and fade | 2225.8 | completed |
| clock.runFor blocked (600 ms) | 2174.7 | completed |
| settle room chip measurement and fade | 2097.7 | completed |
| capture wok-kaki-kitchen | 10138.2 | completed |
| tabao-rush: production chip flow | 34292.5 | completed |
| Create room through host page | 818.4 | completed |
| click Join | 29.5 | completed |
| click Join | 31.3 | completed |
| click Join | 31.5 | completed |
| click Pick a game | 25.4 | completed |
| TV game highlight moves | 224.7 | completed |
| TV expands game | 302.5 | completed |
| Focus ○ Start | 206.9 | completed |
| Focus ○ Start | 166.6 | completed |
| Start selected game | 252.5 | completed |
| clock.runFor blocked (600 ms) | 344.9 | completed |
| settle room chip measurement and fade | 368.6 | completed |
| clock.runFor blocked (600 ms) | 355.7 | completed |
| settle room chip measurement and fade | 367.9 | completed |
| capture ali-bomb-memorise | 2839.1 | completed |
| .pp-table[data-phase="pick"] | 11969.3 | completed |
| clock.runFor blocked (600 ms) | 481.1 | completed |
| settle room chip measurement and fade | 346.8 | completed |
| clock.runFor blocked (600 ms) | 368.7 | completed |
| settle room chip measurement and fade | 360.4 | completed |
| capture ali-bomb-pick | 2916.0 | completed |
| peek-poker: production chip flow | 21059.5 | completed |
| Create room through host page | 814.5 | completed |
| click Join | 31.3 | completed |
| click Join | 30.3 | completed |
| click Join | 31.7 | completed |
| click Pick a game | 30.0 | completed |
| TV game highlight moves | 225.8 | completed |
| TV game highlight moves | 232.5 | completed |
| TV expands game | 260.9 | completed |
| Focus ○ Start | 227.8 | completed |
| Focus ○ Start | 210.4 | completed |
| Focus ○ Start | 195.1 | completed |
| Focus ○ Start | 179.4 | completed |
| Focus ○ Start | 210.6 | completed |
| Start selected game | 225.0 | completed |
| clock.runFor blocked (600 ms) | 370.7 | completed |
| settle room chip measurement and fade | 345.8 | completed |
| clock.runFor blocked (600 ms) | 374.4 | completed |
| settle room chip measurement and fade | 365.5 | completed |
| capture rabakz-question | 2842.0 | completed |
| clock.runFor blocked (600 ms) | 442.3 | completed |
| settle room chip measurement and fade | 361.9 | completed |
| click TV Resume | 36.7 | completed |
| clock.runFor blocked (600 ms) | 458.6 | completed |
| Resume acknowledged: pause dismissed | 3.0 | completed |
| .rz-frame[data-reveal="true"] | 184.6 | completed |
| clock.runFor blocked (600 ms) | 925.6 | completed |
| settle room chip measurement and fade | 696.9 | completed |
| clock.runFor blocked (600 ms) | 351.3 | completed |
| settle room chip measurement and fade | 358.0 | completed |
| capture rabakz-reveal | 3710.2 | completed |
| Continue TV scoreboard | 1019.5 | completed |
| Continue TV scoreboard | 3829.7 | completed |
| Continue TV scoreboard | 3751.0 | completed |
| Continue TV scoreboard | 3687.0 | completed |
| Continue TV scoreboard | 3828.9 | completed |
| Rabakz results | 17303.1 | completed |
| clock.runFor blocked (600 ms) | 948.1 | completed |
| settle room chip measurement and fade | 593.7 | completed |
| clock.runFor blocked (600 ms) | 355.6 | completed |
| settle room chip measurement and fade | 368.7 | completed |
| capture rabakz-results | 3609.2 | completed |
| clock.runFor blocked (600 ms) | 351.6 | completed |
| settle room chip measurement and fade | 363.2 | completed |
| clock.runFor blocked (600 ms) | 351.8 | completed |
| settle room chip measurement and fade | 359.0 | completed |
| capture rabakz-chip-reduced-motion | 2760.1 | completed |
| rabakz: production chip flow | 35985.1 | completed |
| cleanup clock.resume | 0.5 | completed |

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
