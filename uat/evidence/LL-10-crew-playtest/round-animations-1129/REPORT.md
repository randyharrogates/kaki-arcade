# LL-10-crew-playtest UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-10-crew-playtest --phones 8 --timeout-min 6 --max-mb 18 --out round-animations-1129`
Commit: `3c06e9d9108d2d7b47b1b858905bcf88454f616b`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1492.2 | completed |
| Join Mei | 405.4 | completed |
| Join Ben | 250.4 | completed |
| Join Jia | 247.1 | completed |
| Join Sal | 250.9 | completed |
| Join Ali | 249.5 | completed |
| Join Rui | 245.5 | completed |
| Join Kai | 248.8 | completed |
| Join Tim | 243.5 | completed |
| Open TV picker | 163.8 | completed |
| TV game highlight moves | 182.6 | completed |
| TV game highlight moves | 163.9 | completed |
| TV game highlight moves | 162.8 | completed |
| TV game highlight moves | 176.6 | completed |
| TV expands game | 202.7 | completed |
| Focus ○ Start | 159.1 | completed |
| Focus ○ Start | 162.3 | completed |
| Start selected game | 189.8 | completed |
| Mei | 239.6 | joined |
| Ben | 110.7 | joined |
| Jia | 112.4 | joined |
| Sal | 120.5 | joined |
| Ali | 122.3 | joined |
| Rui | 120.1 | joined |
| Kai | 119.4 | joined |
| Tim | 121.0 | joined |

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
| ![01-host-eight-original-movers.jpg](01-host-eight-original-movers.jpg) | Eight neighbourhood movers are available on the TV. | Codex |
| ![02-phone1-your-phone-character-picker.jpg](02-phone1-your-phone-character-picker.jpg) | The first phone has the eight-character picker. | Codex |
| ![03-host-seven-claimed-movers.jpg](03-host-seven-claimed-movers.jpg) | Seven confirmed animals show their seat and player name. | Codex |
| ![04-host-custom-crew-playing-first-flat.jpg](04-host-custom-crew-playing-first-flat.jpg) | All eight movers appear in First Flat with the last claim ticket. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Paired controller flow matches the captured TV and phone states | Pass | Screenshots above and run.json |
