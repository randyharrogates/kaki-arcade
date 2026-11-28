# LL-20-job-board UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `Pair two controllers, select all eight stages and open the last job from setup.`
Commit: `bd2b04f0b966d9c4df8173914947cb4e029e7f20`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1398.3 | completed |
| Join Mei | 312.6 | completed |
| Join Ben | 222.8 | completed |
| Open TV picker | 154.9 | completed |
| TV game highlight moves | 173.7 | completed |
| TV game highlight moves | 166.3 | completed |
| TV game highlight moves | 181.2 | completed |
| TV game highlight moves | 179.0 | completed |
| TV expands game | 181.7 | completed |
| Change Job to 2. Shophouse Shuffle | 159.8 | completed |
| Change Job to 3. Lift Lobby Jam | 180.4 | completed |
| Change Job to 4. Pasar Packdown | 166.0 | completed |
| Change Job to 5. Office Hours | 152.9 | completed |
| Change Job to 6. Wedding Clear-Out | 174.6 | completed |
| Change Job to 7. Rain at the Depot | 172.5 | completed |
| Change Job to 8. The Last Lorry | 171.1 | completed |
| Focus ○ Start | 163.5 | completed |
| Focus ○ Start | 179.8 | completed |
| Start selected game | 187.9 | completed |
| Menu acknowledgement | 40.9 | completed |
| Change Job to 3. Lift Lobby Jam | 194.8 | completed |
| Change Job to 3. Lift Lobby Jam | 176.3 | completed |
| Change Job to 3. Lift Lobby Jam | 182.3 | completed |
| Change Job to 3. Lift Lobby Jam | 176.1 | completed |
| Change Job to 3. Lift Lobby Jam | 183.5 | completed |
| Focus ○ Start | 166.7 | completed |
| Focus ○ Start | 181.6 | completed |
| Start selected game | 171.0 | completed |
| Mei | 168.9 | joined |
| Ben | 110.5 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 2. Shophouse Shuffle: Change Job to 2. Shophouse Shuffle presses: 1
- Change Job to 3. Lift Lobby Jam: Change Job to 3. Lift Lobby Jam presses: 1
- Change Job to 4. Pasar Packdown: Change Job to 4. Pasar Packdown presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 6. Wedding Clear-Out: Change Job to 6. Wedding Clear-Out presses: 1
- Change Job to 7. Rain at the Depot: Change Job to 7. Rain at the Depot presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Change Job to 3. Lift Lobby Jam: Change Job to 3. Lift Lobby Jam presses: 1
- Change Job to 3. Lift Lobby Jam: Change Job to 3. Lift Lobby Jam presses: 1
- Change Job to 3. Lift Lobby Jam: Change Job to 3. Lift Lobby Jam presses: 1
- Change Job to 3. Lift Lobby Jam: Change Job to 3. Lift Lobby Jam presses: 1
- Change Job to 3. Lift Lobby Jam: Change Job to 3. Lift Lobby Jam presses: 1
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
| ![01-host-eight-jobs-on-tv.jpg](01-host-eight-jobs-on-tv.jpg) | All eight named job photos fit on the TV. | Codex |
| ![02-host-pasar-packdown-selected.jpg](02-host-pasar-packdown-selected.jpg) | The fourth card and Job row show Pasar Packdown. | Codex |
| ![03-host-last-lorry-selected-720p.jpg](03-host-last-lorry-selected-720p.jpg) | The Last Lorry is highlighted with all eight names visible at 720p. | Codex |
| ![04-host-last-lorry-live.jpg](04-host-last-lorry-live.jpg) | The two movers enter the mixed-use block in job eight. | Codex |
| ![05-host-lift-lobby-jam-live.jpg](05-host-lift-lobby-jam-live.jpg) | The same players return to setup and start job three at the lift landing. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Select all eight jobs and start different stages from the same room | Pass | Five reviewed captures and recorded phone inputs |
