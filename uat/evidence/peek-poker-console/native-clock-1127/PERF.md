# peek-poker-console

Memory gate: {"freePercent":51,"pressureLevel":1,"source":"memcheck.sh"}

Command: node --expose-gc tools/perf/run.mjs peek-poker-console --phones 8 --build production --host-browser chrome --headed --out native-clock-1127

Build: production

Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Observed negative input deltas clamp to zero latency; inversions above 50 ms invalidate input timing (D-388). This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.

Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[4.2607421875,4.3486328125,4.4853515625],"contention":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":51,"pressureLevel":1,"source":"memcheck.sh"},"loadAverageEnd":[2.59033203125,3.44189453125,4.04931640625],"contentionEnd":"unknown (load average cannot establish a quiet machine)"}

| Budget | Result | Reason |
|---|---|---|
| PERF-001 | fail | p95 ≤16.7 ms; max ≤50 ms |
| PERF-010 | not assessed | Production builds assess frames only; timing hooks are development-only |
| PERF-012 | not assessed | Production builds assess frames only; timing hooks are development-only |
| PERF-030 | not assessed | Not a 30-minute session; no memory/stuck-input coverage |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Browser identity and version: see perf.json (Chromium is not branded Chrome). No allocation measurement. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| browser | 8 | 13118 | 16.700000 | 17.400000 | 17.600000 | 33.300000 | — | — | — |



Clock and resolution flags:
{"scenario":"peek-poker-console","clockTickMs":0.09999990463256836,"timingResolution":{"framesMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"inputMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"longTasksMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
