# X-08-soak

Memory gate: {"freePercent":77,"pressureLevel":1,"source":"memcheck.sh"}

Command: node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry3-1121

Build: development

Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Ordering tolerates 2 ms and clamps only those small negative deltas. Larger inversions remain invalid. This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.

Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[1.53955078125,2.6142578125,3.4130859375],"contention":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":77,"pressureLevel":1,"source":"memcheck.sh"},"loadAverageEnd":[7.96533203125,4.736328125,4.14599609375],"contentionEnd":"unknown (load average cannot establish a quiet machine)"}

| Budget | Result | Reason |
|---|---|---|
| PERF-001 | not assessed | D-385 development stability soak; frame budgets assessed separately in production |
| PERF-010 | not assessed | PERF-030 records every scripted press/release separately |
| PERF-012 | not assessed | PERF-030 stability soak does not assess visual feedback |
| PERF-030 | fail | unacknowledged/late input or uncleared release |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Browser identity and version: see perf.json (Chromium is not branded Chrome). No allocation measurement. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| browser | 8 | 3148 | 33.400000 | 50.100000 | 66.700000 | 250.100000 | — | — | 241.000000 |



Clock and resolution flags:
{"scenario":"X-08-soak","clockTickMs":0.09999990463256836,"timingResolution":{"framesMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"inputMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"longTasksMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
