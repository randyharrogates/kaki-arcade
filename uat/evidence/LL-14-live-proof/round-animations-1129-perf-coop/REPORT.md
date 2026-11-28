# LL-14-live-proof UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-coop --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out round-animations-1129-perf-coop`
Commit: `3dfb9afaf2334fec0a3d8b64e5e587eb4ed7ec8a`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 461.5 | completed |
| Join Mei | 468.2 | completed |
| Join Ben | 282.2 | completed |
| Join Jia | 297.0 | completed |
| Join Sal | 297.6 | completed |
| Join Ali | 285.0 | completed |
| Join Rui | 296.8 | completed |
| Join Kai | 315.8 | completed |
| Join Tim | 314.6 | completed |
| Open TV picker | 378.2 | completed |
| TV game highlight moves | 389.5 | completed |
| TV game highlight moves | 365.7 | completed |
| TV game highlight moves | 362.2 | completed |
| TV game highlight moves | 361.8 | completed |
| TV expands game | 356.6 | completed |
| Change Job to 8. The Last Lorry | 371.3 | completed |
| Change Job to 8. The Last Lorry | 373.6 | completed |
| Change Job to 8. The Last Lorry | 376.6 | completed |
| Change Job to 8. The Last Lorry | 377.8 | completed |
| Change Job to 8. The Last Lorry | 375.0 | completed |
| Change Job to 8. The Last Lorry | 371.9 | completed |
| Change Job to 8. The Last Lorry | 379.5 | completed |
| Focus ○ Start | 377.7 | completed |
| Focus ○ Start | 375.3 | completed |
| Start selected game | 363.8 | completed |
| Mei | 201.9 | joined |
| Ben | 114.1 | joined |
| Jia | 122.5 | joined |
| Sal | 120.2 | joined |
| Ali | 108.7 | joined |
| Rui | 118.6 | joined |
| Kai | 123.3 | joined |
| Tim | 122.6 | joined |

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
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The 4:30 receipt records all outstanding loads. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Full round played to the expected receipt | Pass | Both screenshots above |
| Reference frame timing | Open | PERF.md |
