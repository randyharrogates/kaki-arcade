# LL-33-four-crews UAT evidence

Status: **completed and visually reviewed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The four camera views and final receipts were inspected.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-four-crews --build production --phones 8 --headed --host-browser chrome --slice LL-33-four-crews --out four-pair-perf`
Commit: `6be61ee5fa6186708c3ec309f05c3559ca42a18d`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 492.1 | completed |
| Join Mei | 605.5 | completed |
| Join Ben | 298.4 | completed |
| Join Jia | 309.2 | completed |
| Join Sal | 333.2 | completed |
| Join Ali | 315.1 | completed |
| Join Rui | 316.2 | completed |
| Join Kai | 310.5 | completed |
| Join Tim | 310.5 | completed |
| Open TV picker | 372.0 | completed |
| TV game highlight moves | 379.7 | completed |
| TV game highlight moves | 363.3 | completed |
| TV game highlight moves | 362.2 | completed |
| TV game highlight moves | 380.7 | completed |
| TV expands game | 360.4 | completed |
| Change Job to 8. The Last Lorry | 354.6 | completed |
| Change Job to 8. The Last Lorry | 361.4 | completed |
| Change Job to 8. The Last Lorry | 367.9 | completed |
| Change Job to 8. The Last Lorry | 363.3 | completed |
| Change Job to 8. The Last Lorry | 362.1 | completed |
| Change Job to 8. The Last Lorry | 366.1 | completed |
| Change Job to 8. The Last Lorry | 366.7 | completed |
| Focus Teams | 356.7 | completed |
| TV Teams toggles | 337.5 | completed |
| Focus Crew count | 358.6 | completed |
| Change Crew count to 4 crews | 362.0 | completed |
| Focus ○ Start | 358.2 | completed |
| Focus ○ Start | 365.2 | completed |
| Start selected game | 336.8 | completed |
| Start job | 355.8 | completed |
| Mei | 207.8 | joined |
| Ben | 113.5 | joined |
| Jia | 112.0 | joined |
| Sal | 126.2 | joined |
| Ali | 119.5 | joined |
| Rui | 116.7 | joined |
| Kai | 102.4 | joined |
| Tim | 98.5 | joined |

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
- Focus Crew count: Focus Crew count presses: 1
- Change Crew count to 4 crews: Change Crew count to 4 crews presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Four pairs begin The Last Lorry with the room code clear of the shared timer. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | Four independent receipts and a four-way tie after the shared clock expires. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Eight controllers play through the production clock with four cameras. | Pass | [Timing samples](PERF.md) and the two screenshots above. |
