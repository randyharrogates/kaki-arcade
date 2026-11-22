# C-17-late-join UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-17-late-join --phones 8 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `db5138c98fb6f01b7b40a46cfbcfd9671782e1f1`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1261.0 | completed |
| Two players seated; third phone has not joined | 1082.4 | completed |
| TV game highlight moves | 191.4 | completed |
| TV game highlight moves | 219.6 | completed |
| TV expands game | 168.7 | completed |
| Focus ○ Start | 120.1 | completed |
| Focus ○ Start | 216.3 | completed |
| Focus ○ Start | 178.2 | completed |
| Focus ○ Start | 180.4 | completed |
| Focus ○ Start | 213.4 | completed |
| Start selected game | 160.9 | completed |
| Rabakz running with two players | 3331.2 | completed |
| Third phone seated with zero and safe next-question controls | 5129.8 | completed |
| Menu acknowledgement | 42.7 | completed |
| Focus TV Quit to picker | 149.6 | completed |
| Focus TV Quit to picker | 188.5 | completed |
| Focus TV Quit to picker | 188.4 | completed |
| Quit to picker | 175.2 | completed |
| Rabakz next question enables third phone at zero | 10538.9 | completed |
| TV game highlight moves | 142.8 | completed |
| TV game highlight moves | 215.3 | completed |
| TV expands game | 175.4 | completed |
| Focus ○ Start | 131.0 | completed |
| Focus ○ Start | 170.9 | completed |
| Start selected game | 206.1 | completed |
| Ali Bomb running with two players | 2749.9 | completed |
| Third phone seated with no private cards and next-round message | 679.9 | completed |
| Menu acknowledgement | 23.4 | completed |
| Focus TV Quit to picker | 146.6 | completed |
| Focus TV Quit to picker | 185.3 | completed |
| Focus TV Quit to picker | 173.7 | completed |
| Quit to picker | 160.1 | completed |
| Ali Bomb next round enables the third player at zero | 18728.4 | completed |
| TV game highlight moves | 129.1 | completed |
| TV expands game | 165.5 | completed |
| Focus Teams | 151.4 | completed |
| Focus Teams | 162.6 | completed |
| Focus Teams | 217.6 | completed |
| Focus Teams | 177.5 | completed |
| TV Teams toggles | 144.2 | completed |
| Focus ○ Start | 149.0 | completed |
| Start selected game | 174.3 | completed |
| Start team match | 201.5 | completed |
| Menu acknowledgement | 39.1 | completed |
| Focus TV Quit to picker | 146.1 | completed |
| Focus TV Quit to picker | 167.6 | completed |
| Focus TV Quit to picker | 184.6 | completed |
| Quit to picker | 164.3 | completed |
| Rabakz teams assign Cloud by D-234 and admit at the next question with zero | 13525.4 | completed |
| Create room through host page | 868.5 | completed |
| TV expands game | 248.2 | completed |
| Start selected game | 267.9 | completed |
| Game with midGameJoin false holds the third phone | 3944.6 | completed |
| Menu acknowledgement | 20.1 | completed |
| Focus TV Quit to picker | 265.2 | completed |
| Focus TV Quit to picker | 218.7 | completed |
| Focus TV Quit to picker | 223.3 | completed |
| Quit to picker | 263.5 | completed |
| Returning to picker admits the held phone automatically | 1662.2 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Third phone seated with zero and safe next-question controls: RZ-007 elapsed seconds at answer acceptance: 1.2666666666666666 — retried
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Start team match: Start team match presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV expands game: TV expands game presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
- 1 × host: Failed to load resource: the server responded with a status of 426 (Upgrade Required)
- 1 × host: net::ERR_ABORTED

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-01-two-seated-tv.jpg](01-host-01-two-seated-tv.jpg) | | |
| ![02-phone1-01-two-seated-phone1.jpg](02-phone1-01-two-seated-phone1.jpg) | | |
| ![03-phone2-01-two-seated-phone2.jpg](03-phone2-01-two-seated-phone2.jpg) | | |
| ![04-phone3-01-two-seated-phone3.jpg](04-phone3-01-two-seated-phone3.jpg) | | |
| ![05-host-02-rabakz-two-tv.jpg](05-host-02-rabakz-two-tv.jpg) | unsettled (live animation) | |
| ![06-phone1-02-rabakz-two-phone1.jpg](06-phone1-02-rabakz-two-phone1.jpg) | unsettled (live animation) | |
| ![07-phone2-02-rabakz-two-phone2.jpg](07-phone2-02-rabakz-two-phone2.jpg) | unsettled (live animation) | |
| ![08-phone3-02-rabakz-two-phone3.jpg](08-phone3-02-rabakz-two-phone3.jpg) | | |
| ![09-host-03-rabakz-waiting-tv.jpg](09-host-03-rabakz-waiting-tv.jpg) | unsettled (live animation) | |
| ![10-phone1-03-rabakz-waiting-phone1.jpg](10-phone1-03-rabakz-waiting-phone1.jpg) | unsettled (live animation) | |
| ![11-phone2-03-rabakz-waiting-phone2.jpg](11-phone2-03-rabakz-waiting-phone2.jpg) | unsettled (live animation) | |
| ![12-phone3-03-rabakz-waiting-phone3.jpg](12-phone3-03-rabakz-waiting-phone3.jpg) | unsettled (live animation) | |
| ![13-host-04-rabakz-entered-tv.jpg](13-host-04-rabakz-entered-tv.jpg) | unsettled (live animation) | |
| ![14-phone1-04-rabakz-entered-phone1.jpg](14-phone1-04-rabakz-entered-phone1.jpg) | unsettled (live animation) | |
| ![15-phone2-04-rabakz-entered-phone2.jpg](15-phone2-04-rabakz-entered-phone2.jpg) | unsettled (live animation) | |
| ![16-phone3-04-rabakz-entered-phone3.jpg](16-phone3-04-rabakz-entered-phone3.jpg) | unsettled (live animation) | |
| ![17-host-menu-open-live-1.jpg](17-host-menu-open-live-1.jpg) | | |
| ![18-host-menu-open-live-2.jpg](18-host-menu-open-live-2.jpg) | | |
| ![19-host-05-rabakz-picker-tv.jpg](19-host-05-rabakz-picker-tv.jpg) | | |
| ![20-phone1-05-rabakz-picker-phone1.jpg](20-phone1-05-rabakz-picker-phone1.jpg) | | |
| ![21-phone2-05-rabakz-picker-phone2.jpg](21-phone2-05-rabakz-picker-phone2.jpg) | | |
| ![22-phone3-05-rabakz-picker-phone3.jpg](22-phone3-05-rabakz-picker-phone3.jpg) | | |
| ![23-host-06-poker-two-tv.jpg](23-host-06-poker-two-tv.jpg) | | |
| ![24-phone1-06-poker-two-phone1.jpg](24-phone1-06-poker-two-phone1.jpg) | | |
| ![25-phone2-06-poker-two-phone2.jpg](25-phone2-06-poker-two-phone2.jpg) | | |
| ![26-phone3-06-poker-two-phone3.jpg](26-phone3-06-poker-two-phone3.jpg) | | |
| ![27-host-07-poker-waiting-tv.jpg](27-host-07-poker-waiting-tv.jpg) | | |
| ![28-phone1-07-poker-waiting-phone1.jpg](28-phone1-07-poker-waiting-phone1.jpg) | | |
| ![29-phone2-07-poker-waiting-phone2.jpg](29-phone2-07-poker-waiting-phone2.jpg) | | |
| ![30-phone3-07-poker-waiting-phone3.jpg](30-phone3-07-poker-waiting-phone3.jpg) | | |
| ![31-host-08-poker-round-one-scores-tv.jpg](31-host-08-poker-round-one-scores-tv.jpg) | | |
| ![32-phone1-08-poker-round-one-scores-phone1.jpg](32-phone1-08-poker-round-one-scores-phone1.jpg) | | |
| ![33-phone2-08-poker-round-one-scores-phone2.jpg](33-phone2-08-poker-round-one-scores-phone2.jpg) | | |
| ![34-phone3-08-poker-round-one-scores-phone3.jpg](34-phone3-08-poker-round-one-scores-phone3.jpg) | | |
| ![35-host-08-poker-entered-tv.jpg](35-host-08-poker-entered-tv.jpg) | | |
| ![36-phone1-08-poker-entered-phone1.jpg](36-phone1-08-poker-entered-phone1.jpg) | | |
| ![37-phone2-08-poker-entered-phone2.jpg](37-phone2-08-poker-entered-phone2.jpg) | | |
| ![38-phone3-08-poker-entered-phone3.jpg](38-phone3-08-poker-entered-phone3.jpg) | | |
| ![39-host-menu-open-live-1.jpg](39-host-menu-open-live-1.jpg) | | |
| ![40-host-menu-open-live-2.jpg](40-host-menu-open-live-2.jpg) | | |
| ![41-host-09-poker-picker-tv.jpg](41-host-09-poker-picker-tv.jpg) | | |
| ![42-phone1-09-poker-picker-phone1.jpg](42-phone1-09-poker-picker-phone1.jpg) | | |
| ![43-phone2-09-poker-picker-phone2.jpg](43-phone2-09-poker-picker-phone2.jpg) | | |
| ![44-phone3-09-poker-picker-phone3.jpg](44-phone3-09-poker-picker-phone3.jpg) | | |
| ![45-host-13-team-setup-before-start.jpg](45-host-13-team-setup-before-start.jpg) | | |
| ![46-host-13-team-assigned-waiting-tv.jpg](46-host-13-team-assigned-waiting-tv.jpg) | unsettled (live animation) | |
| ![47-phone1-13-team-assigned-waiting-phone1.jpg](47-phone1-13-team-assigned-waiting-phone1.jpg) | unsettled (live animation) | |
| ![48-phone2-13-team-assigned-waiting-phone2.jpg](48-phone2-13-team-assigned-waiting-phone2.jpg) | unsettled (live animation) | |
| ![49-phone3-13-team-assigned-waiting-phone3.jpg](49-phone3-13-team-assigned-waiting-phone3.jpg) | unsettled (live animation) | |
| ![50-host-14-team-next-question-zero-tv.jpg](50-host-14-team-next-question-zero-tv.jpg) | unsettled (live animation) | |
| ![51-phone1-14-team-next-question-zero-phone1.jpg](51-phone1-14-team-next-question-zero-phone1.jpg) | unsettled (live animation) | |
| ![52-phone2-14-team-next-question-zero-phone2.jpg](52-phone2-14-team-next-question-zero-phone2.jpg) | unsettled (live animation) | |
| ![53-phone3-14-team-next-question-zero-phone3.jpg](53-phone3-14-team-next-question-zero-phone3.jpg) | unsettled (live animation) | |
| ![54-host-menu-open-live-1.jpg](54-host-menu-open-live-1.jpg) | | |
| ![55-host-menu-open-live-2.jpg](55-host-menu-open-live-2.jpg) | | |
| ![56-host-10-denied-two-tv.jpg](56-host-10-denied-two-tv.jpg) | | |
| ![57-phone1-10-denied-two-phone1.jpg](57-phone1-10-denied-two-phone1.jpg) | | |
| ![58-phone2-10-denied-two-phone2.jpg](58-phone2-10-denied-two-phone2.jpg) | | |
| ![59-phone3-10-denied-two-phone3.jpg](59-phone3-10-denied-two-phone3.jpg) | | |
| ![60-host-11-held-tv.jpg](60-host-11-held-tv.jpg) | | |
| ![61-phone1-11-held-phone1.jpg](61-phone1-11-held-phone1.jpg) | | |
| ![62-phone2-11-held-phone2.jpg](62-phone2-11-held-phone2.jpg) | | |
| ![63-phone3-11-held-phone3.jpg](63-phone3-11-held-phone3.jpg) | | |
| ![64-host-menu-open-live-1.jpg](64-host-menu-open-live-1.jpg) | | |
| ![65-host-menu-open-live-2.jpg](65-host-menu-open-live-2.jpg) | | |
| ![66-host-12-held-admitted-tv.jpg](66-host-12-held-admitted-tv.jpg) | | |
| ![67-phone1-12-held-admitted-phone1.jpg](67-phone1-12-held-admitted-phone1.jpg) | | |
| ![68-phone2-12-held-admitted-phone2.jpg](68-phone2-12-held-admitted-phone2.jpg) | | |
| ![69-phone3-12-held-admitted-phone3.jpg](69-phone3-12-held-admitted-phone3.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
