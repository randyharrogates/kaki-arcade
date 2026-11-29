# LL-21-neighbourhood-plans UAT evidence

Status: **completed and visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The gameplay captures were visually reviewed against the acceptance statements below.

Command: `A paired mover walks from the loading floor into the expanded Office Hours and collects its remote cargo.`
Commit: `1254d744a6b1dd5f2baa07203a1d10475f77ec01`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1148.2 | completed |
| Join Mei | 388.8 | completed |
| Open TV picker | 148.0 | completed |
| TV game highlight moves | 172.6 | completed |
| TV game highlight moves | 164.5 | completed |
| TV game highlight moves | 166.3 | completed |
| TV game highlight moves | 179.2 | completed |
| TV expands game | 188.7 | completed |
| Change Job to 5. Office Hours | 172.5 | completed |
| Change Job to 5. Office Hours | 178.3 | completed |
| Change Job to 5. Office Hours | 183.7 | completed |
| Change Job to 5. Office Hours | 177.0 | completed |
| Focus ○ Start | 158.5 | completed |
| Focus ○ Start | 180.4 | completed |
| Start selected game | 175.2 | completed |
| Mei | 230.2 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
- Change Job to 5. Office Hours: Change Job to 5. Office Hours presses: 1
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
| ![01-host-office-job-photo.jpg](01-host-office-job-photo.jpg) | All eight venue photos and the selected Office Hours job. | Codex |
| ![02-host-office-overview.jpg](02-host-office-overview.jpg) | Office dispatch, its glass partitions, the print wing and the lorry. | Codex |
| ![03-host-inside-office-wing.jpg](03-host-inside-office-wing.jpg) | Mei holding the print cassette in the purple production studio beside the gallery. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| A paired mover can travel from dispatch through the connecting rooms and grip the print cassette. | Pass | [Continuous play](office-walk.webm) · [Route and cargo](walk.json) |
