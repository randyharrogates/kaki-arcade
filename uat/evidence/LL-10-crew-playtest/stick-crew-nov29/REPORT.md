# LL-10-crew-playtest UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-10-crew-playtest --phones 8 --out stick-crew-nov29`
Commit: `16501ffbabd1971e8e3eef7aaa08a36cb330f563`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 2301.8 | completed |
| Join Mei | 490.6 | completed |
| Join Ben | 348.8 | completed |
| Join Jia | 396.1 | completed |
| Join Sal | 368.7 | completed |
| Join Ali | 363.1 | completed |
| Join Rui | 354.4 | completed |
| Join Kai | 367.9 | completed |
| Join Tim | 339.6 | completed |
| Open TV picker | 179.1 | completed |
| TV game highlight moves | 200.5 | completed |
| TV game highlight moves | 177.5 | completed |
| TV game highlight moves | 176.6 | completed |
| TV game highlight moves | 179.9 | completed |
| TV expands game | 208.5 | completed |
| Focus ○ Start | 172.3 | completed |
| Focus ○ Start | 178.0 | completed |
| Start selected game | 211.1 | completed |
| Mei | 258.4 | joined |
| Ben | 125.5 | joined |
| Jia | 123.5 | joined |
| Sal | 144.0 | joined |
| Ali | 128.6 | joined |
| Rui | 137.5 | joined |
| Kai | 149.2 | joined |
| Tim | 118.9 | joined |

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
| ![01-host-eight-original-movers.jpg](01-host-eight-original-movers.jpg) | | |
| ![02-phone1-your-phone-character-picker.jpg](02-phone1-your-phone-character-picker.jpg) | | |
| ![03-host-seven-claimed-movers.jpg](03-host-seven-claimed-movers.jpg) | | |
| ![04-host-custom-crew-playing-first-flat.jpg](04-host-custom-crew-playing-first-flat.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
