# T-54 — Keep the drinks-cart wheels visible

TR-050 covers the moving-trolley twist on levels 4, 6 and 8. D-346 chose a drinks cart with a red canopy, cups and visible wheels. X-13 batch 17 and batch 18 strip 113 both show the cart moving north between the fifth and sixth captures. In each strip the foreground name plaque hides the wheel hubs even when the cart is clear of cooks. T-19's image 113 is a chicken-in-hand capture.

## Placement decision

[Rendered placement board, 1440 × 890](../../uat/evidence/T-54-trolley-plaque/trolley-clearance.png). The board combines the authored level-8 background, the cart sprite and the readable name treatment from batch 18. It is a placement study.

- The previous station-band placement hides the two front wheels.
- **Selected** — leave 8 world pixels between the lower edge of the packed art and the painted plaque. The 8 px gap pairs with the existing 13 px allowance below the text baseline and keeps the name close to the cart.
- A 21 px gap also clears the wheels but uses more of the adjacent aisle.

Each placement uses the same existing texture and draw call. The selected offset comes from the trim, height and root anchor in full-detail coordinates, shared by both detail settings. The renderer sets the pivot on each prepared path-tile plaque before play. The cart body now uses the current tile immediately on the first rendered frame after a move, matching the plaque and the collision tile.

## Close-out

- A mounted renderer test checks every authored path position on levels 4, 6 and 8 at both texture detail settings. It reads the packed cart frame and asserts body position, plaque alignment and 8 px clear space beneath the frame, including the first display frame after each move.
- Fast checks passed for the renderer and trolley sprite (55 tests), TypeScript project build, changed-file ESLint and design lint. The test setup copied the generated manifest and the three arena station anchor records from main.
- This issue includes a rendered option board. Independent review and main-branch live UAT are pending.

## Requests

Integrator to log the placement choice and board under rule 10. Inspect the level-8 moving-trolley strip during the next X-13 main-branch batch, including the last frame before the first move and the first frame after it. Check that the wheels and name can be read together at both positions and that nearby players and stations remain legible.
