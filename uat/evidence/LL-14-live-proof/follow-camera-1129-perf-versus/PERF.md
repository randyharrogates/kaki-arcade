# lift-lobby-versus

Memory gate: {"freePercent":62,"pressureLevel":1,"source":"memcheck.sh"}

Command: node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out follow-camera-1129-perf-versus

Build: production

Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Observed negative input deltas clamp to zero latency; inversions above 50 ms invalidate input timing (D-388). This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.

Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[6.482421875,3.83740234375,4.29833984375],"contention":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":62,"pressureLevel":1,"source":"memcheck.sh"},"loadAverageEnd":[2.86181640625,3.45361328125,4.00537109375],"contentionEnd":"unknown (load average cannot establish a quiet machine)"}

| Budget | Result | Reason |
|---|---|---|
| PERF-001 | not assessed | OS-reported display refresh rate unknown; requires 60 Hz |
| PERF-010 | not assessed | Measures host frames during eight-player movement. |
| PERF-012 | not assessed | Production builds assess frames only; timing hooks are development-only |
| PERF-030 | not assessed | Not a 30-minute session; no memory/stuck-input coverage |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Browser identity and version: see perf.json (Chromium is not branded Chrome). No allocation measurement. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| browser | 8 | 16197 | 16.700000 | 18.200000 | 18.600000 | 18.800000 | — | — | — |



Clock and resolution flags:
{"scenario":"lift-lobby-versus","clockTickMs":0.09999999962747097,"timingResolution":{"framesMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"inputMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"longTasksMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
