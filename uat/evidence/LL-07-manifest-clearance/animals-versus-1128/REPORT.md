# LL-07-manifest-clearance UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- LL-07-manifest-clearance --phones 8 --timeout-min 6 --max-mb 18 --out animals-versus-1128`
Commit: `c8bf84441be97390cc55240e1b0ce3d91e3fb299`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1427.2 | completed |
| Join Mei | 392.3 | completed |
| Join Ben | 241.9 | completed |
| Join Jia | 222.3 | completed |
| Join Sal | 225.3 | completed |
| Join Ali | 220.7 | completed |
| Join Rui | 223.7 | completed |
| Join Kai | 222.6 | completed |
| Join Tim | 223.1 | completed |
| Open TV picker | 144.4 | completed |
| TV game highlight moves | 173.0 | completed |
| TV game highlight moves | 163.9 | completed |
| TV game highlight moves | 164.1 | completed |
| TV game highlight moves | 178.6 | completed |
| TV expands game | 214.1 | completed |
| Change Job to 8. The Last Lorry | 163.5 | completed |
| Change Job to 8. The Last Lorry | 166.8 | completed |
| Change Job to 8. The Last Lorry | 181.3 | completed |
| Change Job to 8. The Last Lorry | 179.2 | completed |
| Change Job to 8. The Last Lorry | 181.8 | completed |
| Change Job to 8. The Last Lorry | 180.0 | completed |
| Change Job to 8. The Last Lorry | 179.2 | completed |
| Focus Teams | 174.4 | completed |
| TV Teams toggles | 136.8 | completed |
| Focus ○ Start | 161.4 | completed |
| Start selected game | 188.5 | completed |
| Start job | 298.2 | completed |
| Mei | 240.2 | joined |
| Ben | 118.3 | joined |
| Jia | 107.1 | joined |
| Sal | 114.3 | joined |
| Ali | 109.1 | joined |
| Rui | 108.3 | joined |
| Kai | 109.3 | joined |
| Tim | 109.7 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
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
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-crew-on-tv.jpg](01-host-crew-on-tv.jpg) | Eight portraits appear. The header overlap was subsequently corrected. | Codex |
| ![02-phone1-crew-on-phone.jpg](02-phone1-crew-on-phone.jpg) | Eight labelled choices appear on the phone. | Codex |
| ![03-host-both-team-manifests-and-room-code.jpg](03-host-both-team-manifests-and-room-code.jpg) | Both crews are in the Last Lorry loading yard with separate manifests and a shared clock. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
