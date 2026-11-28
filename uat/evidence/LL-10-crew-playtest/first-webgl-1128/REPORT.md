# LL-10-crew-playtest UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Visual review completed on all four screenshots.

Command: `node tools/uat/run.mjs -- LL-10-crew-playtest --phones 8 --timeout-min 6 --max-mb 18 --out first-webgl-1128`
Commit: `56dac47e7af60306ea0c5495151d068a2574d10e`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1261.9 | completed |
| Join Mei | 347.8 | completed |
| Join Ben | 221.6 | completed |
| Join Jia | 220.5 | completed |
| Join Sal | 222.0 | completed |
| Join Ali | 221.6 | completed |
| Join Rui | 218.2 | completed |
| Join Kai | 223.8 | completed |
| Join Tim | 224.0 | completed |
| Open TV picker | 136.6 | completed |
| TV game highlight moves | 176.3 | completed |
| TV game highlight moves | 163.6 | completed |
| TV game highlight moves | 161.2 | completed |
| TV game highlight moves | 173.4 | completed |
| TV expands game | 206.1 | completed |
| Focus ○ Start | 171.3 | completed |
| Focus ○ Start | 185.1 | completed |
| Start selected game | 193.2 | completed |
| Mei | 191.5 | joined |
| Ben | 107.3 | joined |
| Jia | 107.2 | joined |
| Sal | 112.6 | joined |
| Ali | 112.1 | joined |
| Rui | 109.8 | joined |
| Kai | 114.0 | joined |
| Tim | 114.3 | joined |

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
| ![01-host-eight-original-movers.jpg](01-host-eight-original-movers.jpg) | Eight costumed animals in the two-row TV roster, 0/8 ready. | Codex |
| ![02-phone1-your-phone-character-picker.jpg](02-phone1-your-phone-character-picker.jpg) | Phone grid shows eight choices with the otter focused. | Codex |
| ![03-host-seven-claimed-movers.jpg](03-host-seven-claimed-movers.jpg) | Seven named claims appear on the TV. The otter remains available. | Codex |
| ![04-host-custom-crew-playing-first-flat.jpg](04-host-custom-crew-playing-first-flat.jpg) | First Flat opens with the chosen crew on the left, a visible loading route and the lorry on the right. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Eight phones select unique movers and enter the live room | Pass | Run log and four images above |
