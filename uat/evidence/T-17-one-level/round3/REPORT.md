# T-17-one-level UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-17-one-level --phones 8 --out round3`
Commit: `a405b58e4b5f22f69c9db44069f0518b25042e46`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1911.8 | completed |
| Solo level 1, tutorial skipped | 7051.4 | completed |
| Cook and serve chicken rice using the paired phone | 25096.8 | failed |

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-tv-solo-start.jpg](01-host-tv-solo-start.jpg) | | |
| ![02-phone1-phone-1-solo-start.jpg](02-phone1-phone-1-solo-start.jpg) | | |
| ![03-host-tv-plate-ready.jpg](03-host-tv-plate-ready.jpg) | | |
| ![04-phone1-phone-1-plate-ready.jpg](04-phone1-phone-1-plate-ready.jpg) | | |
| ![06-phone1-failure.png](06-phone1-failure.png) | | |
| ![05-host-failure.png](05-host-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
