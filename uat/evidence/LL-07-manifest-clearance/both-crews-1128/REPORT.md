# LL-07-manifest-clearance UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-07-manifest-clearance --phones 8 --timeout-min 5 --max-mb 12 --out both-crews-1128`
Commit: `0dc5e884bffdcd30ac473adb28cd169797476773`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1419.8 | completed |
| Join Mei | 334.3 | completed |
| Join Ben | 242.4 | completed |
| Join Jia | 227.9 | completed |
| Join Sal | 221.6 | completed |
| Join Ali | 222.5 | completed |
| Join Rui | 222.1 | completed |
| Join Kai | 223.7 | completed |
| Join Tim | 223.1 | completed |
| Open TV picker | 149.4 | completed |
| TV game highlight moves | 173.1 | completed |
| TV game highlight moves | 167.4 | completed |
| TV game highlight moves | 163.6 | completed |
| TV game highlight moves | 166.0 | completed |
| TV expands game | 201.7 | completed |
| Change Job to 8. The Last Lorry | 169.3 | completed |
| Change Job to 8. The Last Lorry | 179.0 | completed |
| Change Job to 8. The Last Lorry | 183.8 | completed |
| Change Job to 8. The Last Lorry | 176.3 | completed |
| Change Job to 8. The Last Lorry | 180.9 | completed |
| Change Job to 8. The Last Lorry | 183.7 | completed |
| Change Job to 8. The Last Lorry | 176.6 | completed |
| Focus Teams | 171.5 | completed |
| TV Teams toggles | 156.8 | completed |
| Focus ○ Start | 156.1 | completed |
| Start selected game | 190.2 | completed |
| Start job | 302.0 | completed |
| Mei | 184.3 | joined |
| Ben | 123.6 | joined |
| Jia | 107.5 | joined |
| Sal | 110.5 | joined |
| Ali | 109.7 | joined |
| Rui | 111.5 | joined |
| Kai | 112.2 | joined |
| Tim | 111.1 | joined |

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
| ![01-host-both-team-manifests-and-room-code.jpg](01-host-both-team-manifests-and-room-code.jpg) | The room code sits above the red tally. Both six-load lists, crew challenges, floors and timer are unobstructed. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The room-code chip clears both crews’ shipping manifests. | Pass | Eight paired phones, job 8, four versus four. Verified the visible rectangles and screenshot. |
