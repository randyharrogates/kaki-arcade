# LL-14-live-proof UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out round-animations-1129-perf-versus`
Commit: `3dfb9afaf2334fec0a3d8b64e5e587eb4ed7ec8a`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 479.5 | completed |
| Join Mei | 561.0 | completed |
| Join Ben | 296.2 | completed |
| Join Jia | 297.3 | completed |
| Join Sal | 282.3 | completed |
| Join Ali | 297.6 | completed |
| Join Rui | 299.1 | completed |
| Join Kai | 299.6 | completed |
| Join Tim | 297.5 | completed |
| Open TV picker | 381.8 | completed |
| TV game highlight moves | 400.4 | completed |
| TV game highlight moves | 361.6 | completed |
| TV game highlight moves | 359.9 | completed |
| TV game highlight moves | 379.3 | completed |
| TV expands game | 357.0 | completed |
| Change Job to 8. The Last Lorry | 374.8 | completed |
| Change Job to 8. The Last Lorry | 373.8 | completed |
| Change Job to 8. The Last Lorry | 378.8 | completed |
| Change Job to 8. The Last Lorry | 374.7 | completed |
| Change Job to 8. The Last Lorry | 377.7 | completed |
| Change Job to 8. The Last Lorry | 369.5 | completed |
| Change Job to 8. The Last Lorry | 377.6 | completed |
| Focus Teams | 363.9 | completed |
| TV Teams toggles | 346.2 | completed |
| Focus ○ Start | 370.0 | completed |
| Start selected game | 347.4 | completed |
| Start job | 366.8 | completed |
| Mei | 202.1 | joined |
| Ben | 118.4 | joined |
| Jia | 116.0 | joined |
| Sal | 109.7 | joined |
| Ali | 115.4 | joined |
| Rui | 114.8 | joined |
| Kai | 109.5 | joined |
| Tim | 117.3 | joined |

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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Four movers per crew start in separate arenas. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | Two independent timeout receipts show zero deliveries. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Full round played to the expected receipt | Pass | Both screenshots above |
| Reference frame timing | Open | PERF.md |
