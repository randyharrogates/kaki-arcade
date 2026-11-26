# C-29d-production-chip UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Codex reviewed all 44 images, including both ten-frame tutorial transitions. The run passed all 150 automated steps. At both sizes the room code moved below the kitchen on entry and remained legible. Ali Bomb kept it clear of the grid. Rabakz kept it clear of the question, reveal, pause panel and scoreboard. Stills 41–44 show the scoreboard after question 5. They do not establish final-podium placement. X-44 tracks the missing final-phase check.

Command: `node tools/uat/run.mjs C-29d-production-chip --phones 3 --timeout-min 60 --max-mb 32 --production --frames --out codex-baseline-3p-1126`
Commit: `d467e823e6d98fcd2063992fcfce0ac07da916d0`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 5.9 | completed |
| install host clock | 2.2 | completed |
| Create room through host page | 906.7 | completed |
| click Join | 37.9 | completed |
| click Join | 28.9 | completed |
| click Join | 38.4 | completed |
| click Pick a game | 7.1 | completed |
| TV expands game | 576.0 | completed |
| Focus ○ Start | 217.1 | completed |
| Start selected game | 249.0 | completed |
| Ready seat 1 with own Circle | 117.3 | completed |
| Ready seat 2 with own Circle | 116.0 | completed |
| Ready seat 3 with own Circle | 123.5 | completed |
| clock.runFor blocked (600 ms) | 742.7 | completed |
| settle room chip measurement and fade | 796.6 | completed |
| clock.runFor blocked (600 ms) | 775.8 | completed |
| settle room chip measurement and fade | 755.7 | completed |
| capture wok-kaki-tutorial | 4441.6 | completed |
| clock.runFor blocked (600 ms) | 764.3 | completed |
| clock.runFor blocked (100 ms) | 102.3 | completed |
| press tutorial button | 14.7 | completed |
| clock.runFor blocked (200 ms) | 231.8 | completed |
| tutorial input acknowledgement | 358.0 | completed |
| clock.runFor blocked (100 ms) | 117.2 | completed |
| clock.runFor blocked (100 ms) | 94.5 | completed |
| clock.runFor blocked (100 ms) | 96.5 | completed |
| clock.runFor blocked (100 ms) | 106.0 | completed |
| clock.runFor blocked (100 ms) | 106.6 | completed |
| clock.runFor blocked (100 ms) | 92.1 | completed |
| clock.runFor blocked (100 ms) | 97.6 | completed |
| clock.runFor blocked (100 ms) | 92.5 | completed |
| clock.runFor blocked (100 ms) | 113.9 | completed |
| kitchen | 1.0 | completed |
| settle room chip measurement and fade | 768.2 | completed |
| clock.runFor blocked (600 ms) | 757.2 | completed |
| settle room chip measurement and fade | 796.9 | completed |
| clock.runFor blocked (600 ms) | 756.5 | completed |
| settle room chip measurement and fade | 745.8 | completed |
| capture wok-kaki-kitchen | 4407.0 | completed |
| resume production round clock | 0.4 | completed |
| production round clock is running | 103.0 | completed |
| tabao-rush: production chip flow | 222766.4 | completed |
| Create room through host page | 822.4 | completed |
| click Join | 33.1 | completed |
| click Join | 31.7 | completed |
| click Join | 30.4 | completed |
| click Pick a game | 30.0 | completed |
| TV expands game | 531.7 | completed |
| Focus ○ Start | 257.4 | completed |
| Start selected game | 252.1 | completed |
| Ready seat 1 with own Circle | 114.3 | completed |
| Ready seat 2 with own Circle | 126.3 | completed |
| Ready seat 3 with own Circle | 126.7 | completed |
| clock.runFor blocked (600 ms) | 764.1 | completed |
| settle room chip measurement and fade | 789.6 | completed |
| clock.runFor blocked (600 ms) | 758.4 | completed |
| settle room chip measurement and fade | 777.9 | completed |
| capture wok-kaki-tutorial | 4455.9 | completed |
| clock.runFor blocked (600 ms) | 786.6 | completed |
| clock.runFor blocked (100 ms) | 100.3 | completed |
| press tutorial button | 9.5 | completed |
| clock.runFor blocked (200 ms) | 244.2 | completed |
| tutorial input acknowledgement | 363.1 | completed |
| clock.runFor blocked (100 ms) | 95.6 | completed |
| clock.runFor blocked (100 ms) | 96.5 | completed |
| clock.runFor blocked (100 ms) | 96.5 | completed |
| clock.runFor blocked (100 ms) | 126.5 | completed |
| clock.runFor blocked (100 ms) | 92.6 | completed |
| clock.runFor blocked (100 ms) | 100.0 | completed |
| clock.runFor blocked (100 ms) | 94.0 | completed |
| clock.runFor blocked (100 ms) | 105.8 | completed |
| clock.runFor blocked (100 ms) | 93.0 | completed |
| kitchen | 1.1 | completed |
| settle room chip measurement and fade | 776.1 | completed |
| clock.runFor blocked (600 ms) | 745.4 | completed |
| settle room chip measurement and fade | 809.4 | completed |
| clock.runFor blocked (600 ms) | 725.6 | completed |
| settle room chip measurement and fade | 784.0 | completed |
| capture wok-kaki-kitchen | 4431.5 | completed |
| tabao-rush: production chip flow | 18290.2 | completed |
| Create room through host page | 817.6 | completed |
| click Join | 33.0 | completed |
| click Join | 33.7 | completed |
| click Join | 31.3 | completed |
| click Pick a game | 30.4 | completed |
| TV game highlight moves | 229.2 | completed |
| TV expands game | 311.4 | completed |
| Focus ○ Start | 227.8 | completed |
| Focus ○ Start | 198.8 | completed |
| Start selected game | 353.8 | completed |
| clock.runFor blocked (600 ms) | 349.5 | completed |
| settle room chip measurement and fade | 364.6 | completed |
| clock.runFor blocked (600 ms) | 356.8 | completed |
| settle room chip measurement and fade | 365.6 | completed |
| capture ali-bomb-memorise | 2795.7 | completed |
| .pp-table[data-phase="pick"] | 11524.6 | completed |
| clock.runFor blocked (600 ms) | 476.3 | completed |
| settle room chip measurement and fade | 337.0 | completed |
| clock.runFor blocked (600 ms) | 371.7 | completed |
| settle room chip measurement and fade | 360.6 | completed |
| capture ali-bomb-pick | 2880.3 | completed |
| peek-poker: production chip flow | 20745.3 | completed |
| Create room through host page | 803.9 | completed |
| click Join | 34.0 | completed |
| click Join | 32.5 | completed |
| click Join | 32.4 | completed |
| click Pick a game | 27.8 | completed |
| TV game highlight moves | 241.7 | completed |
| TV game highlight moves | 230.0 | completed |
| TV expands game | 267.5 | completed |
| Focus ○ Start | 211.5 | completed |
| Focus ○ Start | 197.7 | completed |
| Focus ○ Start | 181.7 | completed |
| Focus ○ Start | 196.9 | completed |
| Focus ○ Start | 214.4 | completed |
| Start selected game | 248.8 | completed |
| clock.runFor blocked (600 ms) | 367.7 | completed |
| settle room chip measurement and fade | 344.0 | completed |
| clock.runFor blocked (600 ms) | 377.5 | completed |
| settle room chip measurement and fade | 353.7 | completed |
| capture rabakz-question | 2783.2 | completed |
| clock.runFor blocked (600 ms) | 447.1 | completed |
| settle room chip measurement and fade | 357.5 | completed |
| click TV Resume | 27.7 | completed |
| clock.runFor blocked (600 ms) | 444.2 | completed |
| Resume acknowledged: pause dismissed | 1.0 | completed |
| .rz-frame[data-reveal="true"] | 179.7 | completed |
| clock.runFor blocked (600 ms) | 929.5 | completed |
| settle room chip measurement and fade | 697.7 | completed |
| clock.runFor blocked (600 ms) | 361.0 | completed |
| settle room chip measurement and fade | 377.7 | completed |
| capture rabakz-reveal | 3749.3 | completed |
| Continue TV scoreboard | 1088.8 | completed |
| Continue TV scoreboard | 3898.7 | completed |
| Continue TV scoreboard | 3830.2 | completed |
| Continue TV scoreboard | 3666.5 | completed |
| Continue TV scoreboard | 3806.5 | completed |
| Rabakz results | 17472.2 | completed |
| clock.runFor blocked (600 ms) | 946.3 | completed |
| settle room chip measurement and fade | 607.9 | completed |
| clock.runFor blocked (600 ms) | 364.7 | completed |
| settle room chip measurement and fade | 369.3 | completed |
| capture rabakz-results | 3675.6 | completed |
| clock.runFor blocked (600 ms) | 351.5 | completed |
| settle room chip measurement and fade | 372.5 | completed |
| clock.runFor blocked (600 ms) | 357.9 | completed |
| settle room chip measurement and fade | 366.2 | completed |
| capture rabakz-chip-reduced-motion | 2821.0 | completed |
| rabakz: production chip flow | 36244.0 | completed |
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
| ![16-host-production-round-end-1920.jpg](16-host-production-round-end-1920.jpg) | | |
| ![17-host-wok-kaki-tutorial-1920.jpg](17-host-wok-kaki-tutorial-1920.jpg) | | |
| ![18-host-wok-kaki-tutorial-1280.jpg](18-host-wok-kaki-tutorial-1280.jpg) | | |
| ![30-host-wok-kaki-kitchen-1920.jpg](30-host-wok-kaki-kitchen-1920.jpg) | | |
| ![31-host-wok-kaki-kitchen-1280.jpg](31-host-wok-kaki-kitchen-1280.jpg) | | |
| ![32-host-ali-bomb-memorise-1920.jpg](32-host-ali-bomb-memorise-1920.jpg) | | |
| ![33-host-ali-bomb-memorise-1280.jpg](33-host-ali-bomb-memorise-1280.jpg) | | |
| ![34-host-ali-bomb-pick-1920.jpg](34-host-ali-bomb-pick-1920.jpg) | | |
| ![35-host-ali-bomb-pick-1280.jpg](35-host-ali-bomb-pick-1280.jpg) | | |
| ![36-host-rabakz-question-1920.jpg](36-host-rabakz-question-1920.jpg) | unsettled (live animation) | |
| ![37-host-rabakz-question-1280.jpg](37-host-rabakz-question-1280.jpg) | unsettled (live animation) | |
| ![38-host-chosen-pause-chip.jpg](38-host-chosen-pause-chip.jpg) | | |
| ![39-host-rabakz-reveal-1920.jpg](39-host-rabakz-reveal-1920.jpg) | | |
| ![40-host-rabakz-reveal-1280.jpg](40-host-rabakz-reveal-1280.jpg) | | |
| ![41-host-rabakz-results-1920.jpg](41-host-rabakz-results-1920.jpg) | | |
| ![42-host-rabakz-results-1280.jpg](42-host-rabakz-results-1280.jpg) | | |
| ![43-host-rabakz-chip-reduced-motion-1920.jpg](43-host-rabakz-chip-reduced-motion-1920.jpg) | | |
| ![44-host-rabakz-chip-reduced-motion-1280.jpg](44-host-rabakz-chip-reduced-motion-1280.jpg) | | |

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
| ![19-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg](19-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg) | | |
| ![20-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg](20-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg) | | |
| ![21-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg](21-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg) | | |
| ![22-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg](22-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg) | | |
| ![23-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg](23-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg) | | |
| ![24-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg](24-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg) | | |
| ![25-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg](25-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg) | | |
| ![26-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg](26-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg) | | |
| ![27-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg](27-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg) | | |
| ![28-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg](28-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg) | | |
| ![29-strip-tutorial-to-kitchen-chip-clearance-1280.jpg](29-strip-tutorial-to-kitchen-chip-clearance-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
