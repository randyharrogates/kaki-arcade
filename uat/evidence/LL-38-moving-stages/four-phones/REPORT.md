# LL-33-four-crews UAT evidence

Status: **passed**

Host browser: chrome 158.0.8127.37
Phone browser: chrome 158.0.8127.37

Four controller browser contexts joined the running local main server. The integrator inspected all four captures.

Command: `Paired local main · four controllers · LL-33-four-crews`
Commit: `08ebf0570a55d1dc9ba312ce841acde6185e6c91`
Viewports: 1280×720, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 979.0 | completed |
| Join Mei | 349.2 | completed |
| Join Ben | 274.5 | completed |
| Join Jia | 269.6 | completed |
| Join Sal | 282.3 | completed |
| Open TV picker | 137.9 | completed |
| TV game highlight moves | 168.5 | completed |
| TV game highlight moves | 164.9 | completed |
| TV game highlight moves | 167.1 | completed |
| TV game highlight moves | 180.4 | completed |
| TV expands game | 216.0 | completed |
| Focus Teams | 173.5 | completed |
| TV Teams toggles | 151.2 | completed |
| Focus Crew count | 162.4 | completed |
| Change Crew count to 4 crews | 175.8 | completed |
| Focus ○ Start | 165.9 | completed |
| Focus ○ Start | 163.9 | completed |
| Start selected game | 167.9 | completed |
| Start job | 315.6 | completed |
| Mei | 177.4 | joined |
| Ben | 117.8 | joined |
| Jia | 118.3 | joined |
| Sal | 123.9 | joined |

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
- 1 × host: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone1: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone2: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone3: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone4: Failed to load resource: the server responded with a status of 404 (Not Found)

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-crew-on-tv.jpg](01-host-crew-on-tv.jpg) | Four seat choices on the TV | Codex |
| ![02-phone1-crew-on-phone.jpg](02-phone1-crew-on-phone.jpg) | Paired phone showing its mover choice | Codex |
| ![03-host-four-live-rooms.jpg](03-host-four-live-rooms.jpg) | Four separate live views | Codex |
| ![04-host-green-crew-delivered.jpg](04-host-green-crew-delivered.jpg) | Green delivered one carton while the other tallies remained zero | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Four controllers start a four-crew job and score independently | Pass | Screens 03 and 04 |
