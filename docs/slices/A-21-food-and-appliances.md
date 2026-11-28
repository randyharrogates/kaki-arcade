# A-21 · Food and appliance readability

TR-030, TR-041 · Kitchen stations and recipe art

The kitchen now shows finger sandwiches with toasted tops, kaya and butter at the cut, curved rice noodles in orange laksa broth, and rojak fruit coated with dark dressing and crushed peanuts. The stock chicken and the whole piece carried by a cook now have poached skin. This matches the kitchen rule that goes straight from slicing chicken to plating it with rice.

The [dish comparison](../../uat/evidence/A-21-food-and-appliances/dishes.png) shows the previous and selected dishes, a 34 × 21 order-icon view and enlarged details. Both variants use the existing draw layers. The selected geometry is rendered offline. The previous toast showed two green rectangles and the laksa used parallel strips.

The [station audit](../../uat/evidence/A-21-food-and-appliances/station-audit.png) shows actual tile crops from the baked kitchens. The previous empty plating and dirty-return worktops had the same blank surface. The selected baking pass gives plating a pale prep mat and dirty returns a slotted steel drainboard. Vessels, dirty plates, utensils, extinguishers and active-state effects still draw from live game state.

## Close-out

- Compared the seven supported recipes against the 71-model production Blender item export and its portion, state, icon and vessel registrations. Twelve item masters changed. The layouts use eleven ingredient sources and twelve station types. Brewed tea is an accepted alternative drink, while these layouts stock coffee.
- Rebuilt the eight co-op kitchens, three versus arenas, tutorial and test kitchen. Compared all 311 exported fixture coordinates against their level definitions. Both new surfaces fit the existing tiles. Collision grids and interaction anchors are identical to the originals.
- Blender 5.2.3 validated all 71 item silhouettes. All 58 source render stamps matched. The targeted item, station, geometry and level tests passed, and the design lint passed.

Review: clean

## Requests

Integrate the rebaked items and kitchen backgrounds together and verify the live packed manifest before the next test session.
