# X-08-soak UAT evidence

Host browser: chrome 157.0.8103.80
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Phase-end/dispatch skips: {"count":16,"reasons":{"round completed before release":4,"different target at dispatch":12}}; rule rejections: {"count":6,"reasons":{"outside game layout":6}}; named refusals: {"closed":24}

Host input outcomes: {"applied":6957,"lost":0,"interrupted":0,"releasedAtRoundEnd":0,"reasons":{},"refusedNamed":24,"namedReasons":{"closed":24},"unacknowledged":0}

D-390: heap growth uses forced-GC picker boundaries after the complete all-games warm-up and last complete measured cycle; 30-second timer samples only assess gaps. All-games runs require two measured complete cycles; short runs remain diagnostic until 30 measured minutes. View timing inversions: 1; max inversion: 0.101806640625 ms (invalid above 50 ms).

Picker cycle heap series and least-squares slope: {"series":[{"elapsedMs":0,"bytes":30408412,"boundary":"baseline"},{"elapsedMs":510499.512291,"bytes":31035248,"boundary":"cycle-end"},{"elapsedMs":1035201.275708,"bytes":31132824,"boundary":"cycle-end"},{"elapsedMs":1529720.740375,"bytes":31249824,"boundary":"cycle-end"},{"elapsedMs":2027649.520625,"bytes":31340768,"boundary":"cycle-end"}],"bytesPerCycle":207928.8,"bytesPerMinute":24650.82398066649}

Top 30 host constructors by self-size growth (baseline to last cycle): []

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 6974 | 14.270263671875 | 48.513916015625 | 68.654052734375 |
| receiptMs | 1313 | 101.60009765625 | 116.099853515625 | 118.5 |
| clearMs | 6957 | 15.0869140625 | 33.144287109375 | 51.600341796875 |

Clamped input samples: 0 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 0; max inversion: 0 ms (D-388).

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --build development --host-browser chrome --out soak30q-1122`
Commit: `1d00c49a8f5b50c339f0c2356af8e138a4a79ed5`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1078.9 | completed |
| Join Soak 1 | 973.2 | completed |
| Join Soak 2 | 398.7 | completed |
| Join Soak 3 | 419.8 | completed |
| Join Soak 4 | 403.5 | completed |
| Join Soak 5 | 410.1 | completed |
| Join Soak 6 | 371.8 | completed |
| Join Soak 7 | 390.3 | completed |
| Join Soak 8 | 373.2 | completed |
| Soak 1 | 362.4 | joined |
| Soak 2 | 121.3 | joined |
| Soak 3 | 125.6 | joined |
| Soak 4 | 122.9 | joined |
| Soak 5 | 108.4 | joined |
| Soak 6 | 107.1 | joined |
| Soak 7 | 121.5 | joined |
| Soak 8 | 121.0 | joined |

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
| ![01-host-soak-host.jpg](01-host-soak-host.jpg) | | |
| ![02-phone1-soak-phone.jpg](02-phone1-soak-phone.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
