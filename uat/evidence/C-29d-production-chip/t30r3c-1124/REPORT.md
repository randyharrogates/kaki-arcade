# C-29d-production-chip UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 20 --max-mb 32 --out t30r3c-1124`
Commit: `31b95cec17ff6bfced73f312869d842a52083f9d`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 6.7 | completed |
| install host clock | 4.4 | completed |
| Create room through host page | 911.4 | completed |
| click Join | 32.9 | completed |
| click Join | 45.3 | completed |
| click Join | 46.0 | completed |
| click Pick a game | 15.8 | completed |
| TV expands game | 529.0 | completed |
| Focus ○ Start | 244.1 | completed |
| Start selected game | 242.5 | completed |
| Ready seat 1 with own Circle | 192.1 | completed |
| Ready seat 2 with own Circle | 220.8 | completed |
| Ready seat 3 with own Circle | 152.2 | completed |
| clock.runFor blocked (600 ms) | 2162.3 | completed |
| settle room chip measurement and fade | 1962.6 | completed |
| room chip settled | 1.8 | completed |
| clock.runFor blocked (600 ms) | 1612.4 | completed |
| settle room chip measurement and fade | 2005.8 | completed |
| room chip settled | 1.3 | completed |
| capture wok-kaki-tutorial | 9086.5 | completed |
| clock.runFor blocked (600 ms) | 1692.8 | completed |
| clock.runFor blocked (100 ms) | 238.4 | completed |
| press tutorial button | 20.8 | completed |
| clock.runFor blocked (200 ms) | 623.5 | completed |
| tutorial input acknowledgement | 751.8 | completed |
| clock.runFor blocked (100 ms) | 269.2 | completed |
| clock.runFor blocked (100 ms) | 282.1 | completed |
| clock.runFor blocked (100 ms) | 266.0 | completed |
| clock.runFor blocked (100 ms) | 310.8 | completed |
| clock.runFor blocked (100 ms) | 272.7 | completed |
| clock.runFor blocked (100 ms) | 276.6 | completed |
| clock.runFor blocked (100 ms) | 283.9 | completed |
| clock.runFor blocked (100 ms) | 311.1 | completed |
| clock.runFor blocked (100 ms) | 270.0 | completed |
| kitchen | 0.9 | completed |
| settle room chip measurement and fade | 1791.5 | completed |
| room chip settled | 1.3 | completed |
| clock.runFor blocked (600 ms) | 1800.8 | completed |
| settle room chip measurement and fade | 1890.5 | completed |
| room chip settled | 1.3 | completed |
| clock.runFor blocked (600 ms) | 1801.8 | completed |
| settle room chip measurement and fade | 1829.8 | completed |
| room chip settled | 1.0 | completed |
| capture wok-kaki-kitchen | 8656.1 | completed |
| tabao-rush: production chip flow | 30867.8 | completed |
| Create room through host page | 828.3 | completed |
| click Join | 29.5 | completed |
| click Join | 30.5 | completed |
| click Join | 30.1 | completed |
| click Pick a game | 35.3 | completed |
| TV game highlight moves | 222.6 | completed |
| TV expands game | 300.9 | completed |
| Focus ○ Start | 227.7 | completed |
| Focus ○ Start | 191.0 | completed |
| Start selected game | 238.4 | completed |
| clock.runFor blocked (600 ms) | 354.0 | completed |
| settle room chip measurement and fade | 363.4 | completed |
| room chip settled | 2.3 | completed |
| clock.runFor blocked (600 ms) | 351.0 | completed |
| settle room chip measurement and fade | 365.7 | completed |
| room chip settled | 1.7 | completed |
| capture ali-bomb-memorise | 2795.7 | completed |
| .pp-table[data-phase="pick"] | 11789.9 | completed |
| clock.runFor blocked (600 ms) | 490.2 | completed |
| settle room chip measurement and fade | 337.7 | completed |
| room chip settled | 1.4 | completed |
| clock.runFor blocked (600 ms) | 367.5 | completed |
| settle room chip measurement and fade | 369.1 | completed |
| room chip settled | 3.6 | completed |
| capture ali-bomb-pick | 2936.4 | completed |
| peek-poker: production chip flow | 20953.7 | completed |
| Create room through host page | 811.2 | completed |
| click Join | 28.6 | completed |
| click Join | 31.6 | completed |
| click Join | 30.9 | completed |
| click Pick a game | 36.0 | completed |
| TV game highlight moves | 230.3 | completed |
| TV game highlight moves | 213.6 | completed |
| TV expands game | 281.6 | completed |
| Focus ○ Start | 230.5 | completed |
| Focus ○ Start | 201.5 | completed |
| Focus ○ Start | 205.5 | completed |
| Focus ○ Start | 191.0 | completed |
| Focus ○ Start | 209.2 | completed |
| Start selected game | 242.3 | completed |
| clock.runFor blocked (600 ms) | 357.5 | completed |
| settle room chip measurement and fade | 349.7 | completed |
| room chip settled | 2.3 | completed |
| clock.runFor blocked (600 ms) | 364.5 | completed |
| settle room chip measurement and fade | 354.5 | completed |
| room chip settled | 2.4 | completed |
| capture rabakz-question | 2807.9 | completed |
| clock.runFor blocked (600 ms) | 446.7 | completed |
| settle room chip measurement and fade | 355.3 | completed |
| room chip settled | 3.2 | completed |
| click TV Resume | 23.3 | completed |
| clock.runFor blocked (600 ms) | 458.0 | completed |
| Resume acknowledged: pause dismissed | 0.9 | completed |
| .rz-frame[data-reveal="true"] | 176.7 | completed |
| clock.runFor blocked (600 ms) | 919.0 | completed |
| settle room chip measurement and fade | 692.1 | completed |
| room chip settled | 1.3 | completed |
| clock.runFor blocked (600 ms) | 347.6 | completed |
| settle room chip measurement and fade | 373.5 | completed |
| room chip settled | 3.8 | completed |
| capture rabakz-reveal | 3686.5 | completed |
| Continue TV scoreboard | 1086.4 | completed |
| Continue TV scoreboard | 3706.8 | completed |
| Continue TV scoreboard | 3686.3 | completed |
| Continue TV scoreboard | 3664.3 | completed |
| Continue TV scoreboard | 3782.7 | completed |
| Rabakz results | 17137.5 | completed |
| clock.runFor blocked (600 ms) | 943.3 | completed |
| settle room chip measurement and fade | 588.4 | completed |
| room chip settled | 3.5 | completed |
| clock.runFor blocked (600 ms) | 361.1 | completed |
| settle room chip measurement and fade | 362.0 | completed |
| room chip settled | 1.4 | completed |
| capture rabakz-results | 3615.8 | completed |
| clock.runFor blocked (600 ms) | 342.1 | completed |
| settle room chip measurement and fade | 370.4 | completed |
| room chip settled | 5.4 | completed |
| clock.runFor blocked (600 ms) | 354.4 | completed |
| settle room chip measurement and fade | 367.1 | completed |
| room chip settled | 2.2 | completed |
| capture rabakz-chip-reduced-motion | 2802.0 | completed |
| rabakz: production chip flow | 35790.6 | completed |
| cleanup clock.resume | 0.6 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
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
| ![16-host-ali-bomb-memorise-1920.jpg](16-host-ali-bomb-memorise-1920.jpg) | | |
| ![17-host-ali-bomb-memorise-1280.jpg](17-host-ali-bomb-memorise-1280.jpg) | | |
| ![18-host-ali-bomb-pick-1920.jpg](18-host-ali-bomb-pick-1920.jpg) | | |
| ![19-host-ali-bomb-pick-1280.jpg](19-host-ali-bomb-pick-1280.jpg) | | |
| ![20-host-rabakz-question-1920.jpg](20-host-rabakz-question-1920.jpg) | unsettled (live animation) | |
| ![21-host-rabakz-question-1280.jpg](21-host-rabakz-question-1280.jpg) | unsettled (live animation) | |
| ![22-host-chosen-pause-chip.jpg](22-host-chosen-pause-chip.jpg) | | |
| ![23-host-rabakz-reveal-1920.jpg](23-host-rabakz-reveal-1920.jpg) | | |
| ![24-host-rabakz-reveal-1280.jpg](24-host-rabakz-reveal-1280.jpg) | | |
| ![25-host-rabakz-results-1920.jpg](25-host-rabakz-results-1920.jpg) | | |
| ![26-host-rabakz-results-1280.jpg](26-host-rabakz-results-1280.jpg) | | |
| ![27-host-rabakz-chip-reduced-motion-1920.jpg](27-host-rabakz-chip-reduced-motion-1920.jpg) | | |
| ![28-host-rabakz-chip-reduced-motion-1280.jpg](28-host-rabakz-chip-reduced-motion-1280.jpg) | | |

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
