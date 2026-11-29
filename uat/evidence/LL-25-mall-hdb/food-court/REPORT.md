# LL-25-mall-hdb UAT evidence

Status: **completed and visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The menu, departure, pickup and continuous movement recording were visually reviewed.

Command: `A paired mover walks from the loading floor into the selected moving job and collects its remote cargo.`
Commit: `b43ff3a2ced8837e9045dac81242958556a1fd9e`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1225.2 | completed |
| Join Mei | 361.7 | completed |
| Open TV picker | 147.9 | completed |
| TV game highlight moves | 176.0 | completed |
| TV game highlight moves | 167.3 | completed |
| TV game highlight moves | 178.1 | completed |
| TV game highlight moves | 181.1 | completed |
| TV expands game | 201.2 | completed |
| Change Job to 9. Last Orders at the Mall | 159.3 | completed |
| Change Job to 9. Last Orders at the Mall | 181.6 | completed |
| Change Job to 9. Last Orders at the Mall | 182.9 | completed |
| Change Job to 9. Last Orders at the Mall | 181.2 | completed |
| Change Job to 9. Last Orders at the Mall | 180.6 | completed |
| Change Job to 9. Last Orders at the Mall | 180.4 | completed |
| Change Job to 9. Last Orders at the Mall | 193.5 | completed |
| Change Job to 9. Last Orders at the Mall | 176.6 | completed |
| Focus ○ Start | 147.7 | completed |
| Focus ○ Start | 168.3 | completed |
| Start selected game | 168.8 | completed |
| Mei | 199.6 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
- Change Job to 9. Last Orders at the Mall: Change Job to 9. Last Orders at the Mall presses: 1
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
| ![01-host-selected-job.jpg](01-host-selected-job.jpg) | Ten distinct job cards and the requested selection. | Codex |
| ![02-host-loading-floor.jpg](02-host-loading-floor.jpg) | One connected mover beside the loading floor and lorry. | Codex |
| ![03-host-signature-pickup.jpg](03-host-signature-pickup.jpg) | The mover grips the dim sum steamers in the noodle kitchen. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The paired phone enters the selected job and grips its signature load. | Pass | [Walkthrough](walk.webm) · [Recorded path](walk.json) |
