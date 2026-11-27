# T-79 · Compact kitchen order queues

TR-032, TR-052, PERF-001

## Close-out

Each team can read three orders at once. Co-op can show six. Each ticket carries its order number, dish picture, full dish name, short station route and individual patience bar. The guide below the row gives the ingredients and controls for the order due first. Arrival order breaks ties. An active ticket displaced into overflow yields its slot immediately. Completed orders can still animate toward the hatch.

The browser fixture mounted eight co-op shifts, three team arenas and the guided tutorial at 1280 × 720 and 1920 × 1080. The team fixture filled both queues with five orders each and checked three visible tickets per side, each team’s border and overflow count, and the rendered recipe text. The host tests cover mixed dishes, deadline changes, removal, independent team queues and a pending ticket returning from overflow.

[Team match at 720p](../../uat/evidence/T-79-order-queue/all/arena-1-1280.png) · [Mixed co-op orders at 1080p](../../uat/evidence/T-79-order-queue/all/recipes-1920.png)

Review: clean. The independent review checked overflow displacement, full-size headings, each ticket’s station route and the queued coffee instructions.

## Integrated verification

The integrated renderer passed its T-07 scenario. All 44 captures were reviewed. At both host resolutions each team showed Kaya toast set, Kopi / teh and Char kway teow together. The fixed cap-marker samples measured 3.623:1 for seat one and 3.358:1 for seat five. Physical TV readability remains open. [Team queues at 720p](../../uat/evidence/T-07-tv-renderer/compact-queue-1127/107-host-versus-cards-showcase-1280.jpg) · [Run report](../../uat/evidence/T-07-tv-renderer/compact-queue-1127/REPORT.md)
