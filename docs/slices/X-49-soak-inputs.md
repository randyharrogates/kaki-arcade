# X-49 · Eight-controller stability test

NFR-REL, NET-005, PLAT-032, PERF-030

## Close-out

The first warm-up completed Wok Kaki and Ali Bomb. The recorded 11,217-step Ali Bomb replay produced host and Node hash `4f83a39c33870b19`. Transferring its object graph exceeded the test's five-second diagnostic timeout. The driver now transfers its JSON in one string and gives the transfer and independent replay thirty seconds.

In Rabakz the driver probed seats in fixed order. It recorded nine presses from seat one and none from seat eight. It now starts each pass with the seats that have contributed the fewest observations in that game. Every seat must still send an input during each match.

All 52 unacknowledged Wok Kaki presses were face buttons on the three connections with injected loss. The old observer tested only the current held state. The updated observer also checks the requested button's pressed edge in the actual simulation input, including an edge recovered from packet history when the latest state is already neutral. A fresh run must establish how many presses actually reached the simulation.

## Requests

Repeat the full eight-controller run and inspect per-seat presses, release timings, replay agreement, cycle completion and memory growth.
