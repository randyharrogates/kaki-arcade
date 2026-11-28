# C-29-rejoin-seat UAT evidence

Status: **passed · visually reviewed**

Host browser: chromium 156.0.8078.4
Phone browser: webkit 27.2

Codex reviewed all nine screenshots. The real host and browser controllers completed the paired recovery scenario.

Command: `node tools/uat/run.mjs -- C-29-rejoin-seat --phones 3 --out shared-recovery-webkit-1128 --phone-browser webkit`
Commit: `eb6ebf045c44e1d3f86b737b16a2ff5c5004201d`
Viewports: 1920×1080, 1280×720, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 915.3 | completed |
| Join Mei | 2127.6 | completed |
| Join Randy | 402.7 | completed |
| Join Cloud | 418.1 | completed |
| Open TV picker | 141.5 | completed |
| TV game highlight moves | 126.1 | completed |
| TV game highlight moves | 134.0 | completed |
| TV expands game | 191.2 | completed |
| Focus ○ Start | 131.3 | completed |
| Focus ○ Start | 124.2 | completed |
| Focus ○ Start | 125.4 | completed |
| Focus ○ Start | 134.4 | completed |
| Focus ○ Start | 126.6 | completed |
| Start selected game | 170.0 | completed |
| Mei | 1338.7 | joined |
| Randy | 104.5 | joined |
| Cloud | 116.0 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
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
| ![01-host-continues-with-one-controller.jpg](01-host-continues-with-one-controller.jpg) | The question advances while only one phone remains. | Codex |
| ![02-host-room-qr-1920.jpg](02-host-room-qr-1920.jpg) | The unattended TV shows the same room QR and code at 1080p. | Codex |
| ![03-host-room-qr-1280.jpg](03-host-room-qr-1280.jpg) | The room recovery card fits at 720p. | Codex |
| ![04-page-same-seat-1.jpg](04-page-same-seat-1.jpg) | Mei returned to seat one. | Codex |
| ![05-page-same-seat-2.jpg](05-page-same-seat-2.jpg) | Randy returned to seat two with the earned score. | Codex |
| ![06-page-same-seat-3.jpg](06-page-same-seat-3.jpg) | Cloud returned to seat three. | Codex |
| ![07-phone4-offline-seat-choice.jpg](07-phone4-offline-seat-choice.jpg) | A fresh browser can claim only the disconnected seat. | Codex |
| ![08-host-manual-pause-destinations.jpg](08-host-manual-pause-destinations.jpg) | The pause menu offers Resume, Back to game setup and Quit to picker. | Codex |
| ![09-host-same-game-setup.jpg](09-host-same-game-setup.jpg) | All three seats remain in the original room on Rabakz setup. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Three independent browser profiles returned to their own seats, preserved the earned score and navigated back to the same game | Pass | Captures above and run.json |
