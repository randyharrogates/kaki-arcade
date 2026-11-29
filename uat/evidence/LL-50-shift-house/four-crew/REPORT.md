# LL-50-shift-house UAT evidence

Status: **passed**

Host browser: chrome 158.0.8127.37
Phone browser: chrome 158.0.8127.37

The integrator inspected all four captures. The revised crew silhouettes, phone controls, cargo icons and four independent views were legible at the recorded viewport sizes.

Command: `Paired local main · four controllers · Shift House`
Commit: `1e4f53d7acf59ae97efefc9c0003bc6d0f44254d`
Viewports: 1280×720, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 935.7 | completed |
| Join Mei | 376.7 | completed |
| Join Ben | 263.6 | completed |
| Join Jia | 274.8 | completed |
| Join Sal | 277.2 | completed |
| Open TV picker | 141.3 | completed |
| TV game highlight moves | 172.9 | completed |
| TV game highlight moves | 163.6 | completed |
| TV game highlight moves | 166.9 | completed |
| TV game highlight moves | 167.1 | completed |
| TV expands game | 195.5 | completed |
| Focus Teams | 151.9 | completed |
| TV Teams toggles | 143.6 | completed |
| Focus Crew count | 151.2 | completed |
| Change Crew count to 4 crews | 182.0 | completed |
| Focus ○ Start | 169.4 | completed |
| Focus ○ Start | 181.3 | completed |
| Start selected game | 182.3 | completed |
| Start job | 270.7 | completed |
| Mei | 192.4 | joined |
| Ben | 108.3 | joined |
| Jia | 114.7 | joined |
| Sal | 116.7 | joined |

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

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
- 2 × host: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone1: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone2: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone3: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone4: Failed to load resource: the server responded with a status of 404 (Not Found)

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-crew-on-tv.jpg](01-host-crew-on-tv.jpg) | Eight roster portraits and four crew markers | Codex |
| ![02-phone1-crew-on-phone.jpg](02-phone1-crew-on-phone.jpg) | Phone selection and confirmation control | Codex |
| ![03-host-four-live-rooms.jpg](03-host-four-live-rooms.jpg) | Four live rooms and matching cargo manifests | Codex |
| ![04-host-green-crew-delivered.jpg](04-host-green-crew-delivered.jpg) | Green delivered its carton and three crews still show zero | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Landing and picker show Shift House, four movers claim a seat and Green alone scores 100. | Pass | Four paired controllers and the captures above. |
