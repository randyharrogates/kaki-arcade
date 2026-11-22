# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry2-1121`
Commit: `2bb3d2c1c9682057ba32d9e23a68afa0bf14dcc2`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1358.6 | completed |
| Join Soak 1 | 239.9 | completed |
| Join Soak 2 | 239.8 | completed |
| Join Soak 3 | 254.5 | completed |
| Join Soak 4 | 220.4 | completed |
| Join Soak 5 | 219.1 | completed |
| Join Soak 6 | 222.1 | completed |
| Join Soak 7 | 225.6 | completed |
| Join Soak 8 | 240.4 | completed |
| Soak 1 | 118.3 | joined |
| Soak 2 | 123.6 | joined |
| Soak 3 | 116.2 | joined |
| Soak 4 | 107.2 | joined |
| Soak 5 | 104.3 | joined |
| Soak 6 | 106.9 | joined |
| Soak 7 | 107.5 | joined |
| Soak 8 | 122.8 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-soak-failed-host.jpg](01-host-soak-failed-host.jpg) | | |
| ![02-phone1-soak-failed-phone-1.jpg](02-phone1-soak-failed-phone-1.jpg) | | |
| ![03-phone2-soak-failed-phone-2.jpg](03-phone2-soak-failed-phone-2.jpg) | | |
| ![04-phone3-soak-failed-phone-3.jpg](04-phone3-soak-failed-phone-3.jpg) | | |
| ![05-phone4-soak-failed-phone-4.jpg](05-phone4-soak-failed-phone-4.jpg) | | |
| ![06-phone5-soak-failed-phone-5.jpg](06-phone5-soak-failed-phone-5.jpg) | | |
| ![07-phone6-soak-failed-phone-6.jpg](07-phone6-soak-failed-phone-6.jpg) | | |
| ![08-phone7-soak-failed-phone-7.jpg](08-phone7-soak-failed-phone-7.jpg) | | |
| ![09-phone8-soak-failed-phone-8.jpg](09-phone8-soak-failed-phone-8.jpg) | | |
| ![10-host-soak-host.jpg](10-host-soak-host.jpg) | | |
| ![11-phone1-soak-phone.jpg](11-phone1-soak-phone.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
