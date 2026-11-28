# X-55-arcade-feedback UAT evidence

Status: **visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The cook found a clean cup on a counter. Two Rabakz phones reopened the untried options, then completed the question.

Command: `node tools/uat/run.mjs -- X-55-arcade-feedback --phones 2 --out settled-retry-1128`
Commit: `7d32122ca2df31e8dd8901c0e6d7a36c4878ecee`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1403.0 | completed |
| TV expands game | 432.7 | completed |
| Focus ○ Start | 160.9 | completed |
| Focus ○ Start | 181.6 | completed |
| Start selected game | 156.5 | completed |
| Ready seat 1 with own Circle | 118.6 | completed |
| Use the last clean cup on Zi char full house | 25147.7 | completed |
| Create room through host page | 886.6 | completed |
| Open TV picker | 141.8 | completed |
| TV game highlight moves | 195.3 | completed |
| TV game highlight moves | 207.5 | completed |
| TV expands game | 246.6 | completed |
| Focus ○ Start | 162.2 | completed |
| Focus ○ Start | 184.0 | completed |
| Focus ○ Start | 217.5 | completed |
| Focus ○ Start | 194.7 | completed |
| Focus ○ Start | 191.4 | completed |
| Start selected game | 300.8 | completed |
| Check a Rabakz submission on the TV and both phones | 4906.1 | completed |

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
| ![01-host-empty-cup-rack-tv.jpg](01-host-empty-cup-rack-tv.jpg) | Level eight marks the depleted cup rack and its destination. | Codex |
| ![02-phone1-empty-cup-rack-phone.jpg](02-phone1-empty-cup-rack-phone.jpg) | The private status reads Clean cup on counter. | Codex |
| ![03-host-answered-count.jpg](03-host-answered-count.jpg) | unsettled (live animation) | |
| ![04-phone1-private-submission.jpg](04-phone1-private-submission.jpg) | unsettled (live animation) | |
| ![05-phone1-answers-reopened.jpg](05-phone1-answers-reopened.jpg) | unsettled (live animation) | |
| ![06-host-reveal.jpg](06-host-reveal.jpg) | The TV counts both submissions and names the successful player. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Paired playthrough | Pass | Screens above |
