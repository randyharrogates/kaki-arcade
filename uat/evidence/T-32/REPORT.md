# C-29d-production-chip UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-29d-production-chip --production --frames --phones 3 --timeout-min 20 --max-mb 32 --out rerun2-1124`
Commit: `cf34656fa8b2ffb5b90fa449ffdba85e69ad6f04`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| check production HTML | 5.5 | completed |
| install host clock | 4.5 | completed |
| Create room through host page | 901.5 | completed |
| click Join | 69.7 | completed |
| click Join | 41.5 | completed |
| click Join | 42.2 | completed |
| click Pick a game | 26.9 | completed |
| TV expands game | 582.1 | completed |
| Focus ○ Start | 228.3 | completed |
| Start selected game | 244.6 | completed |
| Ready seat 1 with own Circle | 160.4 | completed |
| Ready seat 2 with own Circle | 247.2 | completed |
| Ready seat 3 with own Circle | 290.2 | completed |
| clock.runFor blocked (600 ms) | 2457.7 | completed |
| settle room chip measurement and fade | 2225.7 | completed |
| clock.runFor blocked (600 ms) | 2314.3 | completed |
| settle room chip measurement and fade | 1867.5 | completed |
| capture wok-kaki-tutorial | 10590.7 | failed |
| clock.runFor blocked (600 ms) | 2088.2 | completed |
| clock.runFor blocked (100 ms) | 317.2 | completed |
| press tutorial button | 16.3 | completed |
| clock.runFor blocked (200 ms) | 704.1 | completed |
| tutorial input acknowledgement | 828.2 | completed |
| clock.runFor blocked (100 ms) | 309.7 | completed |
| clock.runFor blocked (100 ms) | 389.0 | completed |
| clock.runFor blocked (100 ms) | 324.9 | completed |
| clock.runFor blocked (100 ms) | 372.3 | completed |
| clock.runFor blocked (100 ms) | 336.5 | completed |
| clock.runFor blocked (100 ms) | 394.7 | completed |
| clock.runFor blocked (100 ms) | 353.1 | completed |
| clock.runFor blocked (100 ms) | 324.5 | completed |
| clock.runFor blocked (100 ms) | 353.1 | completed |
| kitchen | 1.3 | completed |
| settle room chip measurement and fade | 2244.6 | completed |
| clock.runFor blocked (600 ms) | 2318.2 | completed |
| settle room chip measurement and fade | 2086.0 | completed |
| clock.runFor blocked (600 ms) | 2286.4 | completed |
| settle room chip measurement and fade | 2177.3 | completed |
| capture wok-kaki-kitchen | 10220.7 | completed |
| tabao-rush: production chip flow | 36399.3 | failed |
| Create room through host page | 812.5 | completed |
| click Join | 30.9 | completed |
| click Join | 32.5 | completed |
| click Join | 34.2 | completed |
| click Pick a game | 29.4 | completed |
| TV expands game | 528.9 | completed |
| Focus ○ Start | 265.4 | completed |
| Start selected game | 233.9 | completed |
| Ready seat 1 with own Circle | 158.1 | completed |
| Ready seat 2 with own Circle | 186.0 | completed |
| Ready seat 3 with own Circle | 161.9 | completed |
| clock.runFor blocked (600 ms) | 2070.3 | completed |
| settle room chip measurement and fade | 1896.1 | completed |
| clock.runFor blocked (600 ms) | 1980.1 | completed |
| settle room chip measurement and fade | 2007.7 | completed |
| capture wok-kaki-tutorial | 9300.2 | completed |
| clock.runFor blocked (600 ms) | 1935.8 | completed |
| clock.runFor blocked (100 ms) | 251.2 | completed |
| press tutorial button | 16.2 | completed |
| clock.runFor blocked (200 ms) | 730.9 | completed |
| tutorial input acknowledgement | 855.0 | completed |
| clock.runFor blocked (100 ms) | 309.7 | completed |
| clock.runFor blocked (100 ms) | 323.5 | completed |
| clock.runFor blocked (100 ms) | 374.2 | completed |
| clock.runFor blocked (100 ms) | 314.0 | completed |
| clock.runFor blocked (100 ms) | 331.8 | completed |
| clock.runFor blocked (100 ms) | 358.1 | completed |
| clock.runFor blocked (100 ms) | 391.3 | completed |
| clock.runFor blocked (100 ms) | 326.7 | completed |
| clock.runFor blocked (100 ms) | 323.9 | completed |
| kitchen | 1.1 | completed |
| settle room chip measurement and fade | 2255.4 | completed |
| clock.runFor blocked (600 ms) | 2289.5 | completed |
| settle room chip measurement and fade | 2146.6 | completed |
| clock.runFor blocked (600 ms) | 2354.7 | completed |
| settle room chip measurement and fade | 2067.7 | completed |
| capture wok-kaki-kitchen | 10216.9 | completed |
| tabao-rush: production chip flow | 33312.1 | completed |
| Create room through host page | 826.3 | completed |
| click Join | 29.0 | completed |
| click Join | 32.2 | completed |
| click Join | 32.5 | completed |
| click Pick a game | 37.3 | completed |
| TV game highlight moves | 229.9 | completed |
| TV expands game | 273.3 | completed |
| Focus ○ Start | 227.2 | completed |
| Focus ○ Start | 161.9 | completed |
| Start selected game | 249.2 | completed |
| clock.runFor blocked (600 ms) | 349.6 | completed |
| settle room chip measurement and fade | 371.5 | completed |
| clock.runFor blocked (600 ms) | 352.7 | completed |
| settle room chip measurement and fade | 362.8 | completed |
| capture ali-bomb-memorise | 2814.1 | completed |
| .pp-table[data-phase="pick"] | 11977.8 | completed |
| clock.runFor blocked (600 ms) | 492.1 | completed |
| settle room chip measurement and fade | 345.5 | completed |
| clock.runFor blocked (600 ms) | 364.0 | completed |
| settle room chip measurement and fade | 358.8 | completed |
| capture ali-bomb-pick | 2925.3 | completed |
| peek-poker: production chip flow | 20961.0 | completed |
| Create room through host page | 816.0 | completed |
| click Join | 32.0 | completed |
| click Join | 32.9 | completed |
| click Join | 31.7 | completed |
| click Pick a game | 34.5 | completed |
| TV game highlight moves | 224.0 | completed |
| TV game highlight moves | 227.1 | completed |
| TV expands game | 276.9 | completed |
| Focus ○ Start | 219.3 | completed |
| Focus ○ Start | 206.5 | completed |
| Focus ○ Start | 200.1 | completed |
| Focus ○ Start | 190.1 | completed |
| Focus ○ Start | 198.7 | completed |
| Start selected game | 268.4 | completed |
| clock.runFor blocked (600 ms) | 368.3 | completed |
| settle room chip measurement and fade | 354.0 | completed |
| clock.runFor blocked (600 ms) | 372.7 | completed |
| settle room chip measurement and fade | 356.5 | completed |
| capture rabakz-question | 2804.3 | completed |
| clock.runFor blocked (600 ms) | 454.3 | completed |
| settle room chip measurement and fade | 359.5 | completed |
| click TV Resume | 34.6 | completed |
| clock.runFor blocked (600 ms) | 440.9 | completed |
| Resume acknowledged: pause dismissed | 2.4 | completed |
| .rz-frame[data-reveal="true"] | 211.5 | completed |
| clock.runFor blocked (600 ms) | 899.2 | completed |
| settle room chip measurement and fade | 696.6 | completed |
| clock.runFor blocked (600 ms) | 355.5 | completed |
| settle room chip measurement and fade | 366.4 | completed |
| capture rabakz-reveal | 3657.5 | completed |
| Continue TV scoreboard | 1042.7 | completed |
| Continue TV scoreboard | 3776.1 | completed |
| Continue TV scoreboard | 3759.9 | completed |
| Continue TV scoreboard | 3756.1 | completed |
| Continue TV scoreboard | 3809.3 | completed |
| Rabakz results | 17323.2 | completed |
| clock.runFor blocked (600 ms) | 926.4 | completed |
| settle room chip measurement and fade | 590.6 | completed |
| clock.runFor blocked (600 ms) | 361.1 | completed |
| settle room chip measurement and fade | 364.1 | completed |
| capture rabakz-results | 3621.2 | completed |
| clock.runFor blocked (600 ms) | 352.8 | completed |
| settle room chip measurement and fade | 360.8 | completed |
| clock.runFor blocked (600 ms) | 347.3 | completed |
| settle room chip measurement and fade | 359.7 | completed |
| capture rabakz-chip-reduced-motion | 2763.9 | completed |
| rabakz: production chip flow | 35964.0 | completed |
| cleanup clock.resume | 0.6 | completed |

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
- capture wok-kaki-tutorial — wok-kaki-tutorial-1920: every visible chip clears kitchen, rail and cards: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
+ actual - expected

