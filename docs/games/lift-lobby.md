# Lift Lobby

A moving crew clears Singapore flats, shops and event spaces. Each job begins with the furniture, obstacles and loading point visible. A player can see what is catching when two carriers turn a long sofa through a door. A clear means completing the delivery manifest. Time medals and one optional challenge per stage give a returning crew another goal.

## Required gameplay

| ID | Requirement and acceptance |
|---|---|
| LL-001 | One to eight phone controllers can play co-op. One shared camera shows the whole job at every crew size. Solo movers can transport a heavy load with a dolly. Bigger crews receive parallel work. |
| LL-002 | Two teams compete on equivalent copies of the same job, with one view per team and a shared clock. Objects and deliveries belong to one team. The winning team is determined by delivery performance, with equal results shown as ties. |
| LL-003 | Players can move, take and release a handle, pivot a load and throw light items. Heavy objects support paired grips. Visible floor contact, grip markers and team/player identifiers communicate what players control. A disconnect releases the absent mover’s grip safely. |
| LL-004 | All eight jobs are selectable and playable. Their collision geometry, manifest, routes and signature tasks differ. Test solo, two, four and eight players and asymmetric teams. |
| LL-005 | Finishing the manifest earns a clear. Show elapsed time, delivery count, an applicable medal and the job’s optional challenge result. Keep personal-host bests between visits. Tune medal targets with actual crew-size runs. |
| LL-006 | Match the five supplied references in finish and readability. Use original authored cutaway environments, dimensional props and movers, directional light and contact shadows. Keep handles, door clearance and loading areas legible on the TV, including each versus pane. Stage selection should use imagery from the corresponding job. Results need a clear delivery/time/medal hierarchy. Acceptance includes an actual gameplay capture from each stage and both modes, assessed against the reference set. |
| LL-007 | Original looping background music and action effects are mandatory. Cues cover grips, release/throw, collisions, delivery, time pressure and results. Honour the host’s music and effects settings, avoid doubled versus music, and pair important audio with a visible cue. |
| LL-008 | Use the existing arcade room, shared selection, manual pause, reconnect and results flow. Preserve the current host performance and preload budgets. Measure a full eight-player co-op room and two busy versus panes on supported hardware before release. |

## Campaign

| Job | Route and signature task | Optional challenge intent |
|---|---|---|
| First Flat | Carry the long sofa past an HDB doorway to the lorry. | Get the sofa out cleanly. |
| Shophouse Shuffle | Choose the short narrow front route or the wide rear lane. | Protect the dining furniture. |
| Lift Lobby Jam | Stage loads at a service lift and receive them at the loading bay. | Keep the heavy delivery intact. |
| Pasar Packdown | Move crates and clear the counter route for the chiller. | Deliver the chiller cleanly. |
| Office Hours | Wheel chairs down the aisle and turn tall cabinets around glass partitions. | Protect the cabinet. |
| Wedding Clear-Out | Clear banquet furniture to open a route for the piano. | Deliver the piano cleanly. |
| Rain at the Depot | Choose between the sheltered route and a slippery loading yard. | Protect the awkward load on the shortcut. |
| The Last Lorry | Coordinate packing and loading through two linked work areas. | Bring the oversized final load home cleanly. |

The entire co-op route stays in one view even in the lift and depot jobs. Team versus uses a stable split throughout play. Both sides must have the same available routes and manifest when benchmarking scores.

## Art and sound direction

Use the five owner-supplied images as a quality target for the cutaway action camera, furnished interiors and grounds, broad silhouettes, soft contact shadows, compact time/delivery HUD, job photographs, and polished result presentation. Create original layouts, locally recognisable props, mover designs, UI, art and score. Build reusable furniture and animation poses in Blender. Generated illustration may support signs, pictures or concept exploration. Inspect those elements at their actual on-screen size before baking them into a scene.

Test the sofa in a doorway from both sides of the doorway. Then verify a dark object crossing a shadow, two carriers exchanging grips and all eight mover identifiers together. For sound, test the loop seam, quiet television playback, simultaneous deliveries on opposite teams, and separate music and effects muting. A render or mix preview alone does not satisfy gameplay acceptance.

## Animation requirements for all eight jobs

