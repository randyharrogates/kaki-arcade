# X-11-tv-selection UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs X-11-tv-selection --phones 8 --timeout-min 25 --max-mb 64 --out batch10-8p-1125`
Commit: `6ed5fc614a5e9db8d033c18623b162d2b0c8e331`
Viewports: 1920×1080, 844×390, 390×844, 667×375, 932×430, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 888.8 | completed |
| leader moves highlight | 251.7 | completed |
| Circle selects highlighted game | 282.6 | completed |
| 01 PLAT-020 picker: leader Stick/Circle; follower cannot change it | 8902.2 | completed |
| Create room through host page | 874.5 | completed |
| picker highlight moves | 320.8 | completed |
| picker highlight moves | 238.0 | completed |
| Circle selects game | 350.9 | completed |
| focus Time per question | 191.7 | completed |
| focus Time per question | 218.3 | completed |
| Right changes question time | 208.2 | completed |
| Left restores question time | 414.4 | completed |
| focus Categories | 180.9 | completed |
| open categories overlay | 197.3 | completed |
| focus a category below Mixed | 226.7 | completed |
| Circle toggles category | 169.9 | completed |
| Down moves overlay focus | 193.7 | completed |
| Up restores overlay focus | 194.3 | completed |
| uncheck category and restore Mixed categories | 193.4 | completed |
| Cross closes overlay | 204.0 | completed |
| focus Teams | 226.7 | completed |
| focus Teams | 206.6 | completed |
| focus Teams | 222.5 | completed |
| focus ○ Start | 205.6 | completed |
| Circle starts team setup | 331.0 | completed |
| 02 PLAT-020/025 Rabakz settings rows, one-column multi overlay, refusal and Circle Start | 12254.0 | completed |
| Create room through host page | 889.9 | completed |
| picker highlight moves | 315.6 | completed |
| picker highlight moves | 287.2 | completed |
| Circle selects game | 322.2 | completed |
| focus ○ Start | 190.2 | completed |
| focus ○ Start | 223.3 | completed |
| focus ○ Start | 213.9 | completed |
| focus ○ Start | 202.6 | completed |
| focus ○ Start | 224.3 | completed |
| Circle starts team setup | 333.2 | completed |
| Stick focuses player | 210.6 | completed |
| Circle picks up marker | 190.4 | completed |
| Circle drops marker | 172.2 | completed |
| pick up for Cross test | 192.6 | completed |
| Cross drops before backing out | 187.1 | completed |
| second Cross returns to picker | 227.5 | completed |
| 03 PLAT-025 own marker, simultaneous moves, leader focus/pick/move/drop/Cross | 15010.8 | completed |
| Create room through host page | 969.1 | completed |
| Create room through host page | 1070.3 | completed |
| picker highlight moves | 375.1 | completed |
| picker highlight moves | 489.6 | completed |
| Circle selects game | 431.5 | completed |
| focus ○ Start | 257.2 | completed |
| focus ○ Start | 248.0 | completed |
| focus ○ Start | 213.9 | completed |
| focus ○ Start | 221.2 | completed |
| focus ○ Start | 206.2 | completed |
| Circle starts team setup | 357.1 | completed |
| 04 PLAT-024/CTRL-009 keyboard leader hints; phone hints and elided heading | 15539.9 | completed |
| 04b PLAT-024/025 keyboard Teams hints (explicit local-leader presentation fixture) | 513.7 | completed |
| Create room through host page | 1020.5 | completed |
| picker highlight moves | 363.9 | completed |
| picker highlight moves | 475.5 | completed |
| Circle selects game | 381.5 | completed |
| focus ○ Start | 203.2 | completed |
| focus ○ Start | 216.0 | completed |
| focus ○ Start | 202.9 | completed |
| focus ○ Start | 213.3 | completed |
| focus ○ Start | 211.9 | completed |
| Circle starts team setup | 331.5 | completed |
| start Rabakz question | 905.4 | completed |
| Menu acknowledgement | 216.8 | completed |
| every phone drives pause focus | 354.0 | completed |
| pause focus moves up | 304.9 | completed |
| every phone drives pause focus | 294.4 | completed |
| pause focus moves up | 309.3 | completed |
| every phone drives pause focus | 301.0 | completed |
| pause focus moves up | 376.9 | completed |
| every phone drives pause focus | 308.5 | completed |
| pause focus moves up | 342.2 | completed |
| every phone drives pause focus | 274.9 | completed |
| pause focus moves up | 273.9 | completed |
| every phone drives pause focus | 259.6 | completed |
| pause focus moves up | 278.3 | completed |
| every phone drives pause focus | 263.3 | completed |
| pause focus moves up | 323.9 | completed |
| every phone drives pause focus | 313.2 | completed |
| focus Quit on TV | 262.7 | completed |
| focus Quit on TV | 288.4 | completed |
| leader Circle quits to picker | 399.5 | completed |
| 05 PLAT-023 non-leader pauses question; all eight remotes drive TV; leader-only Quit | 18942.9 | completed |
| Create room through host page | 917.7 | completed |
| picker highlight moves | 273.6 | completed |
| picker highlight moves | 291.4 | completed |
| Circle selects game | 479.6 | completed |
| focus ○ Start | 272.4 | completed |
| focus ○ Start | 316.8 | completed |
| focus ○ Start | 277.7 | completed |
| focus ○ Start | 220.1 | completed |
| focus ○ Start | 259.3 | completed |
| Circle starts team setup | 407.4 | completed |
| start Rabakz question | 749.1 | completed |
| leader Circle continues scoreboard | 406.1 | completed |
| 06 RZ-032 scoreboard leader Choose=Continue; follower Place/Team score/Your points | 119467.4 | completed |
| Circle continues final standings to Results | 540.2 | completed |
| 07 PLAT-022 Results phones: single-bar header, separate stats and portrait rotation prompt | 112171.0 | completed |
| Create room through host page | 867.3 | completed |
| Circle selects game | 580.2 | completed |
| Focus ○ Start | 223.1 | completed |
| Start selected game | 214.0 | completed |
| 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 1 phones | 11639.1 | completed |
| Create room through host page | 865.3 | completed |
| Circle selects game | 585.8 | completed |
| Focus ○ Start | 244.0 | completed |
| Start selected game | 227.2 | completed |
| 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 4 phones | 17198.2 | completed |
| Create room through host page | 915.1 | completed |
| Circle selects game | 480.1 | completed |
| Focus ○ Start | 251.6 | completed |
| Start selected game | 364.9 | completed |
| 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 8 phones | 42416.1 | failed |
| 08b TR-064 watcher rail display (real renderer, explicit presentation fixture) | 433.4 | completed |
| 09 PLAT-025 C-38 room team mutation mid-match — covered by unit tests, not a browser step | 1.9 | completed |
| Create room through host page | 1064.8 | completed |
| remote selects next TV setting after rotation | 326.0 | completed |
| phone changes TV setting | 266.4 | completed |
| remote selects next TV setting after rotation | 260.8 | completed |
| phone changes TV setting | 190.8 | completed |
| remote selects next TV setting after rotation | 278.3 | completed |
| phone changes TV setting | 246.2 | completed |
| Settings Cross returns to lobby | 373.2 | completed |
| 10 C-13b DATA-002/PLAT-006 TV Settings remote portrait-landscape-portrait | 6295.3 | completed |
| Fatal / aborted: AggregateError: X-11-tv-selection: App faults found; independent post-conditions completed<br>    at tvSelection (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/X-11-tv-selection.mjs:813:31)<br>    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- leader moves highlight: leader moves highlight presses: 1
- Circle selects highlighted game: Circle selects highlighted game presses: 1
- 01 PLAT-020 picker: leader Stick/Circle; follower cannot change it: newRoom load event ms (bound 15000): 728.2188749999998 — retried
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus Time per question: focus Time per question presses: 1
- focus Time per question: focus Time per question presses: 1
- Right changes question time: Right changes question time presses: 1
- Left restores question time: Left restores question time presses: 1
- focus Categories: focus Categories presses: 1
- open categories overlay: open categories overlay presses: 1
- focus a category below Mixed: focus a category below Mixed presses: 1
- Circle toggles category: Circle toggles category presses: 1
- Down moves overlay focus: Down moves overlay focus presses: 1
- Up restores overlay focus: Up restores overlay focus presses: 1
- uncheck category and restore Mixed categories: uncheck category and restore Mixed categories presses: 1
- Cross closes overlay: Cross closes overlay presses: 1
- focus Teams: focus Teams presses: 1
- focus Teams: focus Teams presses: 1
- focus Teams: focus Teams presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
- 02 PLAT-020/025 Rabakz settings rows, one-column multi overlay, refusal and Circle Start: newRoom load event ms (bound 15000): 59.56891700000051 — retried
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
- Stick focuses player: Stick focuses player presses: 1
- Circle picks up marker: Circle picks up marker presses: 1
- Circle drops marker: Circle drops marker presses: 1
- pick up for Cross test: pick up for Cross test presses: 1
- Cross drops before backing out: Cross drops before backing out presses: 1
- second Cross returns to picker: second Cross returns to picker presses: 1
- 03 PLAT-025 own marker, simultaneous moves, leader focus/pick/move/drop/Cross: newRoom load event ms (bound 15000): 105.20691699999952 — retried
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
- 04 PLAT-024/CTRL-009 keyboard leader hints; phone hints and elided heading: newRoom load event ms (bound 15000): 142.56258300000627 — retried
- 04 PLAT-024/CTRL-009 keyboard leader hints; phone hints and elided heading: newRoom load event ms (bound 15000) #2: 120.7563749999972 — retried
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
- start Rabakz question: start Rabakz question presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- pause focus moves up: pause focus moves up presses: 1
- every phone drives pause focus: every phone drives pause focus presses: 1
- focus Quit on TV: focus Quit on TV presses: 1
- focus Quit on TV: focus Quit on TV presses: 1
- leader Circle quits to picker: leader Circle quits to picker presses: 1
- 05 PLAT-023 non-leader pauses question; all eight remotes drive TV; leader-only Quit: newRoom load event ms (bound 15000): 121.49958300000435 — retried
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
- start Rabakz question: start Rabakz question presses: 1
- leader Circle continues scoreboard: leader Circle continues scoreboard presses: 1
- 06 RZ-032 scoreboard leader Choose=Continue; follower Place/Team score/Your points: newRoom load event ms (bound 15000): 102.14075000000594 — retried
- Circle continues final standings to Results: Circle continues final standings to Results presses: 1
- Circle selects game: Circle selects game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 1 phones: newRoom load event ms (bound 15000): 65.61108300002525 — retried
- 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 1 phones: Solo Cross release unavailable: Circle immediately starts: 1
- Circle selects game: Circle selects game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 4 phones: newRoom load event ms (bound 15000): 133.58037500001956 — retried
- Circle selects game: Circle selects game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 8 phones: newRoom load event ms (bound 15000): 126.32041599997319 — retried
- remote selects next TV setting after rotation: remote selects next TV setting after rotation presses: 1
- phone changes TV setting: phone changes TV setting presses: 1
- remote selects next TV setting after rotation: remote selects next TV setting after rotation presses: 1
- phone changes TV setting: phone changes TV setting presses: 1
- remote selects next TV setting after rotation: remote selects next TV setting after rotation presses: 1
- phone changes TV setting: phone changes TV setting presses: 1
- Settings Cross returns to lobby: Settings Cross returns to lobby presses: 1
- 10 C-13b DATA-002/PLAT-006 TV Settings remote portrait-landscape-portrait: newRoom load event ms (bound 15000): 101.90554099995643 — retried

