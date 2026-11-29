# LL-43-dispatch-gallery UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-43-dispatch-gallery --phones 1 --out tote-downstairs`
Commit: `3924562440e9d11f4b49b091a10b57dd241bfe41`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1389.4 | completed |
| Join Mei | 334.0 | completed |
| Open TV picker | 141.5 | completed |
| TV game highlight moves | 173.6 | completed |
| TV game highlight moves | 162.0 | completed |
| TV game highlight moves | 169.9 | completed |
| TV game highlight moves | 177.4 | completed |
| TV expands game | 199.0 | completed |
| Change Job to 3. Lift Lobby Jam | 162.3 | completed |
| Change Job to 3. Lift Lobby Jam | 186.4 | completed |
| Focus ○ Start | 184.4 | completed |
| Focus ○ Start | 176.0 | completed |
| Start selected game | 174.7 | completed |
| Mei | 186.7 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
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
| ![01-host-tote-on-dispatch-gallery.jpg](01-host-tote-on-dispatch-gallery.jpg) | | |
| ![02-host-tote-back-on-ground-floor.jpg](02-host-tote-back-on-ground-floor.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
