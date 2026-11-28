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

### Gameplay motion when a route, load or task changes

This research extends LL-003, LL-004 and LL-006. The following are animation requirements for existing interactions across the campaign. Their visual acceptance is pending.

**What the references show.** In the publisher’s farmyard clip, a metal gate swings about one end. Its changing angle reveals the opening even as several movers and animals cross the frame. Short-lived white movement marks stay close to their source. Both cues are visible in the wide gameplay view. [Publisher’s farmyard gameplay clip](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/996770/extras/26862dcf9ba140b9a2ec00ba97c74ad2.webm)

In the developers’ account of *The Floor Is Guava*, early play lacked a warning before a platform sank. The team added lights and changing shapes so players could anticipate the change. In *21 Slick Street*, the team describes tracks on the slippery surface and alternate routes around the hazard. For Lift Lobby, this suggests pairing a cue that players can read **before** committing to a route with a physical response they can see **after** contact. [Moving Out developers’ level breakdowns](https://store.steampowered.com/news/posts/?appids=996770&enddate=1598274630&feed=steam_community_announcements)

**How Lift Lobby should apply those findings**

| Situation | Motion rule | Gameplay check |
|---|---|---|
| Failed grip and partner handoff · all jobs | On an unsuccessful reach, open the hand and draw it back while the furniture stays supported. During a handoff, the departing mover opens their grip. The replacement reaches at the available end and braces when their grip succeeds. The first carrier keeps contact with the same handle throughout. | Have two players reach for the same sofa end, then have one walk around and take the free end. A muted replay should show which attempt succeeded and when the pair can move. |
| Backing a long load through a blind corner · First Flat and Shophouse Shuffle | Let the mover walking backwards keep their arms facing the load while their feet step in reverse. On a turn, show foot placement around the pivot. If a corner catches, react at the contacting end once and hold that braced pose until the load clears or the input changes. | Approach a jamb diagonally, keep pressing briefly, then reverse. The audience should be able to point to the snagged corner and see the moment the crew frees it. |
| Service-lift departure and arrival · Lift Lobby Jam and The Last Lorry | When a transfer succeeds, pair a departure cue on the source sill with an arrival cue on the destination sill. Use matching directional shapes at both ends. Show the same parcel orientation and facing that the simulation supplies. If the far landing is obstructed, keep the load visible on the near side and indicate the blocked landing. Controls and collisions follow the current authoritative state during the cue. | Run a successful transfer, block the far landing, retry, then clear it and send again. A player watching the receiving side should know when and where they can collect the load. |
| Folding market counter · Pasar Packdown | The mover reaches toward the latch. The counter leaf swings around its fixed hinge and folds against the base. Keep the hinge and the newly free strip of floor visible throughout. As soon as the simulation opens the lane, the moving artwork must leave that walking path readable. | Watch from a versus pane with the sound muted. A second mover should be able to identify which end is fixed and walk the chiller through the newly opened lane. |
| Swivelling and coasting · Office Hours and Rain at the Depot | On a wheeled load, the caster forks swivel toward travel and the wheels turn with ground speed. After release the mover’s hands open while the wheels continue to turn. At the depot, a small contact ripple or short wet-wheel track begins at the wet boundary. The load keeps rolling as far as its simulated momentum carries it. Keep the dry route and stationary loads visually quiet. | Release the same wheeled item at comparable speeds on wet and dry ground. A viewer should be able to predict which will coast farther, see the boundary crossing, and identify when each comes to rest. |
| Piano becomes available · Wedding Clear-Out | While tables remain, a grip attempt at the piano ends with the hands withdrawing and a visible cue on an outstanding table. When the final table is delivered, briefly reveal the piano’s two grip points. Return to a steady available pose so a player who missed that instant can still find them. | Try the piano before and after the last table delivery. The crew should be able to identify the prerequisite, then the newly usable handles, without opening a menu. |
| Simultaneous actions · co-op and versus | Keep a contact cue on its furniture or fixture. Give a failed grip, successful transfer and delivered load distinct shapes and locations. A delivery at one lorry must leave a partner’s hands, the other team’s doorway and both crews’ controls visible. Reduced-motion mode retains endpoint, handle and availability silhouettes. | Show one crew completing a delivery while the other crew pivots through a doorway. In a muted four-versus-four replay, ask which team scored, which end is occupied and whether the second crew can keep moving. |

The First Flat sequence above remains the first motion review. For the later jobs, save short normal-speed clips with a beat before the input and a beat after the outcome. Capture both acceptance and refusal at the lift, and use the same camera position for the wet/dry comparison. Review these at the real pane size before using slow motion to diagnose a missed cue.
