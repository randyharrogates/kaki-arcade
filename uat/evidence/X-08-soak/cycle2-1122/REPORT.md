# X-08-soak UAT evidence

Host browser: chrome 157.0.8103.80
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

View timing inversions: 0; max inversion: 0 ms (invalid above 50 ms).

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 0 | unknown | unknown | unknown |
| clearMs | 0 | unknown | unknown | unknown |

Clamped input samples: 0 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 0; max inversion: 0 ms (D-388).

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --build development --host-browser chrome --out cycle2-1122`
Commit: `d1cda441370de871d2817689f50a0c95fe181d8b`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1037.2 | completed |
| Join Soak 1 | 657.1 | completed |
| Join Soak 2 | 367.6 | completed |
| Join Soak 3 | 346.1 | completed |
| Join Soak 4 | 348.0 | completed |
| Join Soak 5 | 378.2 | completed |
| Join Soak 6 | 363.7 | completed |
| Join Soak 7 | 344.4 | completed |
| Join Soak 8 | 364.2 | completed |
| Soak 1 | 203.3 | joined |
| Soak 2 | 114.8 | joined |
| Soak 3 | 115.7 | joined |
| Soak 4 | 115.9 | joined |
| Soak 5 | 123.6 | joined |
| Soak 6 | 123.8 | joined |
| Soak 7 | 109.1 | joined |
| Soak 8 | 123.8 | joined |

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