LL-003 and LL-006 apply to each original mover and each piece of furniture in both camera layouts. Randy reviewed the November 28 examples and found the visual finish below the supplied reference standard. The current Blender renders and four mover poses are a prototype. Visual acceptance is open.

### Reference observations

In the publisher’s short office sequence, movers stay on different sides of the long load as it leaves a narrow aisle. Its angle changes relative to the room while the movers travel around it. You can follow who is steering each end from the overhead camera. In the pool sequence, a released parcel travels independently while its sender stays on the deck. The separation between the mover and parcel makes the throw readable at a distance. [Office carry footage](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/996770/extras/aa8d269836703b388bcc2740cef3474c.webm) · [Pool throw footage](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/996770/extras/2395b87479a31e9ecae1fff0fee5101f.webm)

SpecialEffect’s hands-on walkthrough documents sustained grips, toggle support, two-person loads, and aiming before throwing. The developers’ guide describes opposite-side positioning and a coordinated release for a shared throw. Lift Lobby uses these examples to guide how it communicates possession, weight and release. Its existing phone controls and light-item throw rule still govern play. The poses and acceptance checks below are original direction for Lift Lobby. [Controls walkthrough](https://gameaccess.info/moving-out-controls-options/) · [Developers’ tips](https://store.steampowered.com/news/posts/?appids=996770&enddate=1589809276&feed=steam_community_announcements)

### What the player must see

| Action | Required motion and feedback |
|---|---|
| Walk, stop and turn | Drive stride from distance travelled. Show alternating foot plants, weight transfer and an idle settle. A planted foot holds its place against the floor. When direction reverses, the hips turn and the feet change lead. A blocked mover plants or braces. |
| Pick up a carton | Face the carton, reach to its near edges, close the hands, bend and lift into a stable carry. The carton leaves the floor from its actual resting position. Its shadow stays on the floor and the hands follow the same contact points throughout the lift. |
| Carry a light load | Hold the load in front of the torso with both arms occupied. The mover can stop, sidestep or change direction while keeping the load supported. Silhouette, grip and shadow distinguish a held carton from one resting at the mover’s feet. |
| Carry a sofa or other heavy load | The first mover takes a visible grip and braces while waiting. When the partner grips the opposite end, both take the weight. As they turn a corner, the outside mover travels farther while the inside mover pivots or steps backwards. Both sets of hands stay on their own handles throughout. In solo play, show the dolly bearing the load and its wheels following the floor. |
| Hit a jamb or lose a partner | The contacting corner stops at the obstacle. The carriers arrest their steps and react at that end. If a grip releases or a player disconnects, show the remaining support or settle that the simulation allows. Returning players see the current grip state immediately. |
| Put furniture down | The carriers lower their bodies until the base meets the floor. Their fingers then release and the movers straighten. A heavy piece settles firmly. A wheeled piece may coast with the simulated velocity. The contact shadow closes under the object and the placement sound coincides with contact. A valid lorry delivery remains visible through contact and release before the receipt or tally takes attention. |
| Throw, catch and land | Give the throw an identifiable preparation, release and follow-through within the existing input response. The object follows its simulated arc above its ground shadow. A catcher reaches, takes the impact and draws the item into a carry. A missed catch ends in the actual landing or collision. A gentle placement and a thrown landing must be distinguishable with sound muted. |

### Evidence required before accepting animation

The first review is one continuous, normal-speed **First Flat** gameplay clip. Show a mover walking and turning empty-handed, picking up and placing a carton, then two movers taking opposite sofa handles, backing and pivoting through a doorway, and setting it down. Include a light-item throw and catch. Capture from the actual gameplay camera with inputs visible in a companion recording. Retain a slow-motion replay of grip, floor contact and release for checking hand drift, sliding feet, snapping furniture and premature disappearance.

Repeat the sofa sequence at the actual four-versus-four pane size. Review the muted clip first. A viewer should be able to identify which mover has each end, which corner caught, when the load touched the floor and the moment each mover let go. Repeat with audio to check cue alignment, then with reduced motion and lower detail. Preserve the hand contacts, weight change and release cues in both settings. Animation follows the accepted game state and remains interruptible on re-grip, pause and reconnect. Judge the footage alongside Randy’s five reference images for apparent scale, lighting, silhouette and furnishings. Use this sequence for the next visual review with Randy before extending the revised motion across the campaign.
