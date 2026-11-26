# T-54 — Keep the drinks-cart wheels visible

TR-050 covers the moving-trolley twist on levels 4, 6 and 8. D-346 chose a drinks cart with a red canopy, cups and visible wheels. X-13 batch 17 and batch 18 strip 113 both show the cart moving north between the fifth and sixth captures. In each strip the foreground name plaque hides the wheel hubs even when the cart is clear of cooks. T-19's image 113 is a chicken-in-hand capture.

## Placement decision

[Rendered placement board, 1440 × 890](../../uat/evidence/T-54-trolley-plaque/trolley-clearance.png) and [all twelve route positions](../../uat/evidence/T-54-trolley-plaque/trolley-route-positions.png). The boards use the authored level bakes, cart and raw-chicken sprites, and the letterforms captured in X-13. The crops show the item at the normal counter anchor and size.

- The existing station-band placement hides the wheel hubs.
- An 8 px gap below the wheels pairs with the existing 13 px allowance below the baseline. Independent review found this placement covers the southern counter items on level 6 when the cart occupies tiles 55 and 56.
- **Selected** — attach the name to the empty shelf between the cups and wheels. The 120 × 42 world-pixel sign lies entirely within the trolley's floor tile and keeps its full-height TV lettering. The southern counter items stay visible. The same placement fits each route position on all three levels.

Each placement draws the existing cart and one name plaque. The shelf uses a single prepared sign per trolley level across all four path positions. Its pivot comes from the full-detail source anchor at either detail setting. The renderer aligns the body and plaque on the first frame of each tile move. Round timing, collision and downloads are unchanged.

## Close-out

- A mounted renderer test exercises every path tile at full and half detail, including the first display frame after a move. It reads the real packed cart and chicken frames, puts items on the adjacent stash counters, checks the painted sign band against the cup and wheel boundaries and checks every item rectangle against the sign. The level-6 fixture explicitly requires occupied counters 70 and 71. The check also verifies the compensated TV font size and that ascent and descent fit inside the sign.
- The renderer and trolley sprite suite passed all 55 tests. The TypeScript project build, changed-file ESLint and design lint passed. The tests use the generated manifest and the three arena station anchor records copied from main.
- Independent re-review and main-branch live UAT are pending. The two boards are placement studies.

## Requests

Integrator to log the shelf placement and board under rule 10. In the X-13 main-branch batch, inspect the level-8 moving-trolley strip immediately before and after the first move. Check the name, canopy, cups and both wheel hubs together. Inspect the level-6 trolley alongside the south counters in T-19 when that slice next runs.

Review: clean. The independent reviewer checked all twelve route positions and both detail levels. The shelf sign clears the cup rims, wheel hubs and neighbouring counter contents. The shipped DM Sans label measured 107.928 px across the 110 px text band.
