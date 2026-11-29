# LL-48-balcony-receiver UAT evidence

Status: **passed after visual review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The integrator inspected both host captures from this run.

Command: `node tools/uat/run.mjs -- LL-48-balcony-receiver --phones 2 --out downstairs-catch`
Commit: `f3edf56a7c9ea10df719cc385b12402d0e362ce7`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1418.0 | completed |
| Join Mei | 389.2 | completed |
| Join Ben | 244.5 | completed |
| Open TV picker | 137.1 | completed |
| TV game highlight moves | 178.2 | completed |
| TV game highlight moves | 161.7 | completed |
| TV game highlight moves | 166.4 | completed |
| TV game highlight moves | 165.1 | completed |
| TV expands game | 196.2 | completed |
| Change Job to 10. Keys to the Flat | 154.6 | completed |
| Change Job to 10. Keys to the Flat | 184.7 | completed |
| Change Job to 10. Keys to the Flat | 179.2 | completed |
| Change Job to 10. Keys to the Flat | 182.4 | completed |
| Change Job to 10. Keys to the Flat | 177.8 | completed |
| Change Job to 10. Keys to the Flat | 177.1 | completed |
| Change Job to 10. Keys to the Flat | 182.1 | completed |
| Change Job to 10. Keys to the Flat | 177.4 | completed |
| Change Job to 10. Keys to the Flat | 187.6 | completed |
| Focus ○ Start | 182.4 | completed |
| Focus ○ Start | 177.7 | completed |
| Start selected game | 169.4 | completed |
| Mei | 237.3 | joined |
| Ben | 121.9 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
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
| ![01-host-ready-at-balcony-and-receiving-mat.jpg](01-host-ready-at-balcony-and-receiving-mat.jpg) | The sender holds the chest above the receiving mat. | Codex |
| ![02-host-lower-mover-holds-the-family-chest.jpg](02-host-lower-mover-holds-the-family-chest.jpg) | The receiver holds the chest on the lower floor. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The lower mover catches the actual upstairs chest. | Pass | Host captures and controller assertions |
