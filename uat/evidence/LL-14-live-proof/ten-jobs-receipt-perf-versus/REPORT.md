# LL-14-live-proof UAT evidence

Status: **completed and visually reviewed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The opening frame and receipt were visually reviewed. See PERF.md for timing.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out ten-jobs-receipt-perf-versus`
Commit: `c8d25ad951d8537151fc94dac356beb49afb276e`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 492.6 | completed |
| Join Mei | 530.4 | completed |
| Join Ben | 324.3 | completed |
| Join Jia | 299.1 | completed |
| Join Sal | 315.6 | completed |
| Join Ali | 296.9 | completed |
| Join Rui | 299.0 | completed |
| Join Kai | 315.3 | completed |
| Join Tim | 316.0 | completed |
| Open TV picker | 355.2 | completed |
| TV game highlight moves | 391.7 | completed |
| TV game highlight moves | 362.9 | completed |
| TV game highlight moves | 359.4 | completed |
| TV game highlight moves | 370.2 | completed |
| TV expands game | 355.6 | completed |
| Change Job to 8. The Last Lorry | 369.2 | completed |
| Change Job to 8. The Last Lorry | 370.8 | completed |
| Change Job to 8. The Last Lorry | 374.4 | completed |
| Change Job to 8. The Last Lorry | 378.2 | completed |
| Change Job to 8. The Last Lorry | 373.9 | completed |
| Change Job to 8. The Last Lorry | 375.5 | completed |
| Change Job to 8. The Last Lorry | 376.4 | completed |
| Focus Teams | 363.4 | completed |
| TV Teams toggles | 348.1 | completed |
| Focus ○ Start | 368.2 | completed |
| Start selected game | 351.5 | completed |
| Start job | 386.2 | completed |
| Mei | 268.2 | joined |
| Ben | 118.9 | joined |
| Jia | 115.2 | joined |
| Sal | 125.3 | joined |
| Ali | 115.4 | joined |
| Rui | 115.8 | joined |
| Kai | 120.0 | joined |
| Tim | 123.5 | joined |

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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Eight movers begin The Last Lorry. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The full round expires and the delivery receipt is visible. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Eight paired seats reach the receipt. | Pass | [Frame measurements](PERF.md) and both stills. |
