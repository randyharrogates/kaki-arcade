# X-54-terrain UAT evidence

Status: **passed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Codex reviewed all five screenshots. Three phones completed three setter turns. The initial low clue and correct guess awarded 200 each to both guessers. The final scores were 350, 350 and 250.

Command: `node tools/uat/run.mjs -- X-54-terrain --phones 3 --out whole-point-match-1128`
Commit: `5a454a514f0b4db9d79e055142b3c443d07dfbdc`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1367.8 | completed |
| Open TV picker | 133.9 | completed |
| TV game highlight moves | 171.4 | completed |
| TV game highlight moves | 163.7 | completed |
| TV game highlight moves | 164.5 | completed |
| TV expands game | 199.5 | completed |
| Focus Setter turns each | 167.0 | completed |
| Change Setter turns each to 1 | 179.2 | completed |
| Change Setter turns each to 1 | 182.4 | completed |
| Change Setter turns each to 1 | 178.2 | completed |
| Change Setter turns each to 1 | 179.0 | completed |
| Focus Similarity target | 174.6 | completed |
| Change Similarity target to 95 | 177.7 | completed |
| Focus ○ Start | 155.6 | completed |
| Focus ○ Start | 180.5 | completed |
| Start selected game | 152.0 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Setter turns each: Focus Setter turns each presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Focus Similarity target: Focus Similarity target presses: 1
- Change Similarity target to 95: Change Similarity target to 95 presses: 1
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
| ![01-host-leader-setup.jpg](01-host-leader-setup.jpg) | | |
| ![02-phone1-private-setter.jpg](02-phone1-private-setter.jpg) | | |
| ![03-host-one-locked.jpg](03-host-one-locked.jpg) | | |
| ![04-host-simultaneous-winners.jpg](04-host-simultaneous-winners.jpg) | | |
| ![05-host-completed-match.jpg](05-host-completed-match.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
