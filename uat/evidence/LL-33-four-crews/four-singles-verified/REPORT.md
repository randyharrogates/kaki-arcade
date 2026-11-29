# LL-33-four-crews UAT evidence

Status: **completed and visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The test captures were inspected at their recorded TV sizes.

Command: `node tools/uat/run.mjs -- LL-33-four-crews --phones 4 --timeout-min 8 --max-mb 25 --out four-singles-verified`
Commit: `4f19649c1568517d77bc79b1a9b523d9b2b4e7b1`
Viewports: 1280×720, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1420.4 | completed |
| Join Mei | 344.9 | completed |
| Join Ben | 244.7 | completed |
| Join Jia | 243.8 | completed |
| Join Sal | 226.1 | completed |
| Open TV picker | 158.2 | completed |
| TV game highlight moves | 178.8 | completed |
| TV game highlight moves | 163.4 | completed |
| TV game highlight moves | 164.7 | completed |
| TV game highlight moves | 164.9 | completed |
| TV expands game | 188.6 | completed |
| Focus Teams | 156.8 | completed |
| TV Teams toggles | 136.2 | completed |
| Focus Crew count | 166.8 | completed |
| Change Crew count to 4 crews | 177.9 | completed |
| Focus ○ Start | 156.7 | completed |
| Focus ○ Start | 167.1 | completed |
| Start selected game | 170.0 | completed |
| Start job | 286.8 | completed |
| Mei | 187.6 | joined |
| Ben | 117.3 | joined |
| Jia | 114.9 | joined |
| Sal | 106.6 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus Crew count: Focus Crew count presses: 1
- Change Crew count to 4 crews: Change Crew count to 4 crews presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Start job: Start job presses: 1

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
| ![01-host-crew-on-tv.jpg](01-host-crew-on-tv.jpg) | Choose a mover for each crew. | Codex |
| ![02-phone1-crew-on-phone.jpg](02-phone1-crew-on-phone.jpg) | Choose a mover on the paired controller. | Codex |
| ![03-host-four-live-rooms.jpg](03-host-four-live-rooms.jpg) | Four independent camera views with the timer clear of the room code. | Codex |
| ![04-host-green-crew-delivered.jpg](04-host-green-crew-delivered.jpg) | Green has loaded one carton and the other three crews remain at zero. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The four crews occupy their assigned quadrants and score separately. | Pass | Live game, score and controller captures above. |
