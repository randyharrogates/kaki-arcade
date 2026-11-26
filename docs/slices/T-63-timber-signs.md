# T-63 Station signs across Wok Kaki kitchens

TR-032, TR-036, TR-041, TR-042, TR-050, TR-055, TR-058 · D-561

## Close-out

Action stations use the ticket symbols in every co-op shift, the tutorial and all three arenas. The cabinet front carries a compact sign. Ingredient bins and dish supplies show their contents. An unbaked co-op kitchen uses the preloaded raw ingredient art. If a raw frame is also unavailable, the affected bin retains its ingredient name.

The tutorial and first shift show a short hint for a cook’s interaction target. Later shifts and arenas use the TV setup preference. Pass counters, the extinguisher and the moving trolley have distinct signs. A trolley-path cell can show “Trolley” only while the cart occupies that cell and a cook targets it. Accessible kitchen descriptions include the authored stations, twist counters and moving trolley. Only a visible fallback ingredient label can restore lettering over the target frame.

Shared pantries show the ingredient or plate symbol and their remaining stock. Gold order, trade-across and sabo counters have distinct pictograms. These signs use the existing floor-marker clearance, depth and mirrored positions. A multi-tile trade counter shows its markers once per connected run. Cooks, station feedback, work in progress and the trolley warning retain their existing rendering paths.

The focused checks cover normal and missing kitchen art, target frames, pantry stock, equipment depth and trolley movement across occupied counters. The T-10 UAT step now reads the tutorial’s rendered symbols and matches every visible hint to a cook’s current target.

The mounted Chromium test passed for the first shift, tutorial, later-shift hints off and on, and the shared pantry arena. All six 1920 × 1080 captures were inspected. The trolley sign sits on the front shelf, and the pantry shows a food or plate picture beside its stock on each side of the shared counter. These captures use the worktree’s previously packed scenery and tickets. See [Pasar rojak night](../../uat/evidence/T-63-timber-signs/later-on-station.png), [later hints off](../../uat/evidence/T-63-timber-signs/later-off-station.png), [shared pantry](../../uat/evidence/T-63-timber-signs/versus-station.png), [tutorial](../../uat/evidence/T-63-timber-signs/tutorial-station.png), [first-shift idle](../../uat/evidence/T-63-timber-signs/idle.png) and [first-shift target](../../uat/evidence/T-63-timber-signs/facing-chop.png).

### Southern cooker depth

T-62 checked all 13 authored kitchens against the counter crop bounds. A valid bake now supplies both the appliance body and its depth-sorted foreground pixels. A generated co-op kitchen continues to draw the standalone station art. The development observer uses the active camera to identify a foreground tile.

The mounted Chromium test placed a cook immediately north of Arena 1’s southern rice cooker, tile 76. It checked the crop depth against every visible cook layer and confirmed that the renderer displayed zero standalone station bodies. A co-op kitchen with its bake record removed showed standalone bodies. The [1920 × 1080 capture](../../uat/evidence/T-63-timber-signs/southern-cooker.png) uses T-62’s final full-detail pack and T-63’s ticket renderer. Both mirrored cookers show one body. The 61 targeted renderer and depth cases, Chromium fixture, root and game TypeScript builds, changed-file ESLint and design lint passed.

## Requests

T-62 owns the kitchen bakes and modeled ingredient stock. T-64 owns the ticket presentation. The integrator owns independent review and the combined main UAT, including Pasar rojak night and all three arenas at both TV sizes.

Review: clean. Validated pantry stock, trolley targeting, missing-art fallback and the final southern cooker depth fix.
