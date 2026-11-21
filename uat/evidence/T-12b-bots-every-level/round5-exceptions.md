# Round-5 unsuccessful policy attempts

TR-053, TR-006; D-333. Two policy attempts were measured, neither accepted.
Both serve **15 dishes** in level 2 / seed 809 / team 8, versus round 1's
18 and the starting policy's 16. The assertion remains `completed >= round1 - 1`.
This is worse than the requested two-under stopping case; no third policy was
attempted, and both candidates were discarded. `bots.ts` is byte-identical to
its round-5 starting content. No test, assertion or tolerance was edited.

## Attempts and trace

1. Prefetch one empty container for ready single-component secondary food
   behind a committed plate, retain it in bot hands while blocked, and park the
   food on a legal free shelf if every bot has occupied hands. Result: 15 dishes.
   Inferring an incoming runner from previous rack plans allowed runners to
   cancel one another. [Focused result](round5-attempt1-focused.log),
   [12,600-tick trace](round5-attempt1-trace-2-809-8.jsonl.gz),
   [extracted waits and counter changes](round5-attempt1-trace-summary.json).
2. Elect one runner by distance and current rack approach instead. Result:
   15 dishes. [Candidate patch](round5-attempt2.patch),
   [focused result](round5-attempt2-focused.log),
   [12,600-tick trace](round5-attempt2-trace-2-809-8.jsonl.gz),
   [extracted waits and counter changes](round5-attempt2-trace-summary.json).
   The trace check logs retain their ordinary failing assertion; per-tick JSON
   is compressed separately.

The second attempt fetches a cup early, but does not coordinate the transition
from waiting with a container to delivering it. At tick 1539, the counter's
chicken-rice plate becomes complete while bot 6 holds empty cup 8. The plate is
lifted at 1541; another empty cup (9) reaches the counter only at 1708, and kopi
is added at 1811. The first ready-kopi no-work interval is 610–1708 (1,099
ticks). Another interval is 5994–6853 (860 ticks): the partial chicken-rice
plate completes at 6524, is lifted at 6526, cup 8 reaches the counter at 6733,
and kopi is added at 6934. These are food/workspace waits, not physical
stillness measurements. Prefetch alone does not satisfy the requested handoff.

## Six round-3 gains

The second candidate's complete matrix has 65 passes and one failure. It
recovers two round-3 gains, but worsens the target. Values below are dishes.

| Level / seed / team | Round 3 | Round 4 / restored final | Attempt 2 |
|---|---:|---:|---:|
| 2 / 810 / 8 | 15 | 13 | 17 |
| 3 / 809 / 4 | 13 | 12 | 13 |
| 5 / 808 / 4 | 17 | 16 | 16 |
| 5 / 809 / 4 | 17 | 16 | 16 |
| 6 / 808 / 4 | 10 | 9 | 9 |
| 8 / 808 / 4 | 7 | 6 | 6 |

[Candidate matrix log](round5-matrix.log), [candidate values](round5-attempt2-matrix.json).
The restored final matrix again has 65 passes and the original 16-dish
failure: [final check](round5-matrix-final.log), [values](round5-matrix-final.json).
The target fix and the six recovered-gain objective remain unfinished.

## Scope and reproduction

Checks use `check-runner.py`, sequentially, with `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and the runner's assigned ports and
20-minute deadline. To reproduce attempt 2, apply its saved patch to a separate copy
of the starting source, then run the matrix test with
`TABAO_BOT_TRACE=2/809/8` and `-t 'level 2 seed 809 team 8$'`.
Final checks apply to the restored source, whose hashes are recorded in
[round5-source-sha256.json](round5-source-sha256.json).
No git, commits, browser/DOM tests, dependencies or shared trackers were used.
