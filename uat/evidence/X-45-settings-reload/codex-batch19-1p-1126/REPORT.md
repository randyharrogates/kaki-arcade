# X-45-settings-reload UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Visual review complete. Both screenshots show Full detail, 60% Music and 65% Effects. The leader changed the settings with the phone and the same room restored them after a real TV reload. The phone storage comparison passed.

Command: `node tools/uat/run.mjs X-45-settings-reload --production --phones 1 --timeout-min 5 --max-mb 12 --out codex-batch19-1p-1126`
Commit: `73a8ec0b1f960707d5a4db62949c40432166e11b`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 973.9 | completed |
| Join Cloud Noodle | 370.7 | completed |
| Choose Full detail | 172.1 | completed |
| Select Music | 169.7 | completed |
| Raise Music to 60% | 186.9 | completed |
| Select Effects | 176.4 | completed |
| Lower Effects to 65% | 183.1 | completed |
| Edit all three TV preferences using the leader phone | 1428.3 | completed |
| Restore the same room and all three preferences from host storage | 1654.7 | completed |
| Cloud Noodle | 251.8 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Choose Full detail: Choose Full detail presses: 1
- Select Music: Select Music presses: 1
- Raise Music to 60%: Raise Music to 60% presses: 1
- Select Effects: Select Effects presses: 1
- Lower Effects to 65%: Lower Effects to 65% presses: 1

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
| ![01-host-changed-host-preferences.jpg](01-host-changed-host-preferences.jpg) | | |
| ![02-host-restored-host-preferences.jpg](02-host-restored-host-preferences.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Host-local preferences survive reload | Pass | Both TV stills match and the host record and phone storage checks passed before and after reload. |
