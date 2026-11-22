# X-08-soak

Memory gate: {"freePercent":67,"pressureLevel":1,"source":"memcheck.sh"}

Complete raw frame/slow-frame/long-task samples and soak observations/receipts/press logs: /var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-frames-SAe86w/raw.json.gz (gzip JSON, outside evidence budget). Preact debug mode: off.

Phase-end/dispatch skips: {"count":16,"reasons":{"round completed before release":4,"different target at dispatch":12}}; rule rejections: {"count":6,"reasons":{"outside game layout":6}}; named refusals: {"closed":24}

Host input outcomes: {"applied":6957,"lost":0,"interrupted":0,"releasedAtRoundEnd":0,"reasons":{},"refusedNamed":24,"namedReasons":{"closed":24},"unacknowledged":0}; released at round end (press/apply/release/end epochs): []

D-390: heap growth uses forced-GC picker boundaries after the complete all-games warm-up and last complete measured cycle; 30-second timer samples only assess gaps. All-games runs require two measured complete cycles; short runs remain diagnostic until 30 measured minutes. View timing inversions: 1; max inversion: 0.101806640625 ms (invalid above 50 ms).

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 6974 | 14.270263671875 | 48.513916015625 | 68.654052734375 |
| receiptMs | 1313 | 101.60009765625 | 116.099853515625 | 118.5 |
| clearMs | 6957 | 15.0869140625 | 33.144287109375 | 51.600341796875 |

Clamped input samples: 0 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 0; max inversion: 0 ms (D-388).

Picker cycle heap series and slope: {"series":[{"elapsedMs":0,"bytes":30408412,"boundary":"baseline"},{"elapsedMs":510499.512291,"bytes":31035248,"boundary":"cycle-end"},{"elapsedMs":1035201.275708,"bytes":31132824,"boundary":"cycle-end"},{"elapsedMs":1529720.740375,"bytes":31249824,"boundary":"cycle-end"},{"elapsedMs":2027649.520625,"bytes":31340768,"boundary":"cycle-end"}],"bytesPerCycle":207928.8,"bytesPerMinute":24650.82398066649}; top 30 constructor growth: []; snapshot diagnostics: ["Host heap snapshot (diagnostic, not evidence): /var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-first-measured-cycle-1795364254931.heapsnapshot","Host snapshot: /var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-first-measured-cycle-1795364254931.heapsnapshot (49355964 bytes); constructor analysis is offline","Host heap snapshot (diagnostic, not evidence): /var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-last-measured-cycle-1795365772083.heapsnapshot","Host snapshot: /var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-last-measured-cycle-1795365772083.heapsnapshot (49584344 bytes); constructor analysis is offline"]

Command: node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --build development --host-browser chrome --out soak30q-1122

Build: development

Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Observed negative input deltas clamp to zero latency; inversions above 50 ms invalidate input timing (D-388). This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.

Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[3.01416015625,3.32177734375,2.953125],"contention":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":67,"pressureLevel":1,"source":"memcheck.sh"},"loadAverageEnd":[2.1787109375,2.23828125,2.55859375],"contentionEnd":"unknown (load average cannot establish a quiet machine)"}

| Budget | Result | Reason |
|---|---|---|
| PERF-001 | not assessed | D-385 development stability soak; frame budgets assessed separately in production |
| PERF-010 | not assessed | PERF-030 records every scripted press/release separately |
| PERF-012 | not assessed | PERF-030 stability soak does not assess visual feedback |
| PERF-030 | pass | No crash; heap growth 3.0661121008226377% <10%; every observed press/release acknowledged or released at recorded round end within 250 ms; all eight phone views converged within 1 second |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Browser identity and version: see perf.json (Chromium is not branded Chrome). No allocation measurement. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| browser | 8 | 152511 | 16.700000 | 18.400000 | 18.600000 | 650.000000 | — | — | 169.000000 |



Clock and resolution flags:
{"scenario":"X-08-soak","clockTickMs":0.09999990463256836,"timingResolution":{"framesMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"inputMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"longTasksMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
