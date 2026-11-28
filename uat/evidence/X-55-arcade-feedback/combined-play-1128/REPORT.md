# X-55-arcade-feedback UAT evidence

Status: **passed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Codex reviewed all five screenshots. Level eight displayed the depleted cup rack and private Wash prompt. On Rabakz, one of two answered showed during the question and two of two showed at reveal. Only the submitting phone marked its chosen button.

Command: `node tools/uat/run.mjs -- X-55-arcade-feedback --phones 2 --out combined-play-1128`
Commit: `5a454a514f0b4db9d79e055142b3c443d07dfbdc`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1276.6 | completed |
| TV expands game | 439.5 | completed |
| Focus ○ Start | 162.6 | completed |
| Focus ○ Start | 166.8 | completed |
| Start selected game | 159.4 | completed |
| Ready seat 1 with own Circle | 118.0 | completed |
| Use the last clean cup on Zi char full house | 25043.7 | completed |
| Create room through host page | 902.3 | completed |
| Open TV picker | 156.0 | completed |
| TV game highlight moves | 192.0 | completed |
| TV game highlight moves | 211.8 | completed |
| TV expands game | 255.7 | completed |
| Focus ○ Start | 178.9 | completed |
| Focus ○ Start | 203.9 | completed |
| Focus ○ Start | 219.9 | completed |
| Focus ○ Start | 203.4 | completed |
| Focus ○ Start | 219.8 | completed |
| Start selected game | 294.7 | completed |
| Check a Rabakz submission on the TV and both phones | 4593.4 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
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
| ![01-host-empty-cup-rack-tv.jpg](01-host-empty-cup-rack-tv.jpg) | | |
| ![02-phone1-empty-cup-rack-phone.jpg](02-phone1-empty-cup-rack-phone.jpg) | | |
| ![03-host-answered-count.jpg](03-host-answered-count.jpg) | unsettled (live animation) | |
| ![04-phone1-private-submission.jpg](04-phone1-private-submission.jpg) | unsettled (live animation) | |
| ![05-host-reveal.jpg](05-host-reveal.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
