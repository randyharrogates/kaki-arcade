# LL-14-live-proof UAT evidence

Status: **completed and visually reviewed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The opening view and end-of-round receipt were visually reviewed. Frame measurements are recorded separately.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-coop --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out expanded-campaign-perf-coop`
Commit: `544feb1495370f032dcd54da0ec9a9e41bde1513`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 487.0 | completed |
| Join Mei | 505.7 | completed |
| Join Ben | 314.8 | completed |
| Join Jia | 283.5 | completed |
| Join Sal | 294.9 | completed |
| Join Ali | 300.6 | completed |
| Join Rui | 298.1 | completed |
| Join Kai | 299.2 | completed |
| Join Tim | 299.1 | completed |
| Open TV picker | 391.0 | completed |
| TV game highlight moves | 389.1 | completed |
| TV game highlight moves | 380.4 | completed |
| TV game highlight moves | 360.0 | completed |
| TV game highlight moves | 371.7 | completed |
| TV expands game | 373.3 | completed |
| Change Job to 8. The Last Lorry | 377.6 | completed |
| Change Job to 8. The Last Lorry | 372.3 | completed |
| Change Job to 8. The Last Lorry | 376.5 | completed |
| Change Job to 8. The Last Lorry | 376.0 | completed |
| Change Job to 8. The Last Lorry | 377.6 | completed |
| Change Job to 8. The Last Lorry | 373.9 | completed |
| Change Job to 8. The Last Lorry | 373.0 | completed |
| Focus ○ Start | 361.5 | completed |
| Focus ○ Start | 373.9 | completed |
| Start selected game | 359.4 | completed |
| Mei | 247.2 | joined |
| Ben | 120.7 | joined |
| Jia | 119.0 | joined |
| Sal | 116.3 | joined |
| Ali | 118.3 | joined |
| Rui | 121.7 | joined |
| Kai | 123.4 | joined |
| Tim | 123.6 | joined |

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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Eight movers share the Last Lorry loading floor and twelve-load manifest. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The shared receipt lists twelve remaining loads at expiry. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Eight controller browsers remain paired for the full final job and reach the receipt. | Pass | Both captures and [frame measurements](PERF.md). |
