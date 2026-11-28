# LL-10-crew-playtest UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-10-crew-playtest --phones 8 --timeout-min 6 --max-mb 18 --out animals-reconnect-1128`
Commit: `c8bf84441be97390cc55240e1b0ce3d91e3fb299`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1203.6 | completed |
| Join Mei | 352.5 | completed |
| Join Ben | 244.7 | completed |
| Join Jia | 243.7 | completed |
| Join Sal | 260.7 | completed |
| Join Ali | 241.1 | completed |
| Join Rui | 220.2 | completed |
| Join Kai | 226.8 | completed |
| Join Tim | 221.6 | completed |
| Open TV picker | 146.1 | completed |
| TV game highlight moves | 173.5 | completed |
| TV game highlight moves | 163.4 | completed |
| TV game highlight moves | 166.3 | completed |
| TV game highlight moves | 175.5 | completed |
| TV expands game | 231.1 | completed |
| Focus ○ Start | 164.0 | completed |
| Focus ○ Start | 164.7 | completed |
| Start selected game | 202.4 | completed |
| Mei | 211.5 | joined |
| Ben | 112.4 | joined |
| Jia | 118.0 | joined |
| Sal | 108.8 | joined |
| Ali | 116.7 | joined |
| Rui | 110.4 | joined |
| Kai | 114.7 | joined |
| Tim | 109.7 | joined |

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
| ![01-host-eight-original-movers.jpg](01-host-eight-original-movers.jpg) | All eight portraits are present. The ready count overlaps the room code; corrected in ready-clearance-final. | Codex |
| ![02-phone1-your-phone-character-picker.jpg](02-phone1-your-phone-character-picker.jpg) | All eight phone choices are visible. | Codex |
| ![03-host-seven-claimed-movers.jpg](03-host-seven-claimed-movers.jpg) | Seven named seats hold different animals. | Codex |
| ![04-host-custom-crew-playing-first-flat.jpg](04-host-custom-crew-playing-first-flat.jpg) | Players enter First Flat with their choices. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