+ [
+   {
+     chip: {
+       height: 89,
+       width: 301,
+       x: 545.515625,
+       y: 55
+     },
+     obstacle: {
+       height: 721.5203200528573,
+       width: 1002.0018945534789,
+       x: 92,
+       y: 117.4796799471427
+     },
+     outgoing: false
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:71:97
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at clearance (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:71:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:85:43
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/C-29d-production-chip.mjs:119:11
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
  Evidence: [01-host-failure.png](01-host-failure.png), [02-phone1-failure.png](02-phone1-failure.png), [04-phone3-failure.png](04-phone3-failure.png), [03-phone2-failure.png](03-phone2-failure.png)

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-failure.png](01-host-failure.png) | | |
| ![02-phone1-failure.png](02-phone1-failure.png) | | |
| ![04-phone3-failure.png](04-phone3-failure.png) | | |
| ![03-phone2-failure.png](03-phone2-failure.png) | | |
| ![05-host-wok-kaki-tutorial-1920.jpg](05-host-wok-kaki-tutorial-1920.jpg) | | |
| ![06-host-wok-kaki-tutorial-1280.jpg](06-host-wok-kaki-tutorial-1280.jpg) | | |
| ![18-host-wok-kaki-kitchen-1920.jpg](18-host-wok-kaki-kitchen-1920.jpg) | | |
| ![19-host-wok-kaki-kitchen-1280.jpg](19-host-wok-kaki-kitchen-1280.jpg) | | |
| ![20-host-wok-kaki-tutorial-1920.jpg](20-host-wok-kaki-tutorial-1920.jpg) | | |
| ![21-host-wok-kaki-tutorial-1280.jpg](21-host-wok-kaki-tutorial-1280.jpg) | | |
| ![33-host-wok-kaki-kitchen-1920.jpg](33-host-wok-kaki-kitchen-1920.jpg) | | |
| ![34-host-wok-kaki-kitchen-1280.jpg](34-host-wok-kaki-kitchen-1280.jpg) | | |
| ![35-host-ali-bomb-memorise-1920.jpg](35-host-ali-bomb-memorise-1920.jpg) | | |
| ![36-host-ali-bomb-memorise-1280.jpg](36-host-ali-bomb-memorise-1280.jpg) | | |
| ![37-host-ali-bomb-pick-1920.jpg](37-host-ali-bomb-pick-1920.jpg) | | |
| ![38-host-ali-bomb-pick-1280.jpg](38-host-ali-bomb-pick-1280.jpg) | | |
| ![39-host-rabakz-question-1920.jpg](39-host-rabakz-question-1920.jpg) | unsettled (live animation) | |
| ![40-host-rabakz-question-1280.jpg](40-host-rabakz-question-1280.jpg) | unsettled (live animation) | |
| ![41-host-chosen-pause-chip.jpg](41-host-chosen-pause-chip.jpg) | | |
| ![42-host-rabakz-reveal-1920.jpg](42-host-rabakz-reveal-1920.jpg) | | |
| ![43-host-rabakz-reveal-1280.jpg](43-host-rabakz-reveal-1280.jpg) | | |
| ![44-host-rabakz-results-1920.jpg](44-host-rabakz-results-1920.jpg) | | |
| ![45-host-rabakz-results-1280.jpg](45-host-rabakz-results-1280.jpg) | | |
| ![46-host-rabakz-chip-reduced-motion-1920.jpg](46-host-rabakz-chip-reduced-motion-1920.jpg) | | |
| ![47-host-rabakz-chip-reduced-motion-1280.jpg](47-host-rabakz-chip-reduced-motion-1280.jpg) | | |
| ![48-host-failure.png](48-host-failure.png) | | |
| ![49-phone1-failure.png](49-phone1-failure.png) | | |
| ![51-phone3-failure.png](51-phone3-failure.png) | | |
| ![50-phone2-failure.png](50-phone2-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![07-host-tutorial-to-kitchen-chip-clearance-1920-frame01.jpg](07-host-tutorial-to-kitchen-chip-clearance-1920-frame01.jpg) | | |
| ![08-host-tutorial-to-kitchen-chip-clearance-1920-frame02.jpg](08-host-tutorial-to-kitchen-chip-clearance-1920-frame02.jpg) | | |
| ![09-host-tutorial-to-kitchen-chip-clearance-1920-frame03.jpg](09-host-tutorial-to-kitchen-chip-clearance-1920-frame03.jpg) | | |
| ![10-host-tutorial-to-kitchen-chip-clearance-1920-frame04.jpg](10-host-tutorial-to-kitchen-chip-clearance-1920-frame04.jpg) | | |
| ![11-host-tutorial-to-kitchen-chip-clearance-1920-frame05.jpg](11-host-tutorial-to-kitchen-chip-clearance-1920-frame05.jpg) | | |
| ![12-host-tutorial-to-kitchen-chip-clearance-1920-frame06.jpg](12-host-tutorial-to-kitchen-chip-clearance-1920-frame06.jpg) | | |
| ![13-host-tutorial-to-kitchen-chip-clearance-1920-frame07.jpg](13-host-tutorial-to-kitchen-chip-clearance-1920-frame07.jpg) | | |
| ![14-host-tutorial-to-kitchen-chip-clearance-1920-frame08.jpg](14-host-tutorial-to-kitchen-chip-clearance-1920-frame08.jpg) | | |
| ![15-host-tutorial-to-kitchen-chip-clearance-1920-frame09.jpg](15-host-tutorial-to-kitchen-chip-clearance-1920-frame09.jpg) | | |
| ![16-host-tutorial-to-kitchen-chip-clearance-1920-frame10.jpg](16-host-tutorial-to-kitchen-chip-clearance-1920-frame10.jpg) | | |
| ![17-strip-tutorial-to-kitchen-chip-clearance-1920.jpg](17-strip-tutorial-to-kitchen-chip-clearance-1920.jpg) | | |
| ![22-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg](22-host-tutorial-to-kitchen-chip-clearance-1280-frame01.jpg) | | |
| ![23-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg](23-host-tutorial-to-kitchen-chip-clearance-1280-frame02.jpg) | | |
| ![24-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg](24-host-tutorial-to-kitchen-chip-clearance-1280-frame03.jpg) | | |
| ![25-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg](25-host-tutorial-to-kitchen-chip-clearance-1280-frame04.jpg) | | |
| ![26-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg](26-host-tutorial-to-kitchen-chip-clearance-1280-frame05.jpg) | | |
| ![27-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg](27-host-tutorial-to-kitchen-chip-clearance-1280-frame06.jpg) | | |
| ![28-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg](28-host-tutorial-to-kitchen-chip-clearance-1280-frame07.jpg) | | |
| ![29-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg](29-host-tutorial-to-kitchen-chip-clearance-1280-frame08.jpg) | | |
| ![30-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg](30-host-tutorial-to-kitchen-chip-clearance-1280-frame09.jpg) | | |
| ![31-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg](31-host-tutorial-to-kitchen-chip-clearance-1280-frame10.jpg) | | |
| ![32-strip-tutorial-to-kitchen-chip-clearance-1280.jpg](32-strip-tutorial-to-kitchen-chip-clearance-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
