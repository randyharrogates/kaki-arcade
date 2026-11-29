# LL-40-office-window UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-40-office-window --phones 1 --out tossed-shortcut`
Commit: `b80418f390cf8b825cd2d0abdbafc4161879f8b2`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1432.6 | completed |
| Join Mei | 337.0 | completed |
| Open TV picker | 136.3 | completed |
| TV game highlight moves | 174.1 | completed |
| TV game highlight moves | 165.1 | completed |
| TV game highlight moves | 164.1 | completed |
| TV game highlight moves | 180.3 | completed |
| TV expands game | 200.6 | completed |
| Change Job to 5. Office Hours | 164.1 | completed |
| Change Job to 5. Office Hours | 183.0 | completed |
| Change Job to 5. Office Hours | 185.2 | completed |
| Change Job to 5. Office Hours | 173.7 | completed |
| Focus ○ Start | 168.9 | completed |
| Focus ○ Start | 179.8 | completed |
| Start selected game | 184.4 | completed |
| Mei | 184.5 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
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
| ![01-host-office-before-the-throw.jpg](01-host-office-before-the-throw.jpg) | | |
| ![02-host-through-the-open-window.jpg](02-host-through-the-open-window.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
