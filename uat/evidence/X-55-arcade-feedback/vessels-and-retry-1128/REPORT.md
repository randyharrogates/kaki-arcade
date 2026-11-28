# X-55-arcade-feedback UAT evidence

Status: **visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Paired play passed. The retry screenshot caught the previous title during transition. The settled-retry run captures the new title.

Command: `node tools/uat/run.mjs -- X-55-arcade-feedback --phones 2 --out vessels-and-retry-1128`
Commit: `7d32122ca2df31e8dd8901c0e6d7a36c4878ecee`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1294.0 | completed |
| TV expands game | 432.1 | completed |
| Focus ○ Start | 161.4 | completed |
| Focus ○ Start | 165.3 | completed |
| Start selected game | 156.9 | completed |
| Ready seat 1 with own Circle | 121.0 | completed |
| Use the last clean cup on Zi char full house | 18859.6 | completed |
| Create room through host page | 936.9 | completed |
| Open TV picker | 141.2 | completed |
| TV game highlight moves | 179.6 | completed |
| TV game highlight moves | 210.8 | completed |
| TV expands game | 249.9 | completed |
| Focus ○ Start | 165.1 | completed |
| Focus ○ Start | 189.5 | completed |
| Focus ○ Start | 216.9 | completed |
| Focus ○ Start | 205.3 | completed |
| Focus ○ Start | 202.3 | completed |
| Start selected game | 289.5 | completed |
| Check a Rabakz submission on the TV and both phones | 4633.6 | completed |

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
| ![01-host-empty-cup-rack-tv.jpg](01-host-empty-cup-rack-tv.jpg) | The depleted cup rack points to a reachable counter. | Codex |
| ![02-phone1-empty-cup-rack-phone.jpg](02-phone1-empty-cup-rack-phone.jpg) | The phone names the clean cup on a counter. | Codex |
| ![03-host-answered-count.jpg](03-host-answered-count.jpg) | unsettled (live animation) | |
| ![04-phone1-private-submission.jpg](04-phone1-private-submission.jpg) | unsettled (live animation) | |
| ![05-phone1-answers-reopened.jpg](05-phone1-answers-reopened.jpg) | Choices reopened during the private title transition. | Codex |
| ![06-host-reveal.jpg](06-host-reveal.jpg) | The second player completed the question. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Paired playthrough | Pass | Screens above |
