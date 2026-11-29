# Kitchen layout and crew checks

The same round seeds, initial positions, controller inputs and delivery minimums as the existing T-16 / TR-006 calibration were used. The co-op bot delivery fixture contains one idle human. The star-range fixture has all seats controlled by active bots. Human ticket deadlines are exercised separately through the order scheduler.

| Shift | Serving tile (zero-based) | Completed dishes, 8 seeded delivery runs | Star range, 12 active-crew runs |
|---|---:|---:|---:|
| Kopitiam coffee break | 76 | 8–21 | 1–2 |
| Pasar rojak night | 87 | 5–13 | 1–1 |
| Zi char full house | 80 | 3–14 | 0–1 |

All 24 delivery runs met their original floors. The pinned Coffee Break case (seed 809, eight seats) served 19 against a minimum of 17. In the tutorial the practice satay is collected at the plating counter and served at tile 45 in simulations driving the controller actions with one, four and eight players. Each of the three versus arenas has a front window per team at tiles 78 and 86.

| Human cooks in one kitchen | Normal arrival spacing, no bots (seconds) | Chicken rice ticket (seconds) |
|---:|---:|---:|
| 1 | 24.0 | 60.0 |
| 2 | 13.8 | 58.2 |
| 4 | 7.9 | 54.6 |
| 8 | 4.55 | 47.4 |

Spectators and bot helpers do not tighten deadlines. A running ticket retains its original budget when another cook leaves. The tutorial has no ticket deadline.
