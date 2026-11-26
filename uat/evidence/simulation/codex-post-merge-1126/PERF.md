# installed-games

Memory gate: {"freePercent":58,"pressureLevel":1,"source":"memcheck.sh"}

Command: node --expose-gc tools/perf/run.mjs --slice simulation --out codex-post-merge-1126

PERF-040: at least 10000 eight-player step samples across complete seeded matches (about 100 upper-tail observations for p99); 1/4 players diagnostic.

Warm-up: one full unmeasured pass before each timing run. Wok Kaki round length is conformance scaffolding until T-05.

Fixed 60 Hz; successive assessment seeds from 808 (recorded per game); default game settings, seeded bots, full match until isOver (safety cap 216000 steps). Module defaults may not be the heaviest level. Rabakz uses a synthetic default-length bank.

Step timing covers only GameModule.step. Driver timing and allocation include bots, input buffer, driveStep, layout checks, public views and harness bookkeeping. Timings are accelerated CPU runs, not real-time display frames.

Allocation: V8 statistical heap sampling includes collected objects in a separate deterministic run. Approximate 95% relative sampling error is 1.96/sqrt(N); systematic error is unknown. No exact allocation counter exists here. Node GC pauses do not prove browser GC behaviour.

Machine: {"platform":"darwin","release":"27.0.0","cpu":"Apple M3","cores":8,"totalMemoryBytes":17179869184,"node":"v24.21.0","loadAverageStart":[2.50537109375,4.69091796875,8.74267578125],"contention":"unknown (load average cannot establish a quiet machine)","loadAverageEnd":[2.544921875,4.66259765625,8.708984375],"contentionEnd":"unknown (load average cannot establish a quiet machine)","memoryGate":{"freePercent":58,"pressureLevel":1,"source":"memcheck.sh"},"runtime":"Node accelerated simulation","browser":null,"browserVersion":null,"headed":false,"viewport":null,"deviceScaleFactor":null}

| Budget | Result | Reason |
|---|---|---|
| PERF-040 (peek-poker) | pass | 17,420 steps over 2 matches; p95 0.00025 ms ≤ 1.67; p99 0.000958 ms ≤ 3.34 |
| PERF-040 (rabakz) | pass | 11,141 steps over 4 matches; p95 0.00025 ms ≤ 1.67; p99 0.00242 ms ≤ 3.34 |
| PERF-040 (tabao-rush) | pass | 12,601 steps over 1 match; p95 0.0147 ms ≤ 1.67; p99 0.0228 ms ≤ 3.34 |
| PERF-001 | not assessed | Node simulation is not browser rendering, touch delay or a 30-minute session; allocation and GC remain diagnostic |
| PERF-010 | not assessed | Node simulation is not browser rendering, touch delay or a 30-minute session; allocation and GC remain diagnostic |
| PERF-012 | not assessed | Node simulation is not browser rendering, touch delay or a 30-minute session; allocation and GC remain diagnostic |
| PERF-030 | not assessed | Node simulation is not browser rendering, touch delay or a 30-minute session; allocation and GC remain diagnostic |

Time in milliseconds. Statistics below four measured clock ticks are below resolution; see clockTickMs and timingResolution in perf.json. Allocation includes the bot/driver harness. See perf.json for driver timings, sampling error, scenario length, raw browser samples and input-delay percentiles.

| Game | Players | Samples (first match) | Median | p95 | p99 | Max | B/step | Game B/step | Max GC / long task |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| peek-poker | 1 | 8509 | 0.000083 | 0.000125 | 0.000416 | 0.047083 | 14872.176754 | 2954.239511 | 0.091083 |
| peek-poker | 4 | 8577 | 0.000042 | 0.000125 | 0.000875 | 0.028709 | 44924.623528 | 5963.442696 | 0.339792 |
| peek-poker | 8 | 8753 | 0.000042 | 0.000250 | 0.001042 | 0.043125 | 88021.379641 | 66851.981264 | 0.115042 |
| rabakz | 1 | 2692 | 0.000084 | 0.000125 | 0.000625 | 0.017334 | 15338.942051 | 9218.811293 | 0.129584 |
| rabakz | 4 | 2768 | 0.000125 | 0.000250 | 0.001708 | 0.011042 | 43650.271676 | 31462.921965 | 0.121667 |
| rabakz | 8 | 2799 | 0.000083 | 0.000292 | 0.002500 | 0.024167 | 83187.832797 | 63483.221150 | 0.126125 |
| tabao-rush | 1 | 12601 | 0.001667 | 0.003458 | 0.006167 | 0.103750 | 37572.433299 | 33983.081978 | 0.218792 |
| tabao-rush | 4 | 12601 | 0.003167 | 0.006166 | 0.010792 | 0.140500 | 56364.677724 | 44002.821998 | 0.158500 |
| tabao-rush | 8 | 12601 | 0.006792 | 0.014709 | 0.022834 | 0.197750 | 80454.026188 | 56865.983970 | 0.187875 |



PERF-040 assessment samples (milliseconds):

| Game | Matches | Seeds | Samples | Median | p95 | p99 | Max |
|---|---:|---|---:|---:|---:|---:|---:|
| peek-poker | 2 | 808, 809 | 17420 | 0.000042 | 0.00025 | 0.000958 | 0.0893 |
| rabakz | 4 | 808, 809, 810, 811 | 11141 | 0.000083 | 0.00025 | 0.00242 | 0.037 |
| tabao-rush | 1 | 808 | 12601 | 0.00679 | 0.0147 | 0.0228 | 0.198 |

Clock and resolution flags:
{"scenario":"peek-poker","clockTickMs":0.00004099999998175008,"timingResolution":{"assessmentStepMs":null,"stepMs":{"median":"below resolution","p95":"below resolution","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"peek-poker","clockTickMs":0.00004099999995332837,"timingResolution":{"assessmentStepMs":null,"stepMs":{"median":"below resolution","p95":"below resolution","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"peek-poker","clockTickMs":0.00004099999989648495,"timingResolution":{"assessmentStepMs":{"median":"below resolution","p95":"resolved","p99":"resolved","max":"resolved"},"stepMs":{"median":"below resolution","p95":"resolved","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"rabakz","clockTickMs":0.00004099999978279811,"timingResolution":{"assessmentStepMs":null,"stepMs":{"median":"below resolution","p95":"below resolution","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"rabakz","clockTickMs":0.00004099999978279811,"timingResolution":{"assessmentStepMs":null,"stepMs":{"median":"below resolution","p95":"resolved","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"rabakz","clockTickMs":0.00004099999978279811,"timingResolution":{"assessmentStepMs":{"median":"below resolution","p95":"resolved","p99":"resolved","max":"resolved"},"stepMs":{"median":"below resolution","p95":"resolved","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"tabao-rush","clockTickMs":0.00004099999978279811,"timingResolution":{"assessmentStepMs":null,"stepMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"tabao-rush","clockTickMs":0.00004099999978279811,"timingResolution":{"assessmentStepMs":null,"stepMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}

{"scenario":"tabao-rush","clockTickMs":0.00004099999932805076,"timingResolution":{"assessmentStepMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"stepMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"driverMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"},"gcMs":{"median":"resolved","p95":"resolved","p99":"resolved","max":"resolved"}}}
