# LL-14-live-proof UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Reviewed start and end screenshots. PERF.md records measured frame times and the unconfirmed OS display refresh.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-coop --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out follow-camera-1129-perf-coop`
Commit: `b68024667d2b742d22b5c1eee4b85520d25a3fd2`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 524.2 | completed |
| Join Mei | 484.8 | completed |
| Join Ben | 312.6 | completed |
| Join Jia | 317.9 | completed |
| Join Sal | 312.2 | completed |
| Join Ali | 299.0 | completed |
| Join Rui | 319.6 | completed |
| Join Kai | 313.9 | completed |
| Join Tim | 312.0 | completed |
| Open TV picker | 375.2 | completed |
| TV game highlight moves | 388.1 | completed |
| TV game highlight moves | 378.1 | completed |
| TV game highlight moves | 363.5 | completed |
| TV game highlight moves | 378.0 | completed |
| TV expands game | 353.8 | completed |
| Change Job to 8. The Last Lorry | 371.2 | completed |
| Change Job to 8. The Last Lorry | 375.5 | completed |
| Change Job to 8. The Last Lorry | 367.5 | completed |
| Change Job to 8. The Last Lorry | 374.5 | completed |
| Change Job to 8. The Last Lorry | 387.1 | completed |
| Change Job to 8. The Last Lorry | 363.6 | completed |
| Change Job to 8. The Last Lorry | 376.2 | completed |
| Focus ○ Start | 365.7 | completed |
| Focus ○ Start | 366.1 | completed |
| Start selected game | 368.1 | completed |
| Mei | 195.4 | joined |
| Ben | 122.6 | joined |
| Jia | 113.9 | joined |
| Sal | 108.2 | joined |
| Ali | 107.6 | joined |
| Rui | 118.7 | joined |
| Kai | 115.0 | joined |
| Tim | 114.6 | joined |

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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Movers, cargo, lorry and 4:30 timer on Last Lorry. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The job ends on its regular timer and displays the delivery receipt. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Complete eight-controller production round | Pass | Start and end screenshots |
