# LL-17-round-presentation UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `Two paired phones. Close and return second seat during the job.`
Commit: `3c06e9d9108d2d7b47b1b858905bcf88454f616b`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1401.3 | completed |
| Join Mei | 325.6 | completed |
| Join Ben | 243.3 | completed |
| Open TV picker | 141.7 | completed |
| TV game highlight moves | 175.6 | completed |
| TV game highlight moves | 164.9 | completed |
| TV game highlight moves | 162.0 | completed |
| TV game highlight moves | 166.8 | completed |
| TV expands game | 161.6 | completed |
| Focus ○ Start | 151.9 | completed |
| Focus ○ Start | 164.3 | completed |
| Start selected game | 158.1 | completed |
| Mei | 188.7 | joined |
| Ben | 124.1 | joined |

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
| ![01-host-returning-seat-on-tv.jpg](01-host-returning-seat-on-tv.jpg) | Seat two has returned beside the original crew in First Flat. | Codex |
| ![02-page-phone-controllers-remain-usable.jpg](02-page-phone-controllers-remain-usable.jpg) | Ben has the blue P2 return badge and the grip, throw and turn controls. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Paired controller flow matches the captured TV and phone states | Pass | Screenshots above and run.json |
