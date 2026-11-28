# Eight-player simulation

The production performance harness ran a seeded First Flat match with eight bots to timeout under Node 24.21.0 on the development Mac. It measured 10,800 simulation steps. The p95 was 0.0051 ms and p99 was 0.0061 ms, rounded up. This measures the rules step only. Drawing, controller latency and physical-TV playback require separate measurements. [Raw step timings](step-times.json)
