# X-08-soak UAT evidence

Host browser: chrome 157.0.8103.80
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

View timing inversions: 152; max inversion: 918.09619140625 ms (invalid above 50 ms).

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 1026 | 32.6611328125 | 65.001220703125 | 68.61572265625 |
| clearMs | 1026 | 30.717529296875 | 49.030029296875 | 56.33203125 |

Clamped input samples: 0 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 0; max inversion: 0 ms (D-388).

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --build development --host-browser chrome --out cycle-1122`
Commit: `47fedfe3969cd481ef6dc775b72f010474b7423d`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1048.7 | completed |
| Join Soak 1 | 771.4 | completed |
| Join Soak 2 | 353.6 | completed |
| Join Soak 3 | 378.2 | completed |
| Join Soak 4 | 346.8 | completed |
| Join Soak 5 | 361.5 | completed |
| Join Soak 6 | 379.5 | completed |
| Join Soak 7 | 364.0 | completed |
| Join Soak 8 | 380.9 | completed |
| Soak 1 | 265.2 | joined |
| Soak 2 | 111.5 | joined |
| Soak 3 | 108.2 | joined |
| Soak 4 | 113.9 | joined |
| Soak 5 | 112.3 | joined |
| Soak 6 | 120.2 | joined |
| Soak 7 | 114.8 | joined |
| Soak 8 | 115.6 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
- 1 × host: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone1: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone2: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone3: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone4: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone5: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone6: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone7: Failed to load resource: the server responded with a status of 404 (Not Found)
- 1 × phone8: Failed to load resource: the server responded with a status of 404 (Not Found)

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
