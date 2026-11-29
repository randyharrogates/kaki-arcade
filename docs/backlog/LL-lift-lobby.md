# Shift House

The post-v1 campaign has ten jobs. [Approved rules](../games/lift-lobby.md)

| Work | Requirements | Acceptance |
|---|---|---|
| Campaign and carry simulation | LL-001–005 | Finish each job through its authored route, including solo dolly handling and matched versus manifests. |
| TV, controllers and room integration | LL-001–003, LL-005–008 | Exercise eight phones on one shared view and four per crew on two views. Compare the job photo, gameplay and results. |
| Blender materials, venue details and mover poses | LL-006 | Inspect doors, handles, silhouettes and loading zones at both TV sizes. |
| Stage music and movement cues | LL-007 | Listen to the ten stage arrangements and action cues. Verify separate music and effects levels. |
| Performance and acceptance | LL-008 | Measure worst-case eight-player co-op and versus on the target PC and TV. |

The reviewed implementation covers [environments](../slices/LL-04-environments.md), [movement and grip](../slices/LL-05-mover-motion.md), [simulated contact and original audio](../slices/LL-06-interaction-feedback.md) and [TV presentation and multiplayer route recordings](../slices/LL-07-presentation.md). Recorded runs cover all eight jobs with one, two, four and eight connected movers plus unequal teams. Hardware timing and a fresh crew’s living-room playtest remain open.

LL-08 through LL-10 integrated the neighbourhood crew, the unique phone claims and the eight-controller playtest. The final capture covers reconnect and ready-count clearance at 720p and 1080p.

## Live 3D implementation plan

1. Export the original eight Blender environments, animal rigs, appliances and cargo as indexed meshes. Check scale, normals, materials and transfer size against the existing budget.
2. Replace the gameplay canvas renderer with real-time WebGL. Use one crew-following camera in co-op and two equal, independently following cameras in versus. Keep the existing selection, HUD, score, audio and controllers.
3. Give movable furniture vertical velocity, solid support surfaces, physical height and tilt. Test catches, obstructions above and below an airborne item, stacking, removing support, disconnection and two-person carries.
4. Integrate and review the three changes together. Exercise the production path on all sixteen stage/mode combinations and inspect an actual carry, throw and stack. Measure render cost and report hardware results separately.

