# R-13-picture-questions UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-13-picture-questions --phones 2 --timeout-min 20 --max-mb 32 --out c111b-1124`
Commit: `31b95cec17ff6bfced73f312869d842a52083f9d`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1348.3 | completed |
| R-13 real room and two fresh phone seats | 1350.9 | completed |
| Open TV picker | 148.6 | completed |
| TV game highlight moves | 158.5 | completed |
| TV game highlight moves | 150.1 | completed |
| TV expands game | 120.5 | completed |
| Read shipped Rabakz bank for picture seed search | 99.0 | completed |
| Find production seed with three early pictures | 28506.5 | completed |
| Install picture match seed before Start | 2.2 | completed |
| Focus ○ Start | 152.4 | completed |
| Focus ○ Start | 147.9 | completed |
| Focus ○ Start | 148.0 | completed |
| Focus ○ Start | 147.9 | completed |
| Focus ○ Start | 146.3 | completed |
| Start selected game | 188.4 | completed |
| Start real Rabakz match with preloaded pictures | 958.6 | completed |
| question | 0.9 | completed |
| unanswered question expires | 7259.7 | completed |
| next question | 1488.1 | completed |
| R-13 question 1 | 8755.7 | completed |
| question | 0.8 | completed |
| correct answer acknowledgement | 117.4 | completed |
| next question | 1489.4 | completed |
| R-13 question 2 | 1907.0 | completed |
| question | 0.7 | completed |
| unanswered question expires | 7697.7 | completed |
| next question | 1571.1 | completed |
| R-13 question 3 | 9276.4 | completed |
| question | 0.9 | completed |
| correct answer acknowledgement | 114.2 | completed |
| next question | 1459.7 | completed |
| R-13 question 4 | 1840.9 | completed |
| question | 0.7 | completed |
| unanswered question expires | 7690.9 | completed |
| next question | 1565.4 | completed |
| R-13 question 5 | 9265.3 | completed |
| question | 7664.1 | completed |
| correct answer acknowledgement | 102.8 | completed |
| R-13 question 6 | 8054.9 | completed |
| RZ-021 visible credits for all three shown pictures | 319.4 | completed |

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
| ![13-host-tab4-picture-1-credits.jpg](13-host-tab4-picture-1-credits.jpg) | | |
| ![14-host-tab4-picture-2-credits.jpg](14-host-tab4-picture-2-credits.jpg) | | |
| ![15-host-tab4-picture-3-credits.jpg](15-host-tab4-picture-3-credits.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
