# LL-15-crew-camera UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Inspected the four screenshots and verified the recorded 100-point delivery.

Command: `Solo First Flat via a paired phone`
Commit: `b68024667d2b742d22b5c1eee4b85520d25a3fd2`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1407.0 | completed |
| Join Mei | 333.4 | completed |
| Open TV picker | 137.3 | completed |
| TV game highlight moves | 175.5 | completed |
| TV game highlight moves | 163.9 | completed |
| TV game highlight moves | 165.4 | completed |
| TV game highlight moves | 179.1 | completed |
| TV expands game | 181.5 | completed |
| Focus ○ Start | 164.6 | completed |
| Focus ○ Start | 178.8 | completed |
| Start selected game | 171.4 | completed |
| Mei | 186.0 | joined |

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
| ![01-host-solo-room.jpg](01-host-solo-room.jpg) | Single mover and lorry in the initial overview. | Codex |
| ![02-host-solo-carton.jpg](02-host-solo-carton.jpg) | The mover holds the carton inside the flat as the frame tightens. | Codex |
| ![03-host-solo-lorry-approach.jpg](03-host-solo-lorry-approach.jpg) | The camera has travelled to the lorry, keeping the mover and load in view. | Codex |
| ![04-host-solo-100.jpg](04-host-solo-100.jpg) | The delivered carton sits in the lorry. The simulation awarded 100 points. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Solo capture, transport and delivery | Pass | Four screenshots and run log |
