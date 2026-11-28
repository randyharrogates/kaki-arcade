# LL-10-crew-playtest UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-10-crew-playtest --phones 8 --timeout-min 6 --max-mb 18 --out ready-clearance-final`
Commit: `205a5427ec83ebb181aa5f9f8187e7c37ec38b4f`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1411.4 | completed |
| Join Mei | 335.9 | completed |
| Join Ben | 239.4 | completed |
| Join Jia | 219.4 | completed |
| Join Sal | 227.1 | completed |
| Join Ali | 238.3 | completed |
| Join Rui | 221.3 | completed |
| Join Kai | 223.7 | completed |
| Join Tim | 218.6 | completed |
| Open TV picker | 141.7 | completed |
| TV game highlight moves | 182.2 | completed |
| TV game highlight moves | 170.8 | completed |
| TV game highlight moves | 166.8 | completed |
| TV game highlight moves | 165.4 | completed |
| TV expands game | 201.8 | completed |
| Focus ○ Start | 157.7 | completed |
| Focus ○ Start | 165.3 | completed |
| Start selected game | 205.8 | completed |
| Mei | 185.6 | joined |
| Ben | 121.5 | joined |
| Jia | 104.5 | joined |
| Sal | 113.3 | joined |
| Ali | 122.0 | joined |
| Rui | 109.9 | joined |
| Kai | 109.2 | joined |
| Tim | 104.9 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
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
| ![01-host-eight-original-movers.jpg](01-host-eight-original-movers.jpg) | TV shows eight distinct portraits and the ready count beside the title. | Codex |
| ![02-phone1-your-phone-character-picker.jpg](02-phone1-your-phone-character-picker.jpg) | All eight selectable animals are visible on the phone. | Codex |
| ![03-host-seven-claimed-movers.jpg](03-host-seven-claimed-movers.jpg) | Seven seats own distinct movers. The remaining mover is marked Available. | Codex |
| ![04-host-custom-crew-playing-first-flat.jpg](04-host-custom-crew-playing-first-flat.jpg) | First Flat opens with all eight selected movers and seat markers. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
