# LL-07 · Job photographs, gameplay HUD and delivery receipts

LL-001 through LL-008. This slice joins the revised environment, physical handling and event audio in the existing host screen. Stage selection uses the current job photograph and eight thumbnails. The delivery counter waits twelve simulation ticks for a load to settle. The split screen shows each team's remaining cargo with pictures from its own furniture atlas. Successful crews receive an illustrated lorry receipt with actual medal limits, elapsed time, previous best and challenge status. An unfinished crew sees the room it left behind.

## Close-out

The [TV composition board](../../design-gate/lift-lobby/presentation/camera-and-receipt.webp) compares the framed camera and golden-ratio result layout with the full-room view and illustrated receipt. The latter retains one canvas per crew, keeps the entire room visible, and adds one 42 KB result illustration shared by all jobs. A cleared manifest and a timeout produce different end cards.

Room feedback follows accepted simulation events. The stall leaf advances through five hinge positions. Lift entry and exit marks distinguish a transfer from a blocked arrival. Rain tracks follow grounded wheel velocity. A hard knock marks the contacted corner. A rejected piano grip points back to an undelivered table.

Recorded controller inputs finish every final-stage layout with two, four and eight connected movers. Two active movers handle each manifest in these runs. Eight further runs finish a four-versus-one job while the smaller crew's score stays zero. These automated routes establish reachability and qualifying medal times. They do not measure first-time human players. The shared arcade UAT also records the actual first carton moving from floor to lorry via a joined phone.

The [eight-controller campaign](../../uat/evidence/LL-01-lift-lobby/furnished-campaign-1128/REPORT.md) covered all sixteen stage and mode combinations. The [TV runs](../../uat/evidence/LL-07-presentation/render-profile/README.md) measured a 35.1 ms 95th-percentile frame interval in both modes. The 16.7 ms target and a listening check on the TCL speakers remain open.

## Requests

Inspect the merged campaign at actual TV sizes and compare the filmed sofa passage, placement and catch against the reference.

Review: clean
