# X-11-tv-selection UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs X-11-tv-selection --phones 8 --timeout-min 25 --max-mb 64 --out rerun16-1123`
Commit: `09a621d3f3d38cfca4d267c8198f0fd7ab26552b`
Viewports: 1920×1080, 844×390, 390×844, 667×375, 932×430, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 855.4 | completed |
| leader moves highlight | 142.7 | completed |
| Circle selects highlighted game | 279.1 | completed |
| 01 PLAT-020 picker: leader D-pad/Circle; follower cannot change it | 7177.7 | completed |
| Create room through host page | 838.5 | completed |
| picker highlight moves | 240.4 | completed |
| picker highlight moves | 172.9 | completed |
| Circle selects game | 293.0 | completed |
| focus Time per question | 171.8 | completed |
| focus Time per question | 171.4 | completed |
| Right changes question time | 184.3 | completed |
| Left restores question time | 411.3 | completed |
| focus Categories | 167.4 | completed |
| open categories overlay | 161.4 | completed |
| focus a category below Mixed | 157.7 | completed |
| Circle toggles category | 166.6 | completed |
| Down moves overlay focus | 135.9 | completed |
| Up restores overlay focus | 170.6 | completed |
| uncheck category and restore Mixed categories | 176.6 | completed |
| Cross closes overlay | 154.3 | completed |
| focus Teams | 171.4 | completed |
| focus Teams | 178.9 | completed |
| focus Teams | 175.4 | completed |
| focus ○ Start | 178.3 | completed |
| Circle starts team setup | 289.7 | completed |
| 02 PLAT-020/025 Rabakz settings rows, one-column multi overlay, refusal and Circle Start | 9286.2 | completed |
| Create room through host page | 831.9 | completed |
| picker highlight moves | 271.3 | completed |
| picker highlight moves | 170.0 | completed |
| Circle selects game | 305.0 | completed |
| focus ○ Start | 139.4 | completed |
| focus ○ Start | 209.9 | completed |
| focus ○ Start | 171.2 | completed |
| focus ○ Start | 180.1 | completed |
| focus ○ Start | 190.7 | completed |
| Circle starts team setup | 296.4 | completed |
| D-pad focuses player | 167.6 | completed |
| Circle picks up marker | 150.1 | completed |
| Circle drops marker | 146.7 | completed |
| pick up for Cross test | 204.9 | completed |
| Cross drops before backing out | 180.7 | completed |
| second Cross returns to picker | 204.2 | completed |
| 03 PLAT-025 own marker, simultaneous moves, leader focus/pick/move/drop/Cross | 11408.3 | completed |
| Create room through host page | 828.7 | completed |
| Create room through host page | 837.2 | completed |
| picker highlight moves | 225.7 | completed |
| picker highlight moves | 176.2 | completed |
| Circle selects game | 295.1 | completed |
| focus ○ Start | 151.1 | completed |
| focus ○ Start | 200.8 | completed |
| focus ○ Start | 174.0 | completed |
| focus ○ Start | 185.7 | completed |
| focus ○ Start | 172.1 | completed |
| Circle starts team setup | 287.9 | completed |
| 04 PLAT-024/CTRL-009 keyboard leader hints; phone hints and elided heading | 8512.8 | completed |
| 04b PLAT-024/025 keyboard Teams hints (explicit local-leader presentation fixture) | 182.5 | completed |
| Create room through host page | 833.9 | completed |
| picker highlight moves | 301.8 | completed |
| picker highlight moves | 161.7 | completed |
| Circle selects game | 311.0 | completed |
| focus ○ Start | 144.7 | completed |
| focus ○ Start | 212.1 | completed |
| focus ○ Start | 166.7 | completed |
| focus ○ Start | 184.8 | completed |
| focus ○ Start | 179.0 | completed |
| Circle starts team setup | 303.3 | completed |
| start Rabakz question | 544.2 | completed |
| Menu acknowledgement | 60.9 | completed |
| every phone drives pause focus | 315.1 | completed |
| pause focus moves up | 263.1 | completed |
| every phone drives pause focus | 244.7 | completed |
| pause focus moves up | 244.2 | completed |
| every phone drives pause focus | 241.4 | completed |
| pause focus moves up | 242.5 | completed |
| every phone drives pause focus | 251.2 | completed |
| pause focus moves up | 251.9 | completed |
| every phone drives pause focus | 246.5 | completed |
| pause focus moves up | 244.0 | completed |
| every phone drives pause focus | 255.8 | completed |
| pause focus moves up | 248.8 | completed |
| every phone drives pause focus | 239.5 | completed |
| pause focus moves up | 238.0 | completed |
| every phone drives pause focus | 237.7 | completed |
| focus Quit on TV | 267.6 | completed |
| focus Quit on TV | 246.5 | completed |
| leader Circle quits to picker | 291.9 | completed |
| 05 PLAT-023 non-leader pauses question; all eight remotes drive TV; leader-only Quit | 13635.9 | completed |
| Create room through host page | 834.4 | completed |
| picker highlight moves | 269.2 | completed |
| picker highlight moves | 162.5 | completed |
| Circle selects game | 317.6 | completed |
| focus ○ Start | 142.8 | completed |
| focus ○ Start | 209.1 | completed |
| focus ○ Start | 167.6 | completed |
| focus ○ Start | 200.3 | completed |
| focus ○ Start | 185.2 | completed |
| Circle starts team setup | 283.3 | completed |
| start Rabakz question | 542.6 | completed |
| leader Circle continues scoreboard | 362.6 | completed |
| 06 RZ-032 scoreboard leader Choose=Continue; follower Place/Team score/Your points | 115842.7 | completed |
| Circle continues final standings to Results | 515.1 | completed |
| 07 PLAT-022 Results phones: single-bar header, separate stats and portrait rotation prompt | 115114.6 | completed |
| Create room through host page | 850.7 | completed |
| Circle selects game | 333.9 | completed |
| Focus ○ Start | 215.9 | completed |
| Start selected game | 182.6 | completed |
| 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 1 phones | 8984.2 | completed |
| Create room through host page | 842.3 | completed |
| Circle selects game | 340.8 | completed |
| Focus ○ Start | 221.9 | completed |
| Start selected game | 226.2 | completed |
| 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 4 phones | 12779.0 | completed |
| Create room through host page | 834.2 | completed |
| Circle selects game | 370.5 | completed |
| Focus ○ Start | 234.6 | completed |
| Start selected game | 316.5 | completed |
| 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 8 phones | 17556.7 | completed |
| 08b TR-064 watcher rail display (real renderer, explicit presentation fixture) | 217.9 | completed |
| 09 PLAT-025 C-38 room team mutation mid-match — covered by unit tests, not a browser step | 0.5 | completed |
| Create room through host page | 838.3 | completed |
| remote selects next TV setting after rotation | 157.3 | completed |
| phone changes TV setting | 144.0 | completed |
| remote selects next TV setting after rotation | 130.9 | completed |
| phone changes TV setting | 150.5 | completed |
| remote selects next TV setting after rotation | 145.4 | completed |
| phone changes TV setting | 154.0 | completed |
| Settings Cross returns to lobby | 283.7 | completed |
| 10 C-13b DATA-002/PLAT-006 TV Settings remote portrait-landscape-portrait | 4054.6 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- leader moves highlight: leader moves highlight presses: 1
- Circle selects highlighted game: Circle selects highlighted game presses: 1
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
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
- D-pad focuses player: D-pad focuses player presses: 1
- Circle picks up marker: Circle picks up marker presses: 1
- Circle drops marker: Circle drops marker presses: 1
- pick up for Cross test: pick up for Cross test presses: 1
- Cross drops before backing out: Cross drops before backing out presses: 1
- second Cross returns to picker: second Cross returns to picker presses: 1
- picker highlight moves: picker highlight moves presses: 1
- picker highlight moves: picker highlight moves presses: 1
- Circle selects game: Circle selects game presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- focus ○ Start: focus ○ Start presses: 1
- Circle starts team setup: Circle starts team setup presses: 1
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
- Circle continues final standings to Results: Circle continues final standings to Results presses: 1
- Circle selects game: Circle selects game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- 08 TR-064/061/053 PLAT-034 Wok Kaki cook picker with 1 phones: Solo Cross release unavailable: Circle immediately starts: 1
- Circle selects game: Circle selects game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Circle selects game: Circle selects game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- remote selects next TV setting after rotation: remote selects next TV setting after rotation presses: 1
- phone changes TV setting: phone changes TV setting presses: 1
- remote selects next TV setting after rotation: remote selects next TV setting after rotation presses: 1
- phone changes TV setting: phone changes TV setting presses: 1
- remote selects next TV setting after rotation: remote selects next TV setting after rotation presses: 1
- phone changes TV setting: phone changes TV setting presses: 1
- Settings Cross returns to lobby: Settings Cross returns to lobby presses: 1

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
| ![76-host-08-cook-picker-8-phones-team-size-rail-focus-tv-1920.jpg](76-host-08-cook-picker-8-phones-team-size-rail-focus-tv-1920.jpg) | | |
| ![77-host-08-cook-picker-8-phones-cross-released-tv-1920.jpg](77-host-08-cook-picker-8-phones-cross-released-tv-1920.jpg) | | |
| ![78-host-08-cook-picker-8-phones-circle-all-ready-started-tv-1920.jpg](78-host-08-cook-picker-8-phones-circle-all-ready-started-tv-1920.jpg) | | |
| ![79-phone1-08-cook-gameplay-8-phones-portrait-rotation-prompt.jpg](79-phone1-08-cook-gameplay-8-phones-portrait-rotation-prompt.jpg) | | |
| ![80-host-08b-cook-picker-watcher-watching-rail-presentation-fixture-tv-1920.jpg](80-host-08b-cook-picker-watcher-watching-rail-presentation-fixture-tv-1920.jpg) | | |
| ![81-host-10-settings-tv-after-rotation-1-390x844.jpg](81-host-10-settings-tv-after-rotation-1-390x844.jpg) | | |
| ![82-phone1-10-settings-phone-rotation-1-390x844.jpg](82-phone1-10-settings-phone-rotation-1-390x844.jpg) | | |
| ![83-host-10-settings-tv-after-rotation-2-844x390.jpg](83-host-10-settings-tv-after-rotation-2-844x390.jpg) | | |
| ![84-phone1-10-settings-phone-rotation-2-844x390.jpg](84-phone1-10-settings-phone-rotation-2-844x390.jpg) | | |
| ![85-host-10-settings-tv-after-rotation-3-390x844.jpg](85-host-10-settings-tv-after-rotation-3-390x844.jpg) | | |
| ![86-phone1-10-settings-phone-rotation-3-390x844.jpg](86-phone1-10-settings-phone-rotation-3-390x844.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![22-strip-03-held-marker-stick-move-interrupted-by-other-phone-tv-1920.jpg](22-strip-03-held-marker-stick-move-interrupted-by-other-phone-tv-1920.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
