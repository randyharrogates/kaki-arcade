# T-76-recipe-controls UAT evidence

Status: **passed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Codex reviewed all seven captures. The phone prompts advance through brewing, cup filling, each chopped ingredient and mixing. Both TV captures show the corresponding scored service.

Command: `node tools/uat/run.mjs -- T-76-recipe-controls --phones 1 --out stamped-clues-playtest-1128`
Commit: `d7bc7ae0bd53f8fab5d8b3ca0e3a25b79370bc9d`
Viewports: 844×390, 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1364.8 | completed |
| TV expands game | 439.2 | completed |
| Focus ○ Start | 163.7 | completed |
| Focus ○ Start | 179.7 | completed |
| Start selected game | 159.1 | completed |
| Ready seat 1 with own Circle | 119.4 | completed |
| Follow phone instructions for kopi-teh | 21423.0 | completed |
| Create room through host page | 878.4 | completed |
| TV expands game | 536.8 | completed |
| Focus ○ Start | 201.4 | completed |
| Focus ○ Start | 227.8 | completed |
| Start selected game | 225.9 | completed |
| Ready seat 1 with own Circle | 120.7 | completed |
| Follow phone instructions for rojak | 59476.1 | completed |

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
