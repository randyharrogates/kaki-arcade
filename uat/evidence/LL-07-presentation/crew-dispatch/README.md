# First Flat crew dispatch recording

Recorded from commit cf569a829a9a524d52f12a03abc3e4f700fa7e14. All runs start from the real entrance with stage 1, seed 0 and eight connected seats. The runner loads the repository’s actual TypeScript simulation and invokes only its normal initialization and per-tick controller interface. Run from the repository root with Node 24 and the installed repository dependencies.

```sh
node uat/evidence/LL-07-presentation/crew-dispatch/replay.cjs
```

The simulation runs entirely offline. The three JSON recordings are arrays in seat order. Each hold is [zero-based start tick, duration in ticks, stick X, stick Y, pressed face-button mask]. Unlisted ticks supply no input. The optional plan.cjs regenerates each route using geometry-aware controller decisions. The frame sequencer counts carriers only when their held load has a measurable change in world position. Each holding pair must actually move together.

| Run | Delivered | Clear | Peak moving carriers | Peak moving loads |
| --- | --- | --- | --- | --- |
| Sequential co-op | 7/7 | 2,116 ticks, 35.27 s | 2 | 1 |
| Parallel co-op | 7/7 | 592 ticks, 9.87 s | 8 | 6 |
| Mirror 4v4 | 5/5 per side | 696 ticks, 11.60 s | 8 | 6 |

Sequential and parallel co-op use the same manifest, seed, crew, seat assignments, grip positions, movement rules and routing policy. Sequential starts the next job only after the preceding delivery. Concurrent dispatch saves 1,524 ticks (25.40 s, 72.0%) for this recording. At tick 145, seat 1 moves a carton, seat 2 a fan, seats 3 and 4 the sofa, seat 5 a chair, seat 6 a crate and seats 7 and 8 the cabinet. All eight are productive on moving loads for 74 ticks in total. Seat 1 returns for the final carton.

The mirrored versus recording tests equal worlds under equal input. Both crews carry concurrently for 626 ticks. All eight people are moving held loads for 99 ticks. Identical deliveries occur at ticks 219, 232, 362, 569 and 696. Both crews earn gold. The result measures idealized coordinated controller play, and human phone latency or presentation are outside this offline trial. No geometry defect surfaced on these First Flat routes.
