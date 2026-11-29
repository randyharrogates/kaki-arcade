# LL-47-wedding-passage UAT evidence

Status: **passed after visual review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The integrator inspected both host captures from this run.

Command: `node tools/uat/run.mjs -- LL-47-wedding-passage --phones 1 --out clear-wing`
Commit: `f3edf56a7c9ea10df719cc385b12402d0e362ce7`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1383.2 | completed |
| Join Mei | 333.7 | completed |
| Open TV picker | 134.7 | completed |
| TV game highlight moves | 179.5 | completed |
| TV game highlight moves | 163.0 | completed |
| TV game highlight moves | 164.9 | completed |
| TV game highlight moves | 180.1 | completed |
| TV expands game | 196.6 | completed |
| Change Job to 6. Wedding Clear-Out | 162.4 | completed |
| Change Job to 6. Wedding Clear-Out | 181.6 | completed |
| Change Job to 6. Wedding Clear-Out | 183.8 | completed |
| Change Job to 6. Wedding Clear-Out | 178.8 | completed |
| Change Job to 6. Wedding Clear-Out | 178.8 | completed |
| Focus ○ Start | 168.4 | completed |
| Focus ○ Start | 180.2 | completed |
| Start selected game | 172.8 | completed |
| Mei | 183.2 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 6. Wedding Clear-Out: Change Job to 6. Wedding Clear-Out presses: 1
- Change Job to 6. Wedding Clear-Out: Change Job to 6. Wedding Clear-Out presses: 1
- Change Job to 6. Wedding Clear-Out: Change Job to 6. Wedding Clear-Out presses: 1
- Change Job to 6. Wedding Clear-Out: Change Job to 6. Wedding Clear-Out presses: 1
- Change Job to 6. Wedding Clear-Out: Change Job to 6. Wedding Clear-Out presses: 1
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
| ![01-host-wing-opens-after-banquet.jpg](01-host-wing-opens-after-banquet.jpg) | The latch releases after the second table is on the lorry. | Codex |
| ![02-host-piano-across-stage-wing.jpg](02-host-piano-across-stage-wing.jpg) | The mover wheels the piano past the gathered wing. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| A controller opens the shortcut and carries the piano through. | Pass | Host captures and controller assertions |
