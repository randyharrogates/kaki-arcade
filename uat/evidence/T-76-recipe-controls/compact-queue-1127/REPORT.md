# T-76-recipe-controls UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-76-recipe-controls --phones 1 --timeout-min 20 --max-mb 128 --out compact-queue-1127`
Commit: `40bf302960a344b5140f136c22b26e24d670daed`
Viewports: 844×390, 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1522.1 | completed |
| TV expands game | 436.6 | completed |
| Focus ○ Start | 159.1 | completed |
| Focus ○ Start | 265.6 | completed |
| Start selected game | 181.2 | completed |
| Ready seat 1 with own Circle | 117.3 | completed |
| Follow phone instructions for kopi-teh | 21617.5 | completed |
| Create room through host page | 844.6 | completed |
| TV expands game | 514.4 | completed |
| Focus ○ Start | 207.6 | completed |
| Focus ○ Start | 194.2 | completed |
| Start selected game | 202.0 | completed |
| Ready seat 1 with own Circle | 115.4 | completed |
| Follow phone instructions for rojak | 59312.2 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1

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
| ![01-phone1-phone-brew.jpg](01-phone1-phone-brew.jpg) | | |
| ![02-phone1-phone-fill-cup.jpg](02-phone1-phone-fill-cup.jpg) | | |
| ![03-host-host-served-kopi-teh.jpg](03-host-host-served-kopi-teh.jpg) | | |
| ![04-phone1-phone-after-pineapple.jpg](04-phone1-phone-after-pineapple.jpg) | | |
| ![05-phone1-phone-after-turnip.jpg](05-phone1-phone-after-turnip.jpg) | | |
| ![06-phone1-phone-after-cucumber.jpg](06-phone1-phone-after-cucumber.jpg) | | |
| ![07-host-host-served-rojak.jpg](07-host-host-served-rojak.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
