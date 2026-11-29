# LL-33-four-crews UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-33-four-crews --phones 8 --out furnished-pairs-nov29`
Commit: `16501ffbabd1971e8e3eef7aaa08a36cb330f563`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 2048.5 | completed |
| Join Mei | 480.6 | completed |
| Join Ben | 321.4 | completed |
| Join Jia | 347.4 | completed |
| Join Sal | 370.9 | completed |
| Join Ali | 327.8 | completed |
| Join Rui | 335.5 | completed |
| Join Kai | 329.1 | completed |
| Join Tim | 313.1 | completed |
| Open TV picker | 176.1 | completed |
| TV game highlight moves | 190.2 | completed |
| TV game highlight moves | 175.9 | completed |
| TV game highlight moves | 165.7 | completed |
| TV game highlight moves | 178.0 | completed |
| TV expands game | 187.5 | completed |
| Focus Teams | 154.6 | completed |
| TV Teams toggles | 140.3 | completed |
| Focus Crew count | 157.2 | completed |
| Change Crew count to 4 crews | 181.1 | completed |
| Focus ○ Start | 170.7 | completed |
| Focus ○ Start | 180.9 | completed |
| Start selected game | 192.0 | completed |
| Start job | 297.7 | completed |
| Advance to four crew results | 144.0 | completed |
| Mei | 239.6 | joined |
| Ben | 119.8 | joined |
| Jia | 119.6 | joined |
| Sal | 116.3 | joined |
| Ali | 126.8 | joined |
| Rui | 123.3 | joined |
| Kai | 124.9 | joined |
| Tim | 127.1 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus Crew count: Focus Crew count presses: 1
- Change Crew count to 4 crews: Change Crew count to 4 crews presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Start job: Start job presses: 1
- Advance to four crew results: Advance to four crew results presses: 1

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
| ![01-host-crew-on-tv.jpg](01-host-crew-on-tv.jpg) | | |
| ![02-phone1-crew-on-phone.jpg](02-phone1-crew-on-phone.jpg) | | |
| ![03-host-four-live-rooms.jpg](03-host-four-live-rooms.jpg) | | |
| ![04-host-green-crew-delivered.jpg](04-host-green-crew-delivered.jpg) | | |
| ![05-host-four-receipts.jpg](05-host-four-receipts.jpg) | | |
| ![06-host-four-receipts-720p.jpg](06-host-four-receipts-720p.jpg) | | |
| ![07-host-four-team-results.jpg](07-host-four-team-results.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
