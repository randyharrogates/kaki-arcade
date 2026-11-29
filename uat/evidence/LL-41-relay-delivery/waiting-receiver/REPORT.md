# LL-41-relay-delivery UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-41-relay-delivery --phones 2 --out waiting-receiver`
Commit: `b94a1537a437a0a565199cee9417776309a549b4`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1383.2 | completed |
| Join Mei | 333.4 | completed |
| Join Ben | 220.0 | completed |
| Open TV picker | 154.1 | completed |
| TV game highlight moves | 173.3 | completed |
| TV game highlight moves | 166.5 | completed |
| TV game highlight moves | 179.6 | completed |
| TV game highlight moves | 178.8 | completed |
| TV expands game | 200.4 | completed |
| Focus ○ Start | 160.0 | completed |
| Focus ○ Start | 180.9 | completed |
| Start selected game | 177.3 | completed |
| Mei | 179.6 | joined |
| Ben | 105.9 | joined |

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
| ![01-host-teammate-with-relay-carton.jpg](01-host-teammate-with-relay-carton.jpg) | | |
| ![02-host-one-delivery-and-relay-stamp.jpg](02-host-one-delivery-and-relay-stamp.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
