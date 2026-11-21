# X-08-soak

Memory gate: {"freePercent":73,"pressureLevel":1,"source":"memcheck.sh"}

View timing inversions: 0; max inversion: 0 ms (invalid above 50 ms).

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 0 | unknown | unknown | unknown |
| clearMs | 0 | unknown | unknown | unknown |

Clamped input samples: 0 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 0; max inversion: 0 ms (D-388).

Command: node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --build development --host-browser chrome --out cycle2-1122

Build: development

Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Observed negative input deltas clamp to zero latency; inversions above 50 ms invalidate input timing (D-388). This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.

Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[2.43994140625,2.873046875,3.5185546875],"contention":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":73,"pressureLevel":1,"source":"memcheck.sh"},"loadAverageEnd":[3.96923828125,3.4267578125,3.59423828125],"contentionEnd":"unknown (load average cannot establish a quiet machine)"}

| Budget | Result | Reason |
|---|---|---|
| PERF-001 | not assessed | D-385 development stability soak; frame budgets assessed separately in production |
| PERF-010 | not assessed | PERF-030 records every scripted press/release separately |
| PERF-012 | not assessed | PERF-030 stability soak does not assess visual feedback |
| PERF-030 | fail | 2 crash/error/disconnect events; no gameplay inputs recorded; phone view failed to converge within 1 second |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Browser identity and version: see perf.json (Chromium is not branded Chrome). No allocation measurement. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| browser | 8 | 13689 | 16.700000 | 18.600000 | 18.700000 | 166.600000 | — | — | 169.000000 |



Clock and resolution flags:
{"scenario":"X-08-soak","clockTickMs":0.09999990463256836,"timingResolution":{"framesMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"inputMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"longTasksMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