Soft check failures:
None

Independent step failures:
- Fatal / aborted: AggregateError: X-11-tv-selection: App faults found; independent post-conditions completed
    at tvSelection (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/X-11-tv-selection.mjs:813:31)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-01-picker-leader-moved-highlight-tv-1920.jpg](01-host-01-picker-leader-moved-highlight-tv-1920.jpg) | | |
| ![02-phone1-01-picker-leader-844x390.jpg](02-phone1-01-picker-leader-844x390.jpg) | | |
| ![03-phone1-01-picker-leader-390x844.jpg](03-phone1-01-picker-leader-390x844.jpg) | | |
| ![04-phone2-01-picker-non-leader-inert-844x390.jpg](04-phone2-01-picker-non-leader-inert-844x390.jpg) | | |
| ![05-host-01-picker-circle-selected-tv-1920.jpg](05-host-01-picker-circle-selected-tv-1920.jpg) | | |
| ![06-host-02-settings-time-row-focus-ring-tv-1920.jpg](06-host-02-settings-time-row-focus-ring-tv-1920.jpg) | | |
| ![07-phone1-02-start-leader-remote-390x844.jpg](07-phone1-02-start-leader-remote-390x844.jpg) | | |
| ![08-host-02-settings-categories-one-column-circle-toggle-tv-1920.jpg](08-host-02-settings-categories-one-column-circle-toggle-tv-1920.jpg) | | |
| ![09-host-02-settings-refused-teams-off-required-reason-tv-1920.jpg](09-host-02-settings-refused-teams-off-required-reason-tv-1920.jpg) | | |
| ![10-host-02-circle-start-opens-four-team-setup-tv-1920.jpg](10-host-02-circle-start-opens-four-team-setup-tv-1920.jpg) | | |
| ![11-host-03-team-focused-marker-ring-outside-seat-border-tv-1920.jpg](11-host-03-team-focused-marker-ring-outside-seat-border-tv-1920.jpg) | | |
| ![12-host-03-team-held-dashed-border-inside-ring-tv-1920.jpg](12-host-03-team-held-dashed-border-inside-ring-tv-1920.jpg) | | |
| ![13-host-03-team-held-reduced-motion-tv-1920.jpg](13-host-03-team-held-reduced-motion-tv-1920.jpg) | | |
| ![23-phone1-03-team-leader-844x390.jpg](23-phone1-03-team-leader-844x390.jpg) | | |
| ![24-phone1-03-team-leader-390x844.jpg](24-phone1-03-team-leader-390x844.jpg) | | |
| ![25-phone2-03-team-non-leader-844x390.jpg](25-phone2-03-team-non-leader-844x390.jpg) | | |
| ![26-phone2-03-team-non-leader-390x844.jpg](26-phone2-03-team-non-leader-390x844.jpg) | | |
| ![27-host-04-keyboard-leader-picker-enter-esc-hints-tv-1920.jpg](27-host-04-keyboard-leader-picker-enter-esc-hints-tv-1920.jpg) | | |
| ![28-host-04-keyboard-leader-start-enter-hints-tv-1920.jpg](28-host-04-keyboard-leader-start-enter-hints-tv-1920.jpg) | | |
| ![29-host-04-phone-leader-long-name-elided-starts-with-circle-tv-1920.jpg](29-host-04-phone-leader-long-name-elided-starts-with-circle-tv-1920.jpg) | | |
| ![30-host-04-phone-only-teams-circle-cross-hints-tv-1920.jpg](30-host-04-phone-only-teams-circle-cross-hints-tv-1920.jpg) | | |
| ![31-host-04b-keyboard-leader-team-hints-presentation-fixture-tv-1920.jpg](31-host-04b-keyboard-leader-team-hints-presentation-fixture-tv-1920.jpg) | | |
| ![32-host-05-paused-question-all-phones-drive-tv-1920.jpg](32-host-05-paused-question-all-phones-drive-tv-1920.jpg) | | |
| ![33-phone1-05-paused-leader-844x390.jpg](33-phone1-05-paused-leader-844x390.jpg) | | |
| ![34-phone1-05-paused-leader-667x375.jpg](34-phone1-05-paused-leader-667x375.jpg) | | |
| ![35-phone1-05-paused-leader-390x844.jpg](35-phone1-05-paused-leader-390x844.jpg) | | |
| ![36-phone2-05-paused-non-leader-844x390.jpg](36-phone2-05-paused-non-leader-844x390.jpg) | | |
| ![37-phone2-05-paused-non-leader-667x375.jpg](37-phone2-05-paused-non-leader-667x375.jpg) | | |
| ![38-phone2-05-paused-non-leader-390x844.jpg](38-phone2-05-paused-non-leader-390x844.jpg) | | |
| ![39-host-05-non-leader-circle-cannot-quit-tv-1920.jpg](39-host-05-non-leader-circle-cannot-quit-tv-1920.jpg) | | |
| ![40-host-06-rabakz-scoreboard-tv-1920.jpg](40-host-06-rabakz-scoreboard-tv-1920.jpg) | | |
| ![41-phone1-06-scoreboard-leader-choose-continues-menu-beside-leave-844x390.jpg](41-phone1-06-scoreboard-leader-choose-continues-menu-beside-leave-844x390.jpg) | | |
| ![42-phone1-06-scoreboard-leader-choose-continues-menu-beside-leave-390x844.jpg](42-phone1-06-scoreboard-leader-choose-continues-menu-beside-leave-390x844.jpg) | | |
| ![43-phone2-06-scoreboard-non-leader-watch-tv-menu-chip-844x390.jpg](43-phone2-06-scoreboard-non-leader-watch-tv-menu-chip-844x390.jpg) | | |
| ![44-phone2-06-scoreboard-non-leader-watch-tv-menu-chip-390x844.jpg](44-phone2-06-scoreboard-non-leader-watch-tv-menu-chip-390x844.jpg) | | |
| ![45-host-06-circle-continued-next-question-tv-1920.jpg](45-host-06-circle-continued-next-question-tv-1920.jpg) | unsettled (live animation) | |
| ![46-phone1-07-results-leader-667x375-single-bar-and-stats.jpg](46-phone1-07-results-leader-667x375-single-bar-and-stats.jpg) | | |
| ![47-phone1-07-results-leader-844x390-single-bar-and-stats.jpg](47-phone1-07-results-leader-844x390-single-bar-and-stats.jpg) | | |
| ![48-phone1-07-results-leader-932x430-single-bar-and-stats.jpg](48-phone1-07-results-leader-932x430-single-bar-and-stats.jpg) | | |
| ![49-phone1-07-results-leader-390x844-rotate-only.jpg](49-phone1-07-results-leader-390x844-rotate-only.jpg) | | |
| ![50-phone2-07-results-non-leader-667x375-single-bar-and-stats.jpg](50-phone2-07-results-non-leader-667x375-single-bar-and-stats.jpg) | | |
| ![51-phone2-07-results-non-leader-844x390-single-bar-and-stats.jpg](51-phone2-07-results-non-leader-844x390-single-bar-and-stats.jpg) | | |
| ![52-phone2-07-results-non-leader-932x430-single-bar-and-stats.jpg](52-phone2-07-results-non-leader-932x430-single-bar-and-stats.jpg) | | |
| ![53-phone2-07-results-non-leader-390x844-rotate-only.jpg](53-phone2-07-results-non-leader-390x844-rotate-only.jpg) | | |
| ![54-host-08-cook-picker-1-phones-room-code-top-right-fits-tv-1920.jpg](54-host-08-cook-picker-1-phones-room-code-top-right-fits-tv-1920.jpg) | | |
| ![55-host-08-cook-picker-1-phones-room-code-top-right-fits-tv-1280.jpg](55-host-08-cook-picker-1-phones-room-code-top-right-fits-tv-1280.jpg) | | |
| ![56-phone1-08-cook-picker-1-phones-status-remote-667x375.jpg](56-phone1-08-cook-picker-1-phones-status-remote-667x375.jpg) | | |
| ![57-phone1-08-cook-picker-1-phones-status-remote-844x390.jpg](57-phone1-08-cook-picker-1-phones-status-remote-844x390.jpg) | | |
| ![58-phone1-08-cook-picker-1-phones-status-remote-390x844.jpg](58-phone1-08-cook-picker-1-phones-status-remote-390x844.jpg) | | |
| ![59-host-08-cook-picker-1-phones-team-size-rail-focus-tv-1920.jpg](59-host-08-cook-picker-1-phones-team-size-rail-focus-tv-1920.jpg) | | |
| ![60-host-08-cook-picker-1-phones-circle-all-ready-started-tv-1920.jpg](60-host-08-cook-picker-1-phones-circle-all-ready-started-tv-1920.jpg) | | |
| ![61-phone1-08-cook-gameplay-1-phones-portrait-rotation-prompt.jpg](61-phone1-08-cook-gameplay-1-phones-portrait-rotation-prompt.jpg) | | |
| ![62-host-08-cook-picker-4-phones-room-code-top-right-fits-tv-1920.jpg](62-host-08-cook-picker-4-phones-room-code-top-right-fits-tv-1920.jpg) | | |
| ![63-host-08-cook-picker-4-phones-room-code-top-right-fits-tv-1280.jpg](63-host-08-cook-picker-4-phones-room-code-top-right-fits-tv-1280.jpg) | | |
| ![64-phone1-08-cook-picker-4-phones-status-remote-667x375.jpg](64-phone1-08-cook-picker-4-phones-status-remote-667x375.jpg) | | |
| ![65-phone1-08-cook-picker-4-phones-status-remote-844x390.jpg](65-phone1-08-cook-picker-4-phones-status-remote-844x390.jpg) | | |
| ![66-phone1-08-cook-picker-4-phones-status-remote-390x844.jpg](66-phone1-08-cook-picker-4-phones-status-remote-390x844.jpg) | | |
| ![67-host-08-cook-picker-4-phones-team-size-rail-focus-tv-1920.jpg](67-host-08-cook-picker-4-phones-team-size-rail-focus-tv-1920.jpg) | | |
| ![68-host-08-cook-picker-4-phones-cross-released-tv-1920.jpg](68-host-08-cook-picker-4-phones-cross-released-tv-1920.jpg) | | |
| ![69-host-08-cook-picker-4-phones-circle-all-ready-started-tv-1920.jpg](69-host-08-cook-picker-4-phones-circle-all-ready-started-tv-1920.jpg) | | |
| ![70-phone1-08-cook-gameplay-4-phones-portrait-rotation-prompt.jpg](70-phone1-08-cook-gameplay-4-phones-portrait-rotation-prompt.jpg) | | |
| ![71-host-08-cook-picker-8-phones-room-code-top-right-fits-tv-1920.jpg](71-host-08-cook-picker-8-phones-room-code-top-right-fits-tv-1920.jpg) | | |
| ![72-host-08-cook-picker-8-phones-room-code-top-right-fits-tv-1280.jpg](72-host-08-cook-picker-8-phones-room-code-top-right-fits-tv-1280.jpg) | | |
| ![73-phone1-08-cook-picker-8-phones-status-remote-667x375.jpg](73-phone1-08-cook-picker-8-phones-status-remote-667x375.jpg) | | |
| ![74-phone1-08-cook-picker-8-phones-status-remote-844x390.jpg](74-phone1-08-cook-picker-8-phones-status-remote-844x390.jpg) | | |
| ![75-phone1-08-cook-picker-8-phones-status-remote-390x844.jpg](75-phone1-08-cook-picker-8-phones-status-remote-390x844.jpg) | | |
| ![79-phone3-failure.png](79-phone3-failure.png) | | |
| ![83-phone7-failure.png](83-phone7-failure.png) | | |
| ![84-phone8-failure.png](84-phone8-failure.png) | | |
| ![77-phone1-failure.png](77-phone1-failure.png) | | |
| ![82-phone6-failure.png](82-phone6-failure.png) | | |
| ![78-phone2-failure.png](78-phone2-failure.png) | | |
| ![81-phone5-failure.png](81-phone5-failure.png) | | |
| ![80-phone4-failure.png](80-phone4-failure.png) | | |
| ![76-host-failure.png](76-host-failure.png) | | |
| ![85-host-tab10-08b-cook-picker-watcher-watching-rail-presentation-fixture-tv-1920.jpg](85-host-tab10-08b-cook-picker-watcher-watching-rail-presentation-fixture-tv-1920.jpg) | | |
| ![86-host-tab10-10-settings-tv-after-rotation-1-390x844.jpg](86-host-tab10-10-settings-tv-after-rotation-1-390x844.jpg) | | |
| ![87-phone1-10-settings-phone-rotation-1-390x844.jpg](87-phone1-10-settings-phone-rotation-1-390x844.jpg) | | |
| ![88-host-tab10-10-settings-tv-after-rotation-2-844x390.jpg](88-host-tab10-10-settings-tv-after-rotation-2-844x390.jpg) | | |
| ![89-phone1-10-settings-phone-rotation-2-844x390.jpg](89-phone1-10-settings-phone-rotation-2-844x390.jpg) | | |
| ![90-host-tab10-10-settings-tv-after-rotation-3-390x844.jpg](90-host-tab10-10-settings-tv-after-rotation-3-390x844.jpg) | | |
| ![91-phone1-10-settings-phone-rotation-3-390x844.jpg](91-phone1-10-settings-phone-rotation-3-390x844.jpg) | | |
| ![92-host-tab10-failure.png](92-host-tab10-failure.png) | | |
| ![93-phone1-failure.png](93-phone1-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![22-strip-03-held-marker-stick-move-interrupted-by-other-phone-tv-1920.jpg](22-strip-03-held-marker-stick-move-interrupted-by-other-phone-tv-1920.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
