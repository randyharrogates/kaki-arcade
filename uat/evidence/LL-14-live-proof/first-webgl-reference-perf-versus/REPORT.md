# LL-14-live-proof UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Inspected the initial Last Lorry floor and final receipt. Runtime frame samples and the display guard are in PERF.md.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out first-webgl-reference-perf-versus`
Commit: `b06e47d6c87e866f1dac4d0d1bd74c826cb5ea0e`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 478.0 | completed |
| Join Mei | 591.1 | completed |
| Join Ben | 340.7 | completed |
| Join Jia | 365.8 | completed |
| Join Sal | 298.2 | completed |
| Join Ali | 314.1 | completed |
| Join Rui | 301.3 | completed |
| Join Kai | 352.4 | completed |
| Join Tim | 345.8 | completed |
| Open TV picker | 375.8 | completed |
| TV game highlight moves | 387.0 | completed |
| TV game highlight moves | 389.1 | completed |
| TV game highlight moves | 354.2 | completed |
| TV game highlight moves | 366.1 | completed |
| TV expands game | 352.1 | completed |
| Change Job to 8. The Last Lorry | 372.9 | completed |
| Change Job to 8. The Last Lorry | 378.9 | completed |
| Change Job to 8. The Last Lorry | 381.3 | completed |
| Change Job to 8. The Last Lorry | 374.4 | completed |
| Change Job to 8. The Last Lorry | 374.5 | completed |
| Change Job to 8. The Last Lorry | 363.0 | completed |
| Change Job to 8. The Last Lorry | 365.7 | completed |
| Focus Teams | 366.1 | completed |
| TV Teams toggles | 347.6 | completed |
| Focus ○ Start | 372.4 | completed |
| Start selected game | 349.8 | completed |
| Start job | 372.6 | completed |
| Mei | 281.7 | joined |
| Ben | 121.3 | joined |
| Jia | 118.3 | joined |
| Sal | 118.2 | joined |
| Ali | 111.6 | joined |
| Rui | 108.4 | joined |
| Kai | 116.0 | joined |
| Tim | 111.4 | joined |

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
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Eight movers on the Last Lorry floor with the full timer. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The final receipt appears when the round timer expires. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
