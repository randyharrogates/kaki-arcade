# LL-33-four-crews UAT evidence

Status: **completed and visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The test captures were inspected at their recorded TV sizes.

Command: `node tools/uat/run.mjs -- LL-33-four-crews --phones 8 --timeout-min 8 --max-mb 25 --out four-pairs-verified`
Commit: `4f19649c1568517d77bc79b1a9b523d9b2b4e7b1`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1409.3 | completed |
| Join Mei | 335.5 | completed |
| Join Ben | 223.5 | completed |
| Join Jia | 240.2 | completed |
| Join Sal | 221.0 | completed |
| Join Ali | 222.0 | completed |
| Join Rui | 221.9 | completed |
| Join Kai | 225.1 | completed |
| Join Tim | 219.1 | completed |
| Open TV picker | 140.6 | completed |
| TV game highlight moves | 177.8 | completed |
| TV game highlight moves | 162.0 | completed |
| TV game highlight moves | 166.6 | completed |
| TV game highlight moves | 177.0 | completed |
| TV expands game | 191.7 | completed |
| Focus Teams | 152.7 | completed |
| TV Teams toggles | 153.7 | completed |
| Focus Crew count | 162.0 | completed |
| Change Crew count to 4 crews | 176.6 | completed |
| Focus ○ Start | 171.0 | completed |
| Focus ○ Start | 180.7 | completed |
| Start selected game | 188.4 | completed |
| Start job | 299.3 | completed |
| Advance to four crew results | 150.1 | completed |
| Mei | 186.1 | joined |
| Ben | 107.5 | joined |
| Jia | 121.3 | joined |
| Sal | 110.2 | joined |
| Ali | 112.4 | joined |
| Rui | 110.5 | joined |
| Kai | 114.6 | joined |
| Tim | 109.0 | joined |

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
- Advance to four crew results: Advance to four crew results presses: 1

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
| ![05-host-four-receipts.jpg](05-host-four-receipts.jpg) | All four receipts at 1080p. | Codex |
| ![06-host-four-receipts-720p.jpg](06-host-four-receipts-720p.jpg) | All four receipts at 720p. | Codex |
| ![07-host-four-team-results.jpg](07-host-four-team-results.jpg) | Green ranks first with 100 points. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The four crews occupy their assigned quadrants and score separately. | Pass | Live game, score and controller captures above. |
