# A-12-music UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- A-12-music --phones 1 --out round3`
Commit: `994050ee3f66359ecc5e67e7f81e6f3634738ce9`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1683.6 | completed |
| Join Music | 475.6 | completed |
| Lobby plays A after TV unlock | 318.3 | completed |
| Music | 163.1 | joined |

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-01-lobby-A.jpg](01-host-01-lobby-A.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
