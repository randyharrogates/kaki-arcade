# C-09-game-picker UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- C-09-game-picker --phones 2 --out c32-round2`
Commit: `a30cc9becd618bdc7ed30a591cafb0209866901a`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1866.0 | completed |
| Join Cloud Noodle | 505.3 | completed |
| Join Pebble Puff | 334.6 | completed |
| Real leader and watcher follow focus, expand, collapse and start | 889.4 | failed |

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-real-picker.jpg](01-host-real-picker.jpg) | host real picker | |
| ![02-phone1-real-picker.jpg](02-phone1-real-picker.jpg) | phone1 real picker | |
| ![03-phone2-real-picker.jpg](03-phone2-real-picker.jpg) | phone2 real picker | |
| ![04-host-failure.png](04-host-failure.png) | host failure | |
| ![06-phone2-failure.png](06-phone2-failure.png) | phone2 failure | |
| ![05-phone1-failure.png](05-phone1-failure.png) | phone1 failure | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
