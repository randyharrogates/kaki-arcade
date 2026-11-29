# LL-44-laundry-grille UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-44-laundry-grille --phones 1 --out carton-through-grille`
Commit: `3924562440e9d11f4b49b091a10b57dd241bfe41`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1202.5 | completed |
| Join Mei | 365.5 | completed |
| Open TV picker | 145.2 | completed |
| TV game highlight moves | 175.1 | completed |
| TV game highlight moves | 163.3 | completed |
| TV game highlight moves | 184.3 | completed |
| TV game highlight moves | 175.3 | completed |
| TV expands game | 207.2 | completed |
| Focus ○ Start | 154.9 | completed |
| Focus ○ Start | 178.6 | completed |
| Start selected game | 176.5 | completed |
| Mei | 201.0 | joined |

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
| ![01-host-approach-laundry-grille.jpg](01-host-approach-laundry-grille.jpg) | | |
| ![02-host-past-laundry-grille.jpg](02-host-past-laundry-grille.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
