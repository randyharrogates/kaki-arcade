# LL-14-live-proof UAT evidence

Status: **completed and visually reviewed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The opening frame and receipt were visually reviewed. See PERF.md for timing.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-coop --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out ten-jobs-perf-coop`
Commit: `98cb1ab4b7bdf7821b94de7d9a6541393636e4fd`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 478.3 | completed |
| Join Mei | 523.3 | completed |
| Join Ben | 294.5 | completed |
| Join Jia | 302.2 | completed |
| Join Sal | 294.0 | completed |
| Join Ali | 297.5 | completed |
| Join Rui | 299.3 | completed |
| Join Kai | 365.3 | completed |
| Join Tim | 303.0 | completed |
| Open TV picker | 369.0 | completed |
| TV game highlight moves | 391.6 | completed |
| TV game highlight moves | 377.2 | completed |
| TV game highlight moves | 361.9 | completed |
| TV game highlight moves | 366.9 | completed |
| TV expands game | 370.7 | completed |
| Change Job to 8. The Last Lorry | 367.5 | completed |
| Change Job to 8. The Last Lorry | 374.2 | completed |
| Change Job to 8. The Last Lorry | 375.9 | completed |
| Change Job to 8. The Last Lorry | 374.9 | completed |
| Change Job to 8. The Last Lorry | 378.1 | completed |
| Change Job to 8. The Last Lorry | 374.8 | completed |
| Change Job to 8. The Last Lorry | 374.2 | completed |
| Focus ○ Start | 376.5 | completed |
| Focus ○ Start | 371.5 | completed |
| Start selected game | 364.9 | completed |
| Mei | 248.2 | joined |
| Ben | 122.4 | joined |
| Jia | 120.9 | joined |
| Sal | 109.4 | joined |
| Ali | 115.7 | joined |
| Rui | 109.9 | joined |
| Kai | 110.4 | joined |
| Tim | 120.0 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Eight movers begin The Last Lorry. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The full round expires and the delivery receipt is visible. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Eight paired seats reach the receipt. | Pass | [Frame measurements](PERF.md) and both stills. |
