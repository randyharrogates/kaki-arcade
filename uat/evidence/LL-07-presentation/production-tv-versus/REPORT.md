# lift-stage8-versus UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc /private/tmp/kaki-lift-perf.mjs versus`
Commit: `0dc5e884bffdcd30ac473adb28cd169797476773`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 990.6 | completed |
| Join Mei | 546.6 | completed |
| Join Ben | 290.3 | completed |
| Join Jia | 300.4 | completed |
| Join Sal | 299.4 | completed |
| Join Ali | 313.3 | completed |
| Join Rui | 299.1 | completed |
| Join Kai | 332.1 | completed |
| Join Tim | 316.4 | completed |
| Open TV picker | 376.9 | completed |
| TV game highlight moves | 454.7 | completed |
| TV game highlight moves | 392.5 | completed |
| TV game highlight moves | 411.5 | completed |
| TV game highlight moves | 415.9 | completed |
| TV expands game | 370.3 | completed |
| Change Job to 8. The Last Lorry | 418.7 | completed |
| Change Job to 8. The Last Lorry | 419.9 | completed |
| Change Job to 8. The Last Lorry | 429.5 | completed |
| Change Job to 8. The Last Lorry | 422.6 | completed |
| Change Job to 8. The Last Lorry | 428.5 | completed |
| Change Job to 8. The Last Lorry | 421.6 | completed |
| Change Job to 8. The Last Lorry | 423.6 | completed |
| Focus Teams | 414.6 | completed |
| TV Teams toggles | 362.4 | completed |
| Focus ○ Start | 420.5 | completed |
| Start selected game | 358.8 | completed |
| Start four versus four | 377.4 | completed |
| Mei | 284.0 | joined |
| Ben | 131.4 | joined |
| Jia | 142.4 | joined |
| Sal | 135.6 | joined |
| Ali | 144.9 | joined |
| Rui | 130.2 | joined |
| Kai | 152.7 | joined |
| Tim | 129.9 | joined |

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
- Start four versus four: Start four versus four presses: 1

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
| ![01-host-full-crew-start.jpg](01-host-full-crew-start.jpg) | | |
| ![02-host-full-crew-end.jpg](02-host-full-crew-end.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
