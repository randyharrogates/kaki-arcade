# X-54-terrain UAT evidence

Status: **visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Three setters rotated. Two correct guessers received 150 each after a low clue, then the final scoreboard showed 350 each.

Command: `node tools/uat/run.mjs -- X-54-terrain --phones 3 --out single-award-1128`
Commit: `7d32122ca2df31e8dd8901c0e6d7a36c4878ecee`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1381.4 | completed |
| Open TV picker | 142.4 | completed |
| TV game highlight moves | 176.3 | completed |
| TV game highlight moves | 164.0 | completed |
| TV game highlight moves | 164.0 | completed |
| TV expands game | 198.4 | completed |
| Focus Setter turns each | 156.1 | completed |
| Change Setter turns each to 1 | 178.4 | completed |
| Change Setter turns each to 1 | 180.1 | completed |
| Change Setter turns each to 1 | 180.2 | completed |
| Change Setter turns each to 1 | 181.2 | completed |
| Focus Similarity target | 171.0 | completed |
| Change Similarity target to 95 | 180.4 | completed |
| Focus ○ Start | 153.5 | completed |
| Focus ○ Start | 166.4 | completed |
| Start selected game | 146.6 | completed |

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
| ![01-host-leader-setup.jpg](01-host-leader-setup.jpg) | The leader selected a 95% target. | Codex |
| ![02-phone1-private-setter.jpg](02-phone1-private-setter.jpg) | Only the setter sees the secret word and entry field. | Codex |
| ![03-host-one-locked.jpg](03-host-one-locked.jpg) | One guesser locked in while the other could still answer. | Codex |
| ![04-host-simultaneous-winners.jpg](04-host-simultaneous-winners.jpg) | Each correct guesser received 150 after the low clue. | Codex |
| ![05-host-completed-match.jpg](05-host-completed-match.jpg) | All three players finished on 350. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Paired playthrough | Pass | Screens above |
