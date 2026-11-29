# LL-51-interactive-districts UAT evidence

Status: **passed**

Host browser: chrome 158.0.8127.37
Phone browser: chrome 158.0.8127.37

The integrator opened all three screenshots and the four-frame movement strip. The two crews had independent arena views and cargo manifests throughout.

Command: `Paired local main · two controllers · LL-51-interactive-districts`
Commit: `079a7bc225da9fdab47e47bf25bf0c62f72be106`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1020.0 | completed |
| Join Mei | 404.7 | completed |
| Join Ben | 275.5 | completed |
| Open TV picker | 147.5 | completed |
| TV game highlight moves | 171.1 | completed |
| TV game highlight moves | 166.4 | completed |
| TV game highlight moves | 160.2 | completed |
| TV game highlight moves | 166.9 | completed |
| TV expands game | 189.0 | completed |
| Focus Teams | 157.2 | completed |
| TV Teams toggles | 149.8 | completed |
| Focus ○ Start | 163.4 | completed |
| Start selected game | 164.3 | completed |
| Start job | 307.8 | completed |
| Mei | 202.4 | joined |
| Ben | 119.9 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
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
- 1 × host: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone1: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone2: Failed to load resource: the server responded with a status of 404 (Not Found)

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-laundry-dispatch-map.jpg](01-host-laundry-dispatch-map.jpg) | The guide names the crank, normal entrance and optional light freight. | Codex |
| ![02-host-laundry-line-in-use.jpg](02-host-laundry-line-in-use.jpg) | Red at the winch while Blue stays on the original loading floor. | Codex |
| ![08-host-laundry-dispatch-collected.jpg](08-host-laundry-dispatch-collected.jpg) | The Red crew’s +150 receipt is visible below both views. | Codex |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![07-strip-winding-the-hamper.jpg](07-strip-winding-the-hamper.jpg) | The carrier advances along the cable during the second crank stroke. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Walk from spawn, crank the line three times and sign at the receiver. Only Red gets +150; both regular manifests remain at zero. | Pass | Paired controller run and captures above. |
