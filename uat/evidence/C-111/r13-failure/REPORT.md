# R-13-picture-questions UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-13-picture-questions --phones 2 --timeout-min 20 --max-mb 32 --out batch3b-1124`
Commit: `31b95cec17ff6bfced73f312869d842a52083f9d`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1245.9 | completed |
| R-13 real room and two fresh phone seats | 1247.9 | completed |
| Open TV picker | 149.5 | completed |
| TV game highlight moves | 157.8 | completed |
| TV game highlight moves | 147.1 | completed |
| TV expands game | 130.1 | completed |
| Read shipped Rabakz bank for picture seed search | 95.8 | completed |
| Find production seed with three early pictures | 26660.1 | completed |
| Install picture match seed before Start | 2.2 | completed |
| Focus ○ Start | 155.8 | completed |
| Focus ○ Start | 148.5 | completed |
| Focus ○ Start | 144.8 | completed |
| Focus ○ Start | 152.1 | completed |
| Focus ○ Start | 159.3 | completed |
| Start selected game | 186.5 | completed |
| Start real Rabakz match with preloaded pictures | 973.7 | completed |
| question | 0.7 | completed |
| unanswered question expires | 7309.6 | completed |
| next question | 1445.7 | completed |
| R-13 question 1 | 8763.2 | completed |
| question | 0.7 | completed |
| correct answer acknowledgement | 120.7 | completed |
| next question | 1547.7 | completed |
| R-13 question 2 | 1956.5 | completed |
| question | 0.7 | completed |
| unanswered question expires | 7370.5 | completed |
| next question | 1447.1 | completed |
| R-13 question 3 | 8825.4 | completed |
| question | 0.6 | completed |
| correct answer acknowledgement | 112.3 | completed |
| next question | 1462.8 | completed |
| R-13 question 4 | 1838.8 | completed |
| question | 1.0 | completed |
| unanswered question expires | 7633.9 | completed |
| next question | 1469.4 | completed |
| R-13 question 5 | 9113.5 | completed |
| question | 7549.9 | completed |
| correct answer acknowledgement | 107.1 | completed |
| R-13 question 6 | 7938.0 | completed |
| RZ-021 visible credits for all three shown pictures | 90.4 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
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
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-picture-1-pic-0063-tv.jpg](01-host-picture-1-pic-0063-tv.jpg) | | |
| ![02-phone1-picture-1-pic-0063-phone.jpg](02-phone1-picture-1-pic-0063-phone.jpg) | | |
| ![03-host-picture-1-pic-0063-reveal-tv.jpg](03-host-picture-1-pic-0063-reveal-tv.jpg) | | |
| ![04-phone1-picture-1-pic-0063-reveal-phone.jpg](04-phone1-picture-1-pic-0063-reveal-phone.jpg) | | |
| ![05-host-picture-2-pic-0016-tv.jpg](05-host-picture-2-pic-0016-tv.jpg) | | |
| ![06-phone1-picture-2-pic-0016-phone.jpg](06-phone1-picture-2-pic-0016-phone.jpg) | | |
| ![07-host-picture-2-pic-0016-reveal-tv.jpg](07-host-picture-2-pic-0016-reveal-tv.jpg) | | |
| ![08-phone1-picture-2-pic-0016-reveal-phone.jpg](08-phone1-picture-2-pic-0016-reveal-phone.jpg) | | |
| ![09-host-picture-3-pic-0003-tv.jpg](09-host-picture-3-pic-0003-tv.jpg) | | |
| ![10-phone1-picture-3-pic-0003-phone.jpg](10-phone1-picture-3-pic-0003-phone.jpg) | | |
| ![11-host-picture-3-pic-0003-reveal-tv.jpg](11-host-picture-3-pic-0003-reveal-tv.jpg) | | |
| ![12-phone1-picture-3-pic-0003-reveal-phone.jpg](12-phone1-picture-3-pic-0003-reveal-phone.jpg) | | |
| ![13-host-failure.png](13-host-failure.png) | | |
| ![15-phone2-failure.png](15-phone2-failure.png) | | |
| ![16-host-tab4-failure.png](16-host-tab4-failure.png) | | |
| ![14-phone1-failure.png](14-phone1-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
