# R-13-picture-questions UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-13-picture-questions --phones 2 --timeout-min 20 --max-mb 32 --out rerun1-1124`
Commit: `154a106800114ed5031d2b44c32a15073b602290`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1241.9 | completed |
| R-13 real room and two fresh phone seats | 1243.2 | completed |
| Open TV picker | 143.7 | completed |
| TV game highlight moves | 159.8 | completed |
| TV game highlight moves | 146.5 | completed |
| TV expands game | 127.8 | completed |
| Read shipped Rabakz bank for picture seed search | 121.6 | completed |
| Find production seed with three early pictures | 26077.4 | completed |
| Install picture match seed before Start | 1.2 | completed |
| Focus ○ Start | 150.5 | completed |
| Focus ○ Start | 146.0 | completed |
| Focus ○ Start | 162.6 | completed |
| Focus ○ Start | 148.7 | completed |
| Focus ○ Start | 147.9 | completed |
| Start selected game | 183.0 | completed |
| Start real Rabakz match with preloaded pictures | 961.1 | completed |
| question | 0.8 | completed |
| unanswered question expires | 7446.0 | completed |
| next question | 1474.2 | completed |
| R-13 question 1 | 8927.5 | completed |
| question | 1.0 | completed |
| correct answer acknowledgement | 120.0 | completed |
| next question | 1578.4 | completed |
| R-13 question 2 | 2050.1 | completed |
| question | 1.3 | completed |
| unanswered question expires | 7740.4 | completed |
| next question | 1440.1 | completed |
| R-13 question 3 | 9192.5 | completed |
| question | 0.6 | completed |
| correct answer acknowledgement | 115.2 | completed |
| next question | 1520.3 | completed |
| R-13 question 4 | 1895.1 | completed |
| question | 1.1 | completed |
| unanswered question expires | 7541.5 | completed |
| next question | 1475.8 | completed |
| R-13 question 5 | 9028.4 | completed |
| question | 7499.4 | completed |
| correct answer acknowledgement | 112.7 | completed |
| R-13 question 6 | 7900.7 | completed |
| RZ-021 visible credits for all three shown pictures | 435.4 | completed |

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
