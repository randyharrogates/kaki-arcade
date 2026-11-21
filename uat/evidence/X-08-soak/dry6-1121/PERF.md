# X-08-soak

Memory gate: {"freePercent":74,"pressureLevel":1,"source":"memcheck.sh"}

Input latency in milliseconds (diagnostic; PERF-010 is assessed on production builds (D-249, D-385)):

| Observation | Count | Median | p95 | Max |
|---|---:|---:|---:|---:|
| applyMs | 280 | 20.63232421875 | 61.49853515625 | 70.5302734375 |
| clearMs | 280 | 22.054931640625 | 45.418701171875 | 55.21240234375 |

Clamped input samples: 7 (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: 34; max inversion: 13.80078125 ms (D-388).

Command: node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry6-1121

Build: development

Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Observed negative input deltas clamp to zero latency; inversions above 50 ms invalidate input timing (D-388). This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.

Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[2.63427734375,4.142578125,4.2353515625],"contention":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":74,"pressureLevel":1,"source":"memcheck.sh"},"loadAverageEnd":[8.21435546875,5.69921875,4.83203125],"contentionEnd":"detected (one-minute load exceeds logical CPUs)"}

| Budget | Result | Reason |
|---|---|---|
| PERF-001 | not assessed | D-385 development stability soak; frame budgets assessed separately in production |
| PERF-010 | not assessed | PERF-030 records every scripted press/release separately |
| PERF-012 | not assessed | PERF-030 stability soak does not assess visual feedback |
| PERF-030 | insufficient samples | Requires 30 measured minutes after warm-up, all three complete games, eight observed phones and heap samples every 60 seconds |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Browser identity and version: see perf.json (Chromium is not branded Chrome). No allocation measurement. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| browser | 8 | 3266 | 33.400000 | 50.000000 | 50.100000 | 250.000000 | — | — | 248.000000 |



Clock and resolution flags:
{"scenario":"X-08-soak","clockTickMs":0.09999990463256836,"timingResolution":{"framesMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"inputMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"longTasksMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
