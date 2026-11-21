# Round-4 comparison exception

TR-053, TR-006; D-333. One ordinary failing assertion remains. No tolerance or assertion was changed.

| Level | Seed | Team | Round 1 | Round 3 | Round 4 | Level/team total across seeds, round 1 → 4 |
|---|---|---|---|---|---|---|
| 2 | 809 | 8 | 18 | 16 | 16 | 56 → 63 |

This meets the brief's stopping condition: after the policy attempts, one cell remains exactly two under, while its level/team total is above round 1. It is reported, not waived. Six lower round-3 cells are a separate outstanding limitation listed in [round4-comparison.md](round4-comparison.md).

## Per-tick evidence of the remaining cause

The deterministic rerun also serves 16 dishes (three chicken rice and thirteen kopi). [The compressed JSONL](round4-trace-2-809-8.jsonl.gz) records **every tick 1–12,600**, including each bot's position, held item, work target, order, ready-food timestamp, buttons, occupied stations and their processing progress, counter jobs, and service events. [The check log](round4-trace-check.log) retains the ordinary assertion failure. [The extracted waits and services](round4-trace-summary.json) are derived from those ticks.

The remaining cost is prepared kopi waiting for the only counter while an already-partial chicken-rice plate is completed, followed by cup retrieval/approach. FIFO can replace an empty bot container; it deliberately does not replace food already on a partial plate.

| Ticks (inclusive) | Counter 11 | Ready secondary food / result |
|---|---|---|
| 610–1268 | Plate 4 contains chicken + rice; awaiting cucumber for order 0 | Bot 5 holds cooked kopi 12 without an available work target |
| 1269–1270 | Cucumber added; plate complete | Kopi remains held |
| 1271–1434 | Plate lifted; counter empty, switches to kopi at tick 1272 | Cup retrieval and approach; empty cup 8 arrives at tick 1435 |
| 1435 | Empty cup 8 on the counter | Kopi delivery resumes; served event at tick 1578 (simulation service step 1577) |
| 8947–9680 | Plate 7 contains chicken + cucumber; awaiting rice for order 18 | Bot 5 holds cooked kopi 26 without an available work target |
| 9681–9682 | Rice added; plate complete | Kopi remains held |
| 9683–9846 | Plate lifted; counter empty, switches to kopi at tick 9684 | Empty cup 9 arrives at tick 9847 |
| 9847–9967 | Empty cup 9 occupies the counter | Kopi's approach remains pending; delivery resumes after tick 9967 |
| 10110 | Kopi 26 has been served | Simulation service step 10109 |

The two contiguous no-work waits for bot 5 are **826 ticks / 13.77 s** (610–1435) and **1,021 ticks / 17.02 s** (8947–9967). These measure food waiting for workspace, not uninterrupted physical stillness: the bot can move to parking while holding it. The separate stillness guard is reported by `round4-every-level-final.log`. The trace shows this counter/supply latency directly; it is not a counterfactual proof that changing it alone would add exactly two services.

The final dish is served at tick 12,218. The pending round ends at tick 12,600 with another kopi in preparation. The remaining assertion stays `completed >= round1 - 1` and fails (16 < 17).

## Reproduction

Run the existing evidence `check-runner.py` with the matrix test, `env TABAO_BOT_TRACE=2/809/8`, and Vitest `-t 'level 2 seed 809 team 8$'`. The runner supplies the assigned ports, `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, and the 20-minute deadline. Trace output is diagnostic only; it does not enter simulation state.
