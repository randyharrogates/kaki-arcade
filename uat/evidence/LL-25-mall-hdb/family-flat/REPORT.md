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
| Create room through host page | 1387.1 | completed |
| Join Mei | 335.8 | completed |
| Open TV picker | 139.6 | completed |
| TV game highlight moves | 173.9 | completed |
| TV game highlight moves | 164.8 | completed |
| TV game highlight moves | 160.6 | completed |
| TV game highlight moves | 169.5 | completed |
| TV expands game | 206.0 | completed |
| Change Job to 10. Keys to the Flat | 164.3 | completed |
| Change Job to 10. Keys to the Flat | 184.0 | completed |
| Change Job to 10. Keys to the Flat | 179.3 | completed |
| Change Job to 10. Keys to the Flat | 178.3 | completed |
| Change Job to 10. Keys to the Flat | 178.1 | completed |
| Change Job to 10. Keys to the Flat | 184.0 | completed |
| Change Job to 10. Keys to the Flat | 179.2 | completed |
| Change Job to 10. Keys to the Flat | 175.2 | completed |
| Change Job to 10. Keys to the Flat | 177.8 | completed |
| Focus ○ Start | 154.4 | completed |
| Focus ○ Start | 186.8 | completed |
| Start selected game | 183.7 | completed |
| Mei | 181.5 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
- Change Job to 10. Keys to the Flat: Change Job to 10. Keys to the Flat presses: 1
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
| ![03-host-signature-pickup.jpg](03-host-signature-pickup.jpg) | The mover grips the family crockery chest in the bedroom. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The paired phone enters the selected job and grips its signature load. | Pass | [Walkthrough](walk.webm) · [Recorded path](walk.json) |
