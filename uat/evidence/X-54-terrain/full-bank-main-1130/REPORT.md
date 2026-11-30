# X-54-terrain UAT evidence

Status: **passed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The scenario completed and Codex visually reviewed all five captures.

Command: `node tools/uat/run.mjs -- X-54-terrain --phones 3 --out full-bank-main-1130`
Commit: `3a036aaa24df8ace84cb95102753297b06f343d3`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1196.5 | completed |
| Open TV picker | 129.0 | completed |
| TV game highlight moves | 173.8 | completed |
| TV game highlight moves | 168.4 | completed |
| TV game highlight moves | 179.1 | completed |
| TV expands game | 208.2 | completed |
| Focus Setter turns each | 160.8 | completed |
| Change Setter turns each to 1 | 177.0 | completed |
| Change Setter turns each to 1 | 184.0 | completed |
| Change Setter turns each to 1 | 180.2 | completed |
| Change Setter turns each to 1 | 178.3 | completed |
| Focus Clue score target | 175.4 | completed |
| Change Clue score target to 95 | 179.2 | completed |
| Focus ○ Start | 152.6 | completed |
| Focus ○ Start | 185.4 | completed |
| Start selected game | 150.8 | completed |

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
- Focus Clue score target: Focus Clue score target presses: 1
- Change Clue score target to 95: Change Clue score target to 95 presses: 1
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
| ![01-host-leader-setup.jpg](01-host-leader-setup.jpg) | Three players, a clue target of 95 and one setter turn each. | Codex |
| ![02-phone1-private-setter.jpg](02-phone1-private-setter.jpg) | Ari privately sees charisma and the clue input. | Codex |
| ![03-host-one-locked.jpg](03-host-one-locked.jpg) | The table shows electric toothbrush at 5 and personal appeal at 95, with one guess locked. | Codex |
| ![04-host-simultaneous-winners.jpg](04-host-simultaneous-winners.jpg) | Two players each earn 150 points for guessing charisma. | Codex |
| ![05-host-completed-match.jpg](05-host-completed-match.jpg) | All three players finish the match tied at 350 points. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Complete three rounds with live Gemma, private clues and two simultaneous correct guesses. | Pass | Verified by scenario assertions and the five captures above. |