SMG’s playtests showed that players experiment with vertical routes and rely on room colours to coordinate at a distant camera scale. For Lift Lobby, retain the agreed light-item throw and test vertical clearance and colour legibility from the split-screen camera. [Developer retrospective](https://blog.playstation.com/archive/2020/04/27/how-playtesting-helped-shape-hilarious-multiplayer-puzzler-moving-out-out-on-ps4-tomorrow/)

The four reviewed slices are integrated on main. The [eight jobs](../../uat/evidence/LL-14-live-proof/eight-jobs.webp), [shared and split campaign](../../uat/evidence/LL-01-lift-lobby/first-webgl-1128/REPORT.md) and [four physical interactions](../../uat/evidence/LL-14-live-proof/README.md) are captured from the live renderer.

The follow-up from the office and house sequence covers independent group framing and footwork. Verify a close carry, groups separating and reuniting, opposite team movement and a wide reduced-motion run. Compare a hard turn with standing still to check that puffs stay on the ground and dissipate. Use the same controller sequence for the visual comparison.

## Round animation pass

Randy approved ten cues across the round and one refinement per job. These extend LL-003, LL-004, LL-005, LL-006, LL-008 and LL-009.

| Slice | Work | What the crew should be able to see |
|---|---|---|
| LL-17 | Claim, opening, manifest, reconnect and receipt | A confirmed claim identifies its owner. The opening pairs the lorry with an item. A score and its cargo stamp happen together for the delivering team. Returning seats can be located from either screen. Clear, timeout, medal and personal best are distinguishable. |
| LL-18 | Partner readiness, solo dolly, handoff, snag, catch and backward glance | The free end is identifiable, a handoff transfers visible weight, one snag produces one sustained response, and an empty catch differs from a successful catch. |
| LL-19 | Material settling and stage machinery | A soft placement differs from a drop. The eight jobs communicate their doorway, fragile table, linked sills, folding leaf, caster wheels, piano prerequisite, wet boundary and final loading sequence. |

Compare normal play, muted versus and reduced motion. Record the event and resulting picture from the same round. A timing report, visible controls on the receipt and the final manifest count accompany the campaign captures.

## Stage selection

LL-20 extends LL-004. A crew entering Lift Lobby should see all eight named jobs and which one is selected. Check selection from a paired phone, launch a later job, and return to setup to choose another. Verify that every title fits at both 720p and 1080p.

## Multiroom jobs and venue identity

LL-21 through LL-24 extend LL-001, LL-002, LL-004, LL-005, LL-006 and LL-009. The four office references show a continuous workplace with a private office, reception, meeting spaces and circulation between them. Glass at a junction lets a player see into the next room. A long object that fits in a corridor still needs turning space at the door. Each Lift Lobby job needs spaces players can identify and discuss from the couch.

The Moving Out team described starting Hoop House from a real home, prototyping its playable geometry, playtesting, and checking colliders again after the art pass. Their art director described matching a room’s floor and wall treatment so players could use the room itself as a callout when the camera pulled back. The level designers watched which routes players actually took. These observations inform our original Singapore venues. [Developer level design and art breakdowns](https://store.steampowered.com/news/posts/?appids=996770&enddate=1580825104) · [SMG on routes and room readability](https://blog.playstation.com/2020/04/27/how-playtesting-improved-moving-out-out-on-ps4-today/)

- **LL-21 · Floor plans and routes.** Give each venue connected, genuinely playable spaces, cargo beyond the original dispatch floor and a reason to enter the new rooms. Exercise real inputs to carry cargo from there into the lorry. Keep room-scale camera changes independent of physical walking speed.
- **LL-22 · Architecture and assets.** Build original venue-specific fixtures with readable silhouettes. Use room finishes and furnishings to distinguish work areas at a distance. Match each preview to the playable layout. Check for phantom walls, inaccessible loads and furniture that visually occupies an open doorway.
- **LL-23 · Motion and framing.** Give each job an identifiable animated feature grounded in its setting. Keep moving pieces attached to their fixtures. Keep reduced-motion landmarks legible and verify framing when crews work in distant rooms.
- **Integrated check.** Inspect all eight full-room views and a closer shot inside the new working space. Verify solo and multi-mover clears, a shared-camera playtest, equivalent versus routes and the compressed size of the shipped game.
- **LL-24 · Distinctive cargo.** The crew can collect a model made for that venue. Match its silhouette, phone pickup hint, manifest icon, delivery stamp and receipt. Keep archived ordinary boxes and crates readable.

## Mall and residential expansion

LL-25 adds two multiroom routes with original cargo, delivery-order challenges and crew-size records. LL-26 provides the ten locations with distinctive 3D set dressing, including dedicated installations and load meshes for the two additions. LL-27 scores the mall and family flat and supplies their movement cues. LL-28 brings both onto the TV chooser and includes their photographs in campaign checks.

## Four crews on one TV

LL-30 separates four arenas, assignments, results and local records. LL-31 presents them in a two-by-two TV grid. LL-32 preserves the choice of two or four crews in the arcade setup. LL-33 exercises independent delivery, receipts, stereo placement and production frame timing with paired controllers.

## TV playtest revisions

Use the standard controller for crew selection and draw cargo indicators on the TV. Rebuild all ten collision meshes and stage photos together, compare solo and paired heavy travel, and replay the existing jobs within their original time limits. [Controller](../slices/LL-34-controller-crew.md) · [Moving routes](../slices/LL-35-carrying-challenge.md) · [Rendering](../slices/LL-36-cargo-clarity.md)

[LL-38](../slices/LL-38-moving-stages.md) adds moving crossings, selected second floors, hidden rooms and distinct delivery tasks to the ten jobs, with TV resolution checks.

[LL-39](../slices/LL-39-falls.md) adds recoverable falls for movers and freight to the rain depot and theatre.

## Shortcut and teamwork playtests

Check that the Office Hours partition blocks both people and cargo until a thrown light load hits the glass. A rival crew keeps its own pane. A co-op catch counts toward the Relay stamp only when a different mover catches the thrown item in flight and the crew delivers it. At a tight doorway, follow both carriers’ instructions through a stalled turn and retreat while retaining both handles. [Window](../slices/LL-40-glass-shortcut.md) · [Relay](../slices/LL-41-relay-stamp.md) · [Wedged loads](../slices/LL-42-wedge-recovery.md)

## Upper floors and timed passages

Verify that a mover below the gallery can pass beneath required freight, climb the stairs and bring it down in each gallery job. Test an occupied threshold on both the laundry grille and serving hatch, including a carried load and clearance beneath the fixed lintel. Replay the earlier campaign routes with each crew size. [Upper floors](../slices/LL-43-upper-storeys.md) · [Timed passages](../slices/LL-44-timed-crossings.md)

[LL-45](../slices/LL-45-weather-courses.md) covers environmental forces, third-storey tasks and HDMI display quality.

## Alternative routes for crews

Prove the hoist transfers real cargo, the banquet latch clears a loaded piano and the balcony can pass a carton to a waiting mover. Check the normal route in solo play and preserve the roof controls and turn-by-turn campaign clears. [Stock hoist](../slices/LL-46-stock-hoist.md) · [Stage wing](../slices/LL-47-wedding-wing.md) · [Balcony](../slices/LL-48-balcony-handoff.md)

[LL-49](../slices/LL-49-stage-tutorial.md) covers the skippable controller-led guide for each job.

LL-50 updates the ten venues, furniture, mover roster and stage audio. [Presentation review](../slices/LL-50-shift-house.md)

[LL-51](../slices/LL-51-interactive-districts.md) adds ten connected freight districts, each with a controller-operated dispatch.
