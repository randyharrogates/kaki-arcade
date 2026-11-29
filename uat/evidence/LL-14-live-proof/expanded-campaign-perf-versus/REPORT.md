# LL-14-live-proof UAT evidence

Status: **completed and visually reviewed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The opening view and end-of-round receipt were visually reviewed. Frame measurements are recorded separately.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out expanded-campaign-perf-versus`
Commit: `544feb1495370f032dcd54da0ec9a9e41bde1513`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 502.9 | completed |
| Join Mei | 629.9 | completed |
| Join Ben | 282.8 | completed |
| Join Jia | 282.8 | completed |
| Join Sal | 296.7 | completed |
| Join Ali | 301.4 | completed |
| Join Rui | 295.0 | completed |
| Join Kai | 300.8 | completed |
| Join Tim | 297.5 | completed |
| Open TV picker | 397.7 | completed |
| TV game highlight moves | 400.5 | completed |
| TV game highlight moves | 364.5 | completed |
| TV game highlight moves | 359.7 | completed |
| TV game highlight moves | 381.0 | completed |
| TV expands game | 360.8 | completed |
| Change Job to 8. The Last Lorry | 363.9 | completed |
| Change Job to 8. The Last Lorry | 380.0 | completed |
| Change Job to 8. The Last Lorry | 375.2 | completed |
| Change Job to 8. The Last Lorry | 372.2 | completed |
| Change Job to 8. The Last Lorry | 375.5 | completed |
| Change Job to 8. The Last Lorry | 375.0 | completed |
| Change Job to 8. The Last Lorry | 376.4 | completed |
| Focus Teams | 363.3 | completed |
| TV Teams toggles | 344.7 | completed |
| Focus ○ Start | 370.4 | completed |
| Start selected game | 351.8 | completed |
| Start job | 371.5 | completed |
| Mei | 231.9 | joined |
| Ben | 113.2 | joined |
| Jia | 110.1 | joined |
| Sal | 119.1 | joined |
| Ali | 118.0 | joined |
| Rui | 113.2 | joined |
| Kai | 118.4 | joined |
| Tim | 108.5 | joined |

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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Both crews start The Last Lorry with independent ten-load manifests. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The crew receipts show the 4:30 expiry and both manifests. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Eight controller browsers remain paired for the full final job and reach the receipt. | Pass | Both captures and [frame measurements](PERF.md). |
