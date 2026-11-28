# LL-14-live-proof UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Reviewed start and end screenshots. PERF.md records measured frame times and the unconfirmed OS display refresh.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out follow-camera-1129-perf-versus`
Commit: `b68024667d2b742d22b5c1eee4b85520d25a3fd2`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 477.8 | completed |
| Join Mei | 590.6 | completed |
| Join Ben | 313.0 | completed |
| Join Jia | 276.4 | completed |
| Join Sal | 263.9 | completed |
| Join Ali | 268.2 | completed |
| Join Rui | 283.0 | completed |
| Join Kai | 280.0 | completed |
| Join Tim | 301.3 | completed |
| Open TV picker | 398.0 | completed |
| TV game highlight moves | 398.1 | completed |
| TV game highlight moves | 362.4 | completed |
| TV game highlight moves | 365.5 | completed |
| TV game highlight moves | 375.7 | completed |
| TV expands game | 356.5 | completed |
| Change Job to 8. The Last Lorry | 369.3 | completed |
| Change Job to 8. The Last Lorry | 369.9 | completed |
| Change Job to 8. The Last Lorry | 379.8 | completed |
| Change Job to 8. The Last Lorry | 368.9 | completed |
| Change Job to 8. The Last Lorry | 385.6 | completed |
| Change Job to 8. The Last Lorry | 371.0 | completed |
| Change Job to 8. The Last Lorry | 381.7 | completed |
| Focus Teams | 374.0 | completed |
| TV Teams toggles | 351.8 | completed |
| Focus ○ Start | 368.2 | completed |
| Start selected game | 342.6 | completed |
| Start job | 362.3 | completed |
| Mei | 205.7 | joined |
| Ben | 118.4 | joined |
| Jia | 80.5 | joined |
| Sal | 77.5 | joined |
| Ali | 82.0 | joined |
| Rui | 82.4 | joined |
| Kai | 81.4 | joined |
| Tim | 87.3 | joined |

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
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Start job: Start job presses: 1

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
