# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless`
Commit: `d5e08ac7d358e07e86801e4d039438a79f78bb75`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1362.7 | completed |
| Join Soak 1 | 246.3 | completed |
| Join Soak 2 | 239.3 | completed |
| Join Soak 3 | 257.2 | completed |
| Join Soak 4 | 243.5 | completed |
| Join Soak 5 | 242.5 | completed |
| Join Soak 6 | 221.1 | completed |
| Join Soak 7 | 239.1 | completed |
| Join Soak 8 | 219.4 | completed |
| Soak 1 | 115.6 | joined |
| Soak 2 | 121.7 | joined |
| Soak 3 | 120.0 | joined |
| Soak 4 | 118.8 | joined |
| Soak 5 | 120.9 | joined |
| Soak 6 | 105.5 | joined |
| Soak 7 | 121.7 | joined |
| Soak 8 | 104.4 | joined |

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
