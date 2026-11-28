# Tabao Rush | Cooking together on one screen
Research and production notes · 28 November 2026

## What to aim for

Across a noisy living room, a player should be able to glance up from their phone, spot their cook, see what their teammate just finished, and call the next handoff. A polished stall makes those four things easy even when several orders are live. Start the art review with one ordinary handoff at peak load. A beautiful empty kitchen tells us very little about that moment.

This is a design reference for the recovered build. The examples below assume a shared TV, phones as controllers, and an original hawker-stall setting. Chicken rice is a worked example. Reuse whichever recipe and actions already exist when the current build becomes available.

## What the reference actually shows

Read the three supplied frames in countdown order. At **3:50** one order occupies the top left. The two cooks are close together in the lower half, and broad pale hats separate their heads from the warm floor. At **3:41** a second ticket extends the queue sideways. A cook has crossed to the left ingredient bank, while a curved trail behind the centre cook makes the route visible even in a still. At **3:32** the tickets still occupy the same strip. Attention has shifted to the right bank, where pan contents, icons and short progress bars align with individual burners. The outer dining tables tell us where we are without occupying the working aisle.

Three transferable choices stand out. The board gives players stable addresses for things they repeatedly check. The same food shapes recur on tickets, bins and cooking stations, reducing translation during a rush. Finally, small local changes carry much of the action while the large background shapes stay quiet. The shots support these spatial observations. They cannot establish animation durations, sound layers, camera projection or which inputs triggered each pose.

## What the developers learned

- Phil Duncan describes an early pot whose contents players had to remember. Adding ingredient icons and restricting incompatible additions freed players to discuss who should do the next job. For Tabao Rush, put the answer to “what is in this takeaway box?” on the box or station; leave “who is bringing the chicken?” to the team. [Duncan’s design deep dive](https://www.gamedeveloper.com/design/game-design-deep-dive-building-truly-cooperative-play-in-i-overcooked-i-)
- The original team changed an escalating three-lives system to timed service with smaller penalties. The design consequence for sound and animation is substantial. Give a mistake a clear, brief response, then reveal the available recovery. A prolonged failure sting uses time and attention the team needs to recover. [Developer account](https://www.gamedeveloper.com/design/game-design-deep-dive-building-truly-cooperative-play-in-i-overcooked-i-)
- Team17 describes building sequel kitchens around a single gameplay idea before developing the setting. For a hawker stall, choose the exchange first, for example one cook portioning rice while another brings the protein. Block the sightline between those two jobs before decorating the counter. [Team17 production retrospective](https://www.team17.com/news/team17s-100-games-the-final-chapter-2018-overcooked-2-planet-alpha-yokus-island-express-more)
- Duncan identifies Unity as an engine the original team already knew. The reproducible part of that build process is cheap iteration with players. Ghost Town also describes testing at conventions and with mixed-experience pairs. Retain the recovered project's renderer until a measured limitation justifies changing it. [Original build interview](https://www.gamedeveloper.com/design/road-to-the-igf-ghost-town-games-i-overcooked-i-) · [Playtesting interview](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked)
- For moving reference, use the publisher’s original launch footage and the developers’ presentation. Trailer cuts and music edits make unreliable timing benchmarks. For a later frame study, record an uninterrupted round from a legally obtained retail build; tag button press, first visible response, contact, ownership change and recovery separately. Record clean game audio alongside it. The sources reviewed here establish design decisions; the timing and mix below are proposed experiments for our game. [Launch footage](https://www.youtube.com/watch?v=aMwwpIT6czo) · [Developing Overcooked talk](https://www.youtube.com/watch?v=_tLi5qbqndk)

## Art direction and shared-screen rules

1. **Compose for the back of the sofa.** Lock a test camera before modelling. In one frame show the working faces of the prep, heat and service stations and the floor at their feet. Run a cook carrying the tallest item behind every counter. Lower the counter lip or move the prop if the item disappears.
2. **Give the stall a recognisable material vocabulary.** Try brushed steel for prep, a worn chopping block, warm paper takeaway boxes and glazed ceramic for service. A recognisable rice scoop at rest tells a better story than a dozen tiny generic jars. Keep bright highlights small and away from the brightest food and warning marks.
3. **Make food readable at three scales.** Draw whole, prepared and served forms side by side at actual TV size, then derive the ticket and phone icons from those profiles. For chicken rice try a whole portion, a fan of cut pieces, then the fan beside a rice dome in an open box. Change profile, spacing and container as well as colour. Ask a new player to pair each icon with its world object.
4. **Separate people from food.** Give each seat a stable shape and colour that recur on its apron, floor marker and phone. Keep carried food offset from the torso toward the camera. Test two cooks crossing with identical food, then repeat in grayscale.
5. **Reserve the busy parts of the picture.** Anchor order growth to one edge, give new tickets a brief entrance and keep active orders still while people read. Put progress on its station, urgency on its ticket and personal prompts on the relevant phone. Protect all three from particle overlap. Put ambient motion on the periphery and test a reduced-motion version.
6. **Light for contact.** A broad key light, restrained highlights and a small grounding shadow should distinguish an item on a counter from an item in a hand. Check a still with textures disabled. If the distinction disappears, fix spacing, pose or shadow before adding texture detail.

## Animation and sound cue sheet

Each row describes an original cue to prototype. Tie visual contact and sound to the same presentation event. The player can interrupt cosmetic recovery as soon as the rules allow another action.

| Moment | What the room should see | What the room should hear | How to check it |
|---|---|---|---|
| Move, turn, stop | Face the destination promptly. Add weight with a small torso lean and trailing apron. Settle on a planted foot. | Soft material-specific steps; fewer audible steps as other cooks join. | Trace a tight corner carrying a box. Feet and shadow follow the real path. |
| Pick up / put down | Reach, transfer at hand contact, then settle the object. Preserve its identity through a fast reversal. | Rice scoop scrapes, tray lands with a short tap. Accent the transfer once. | Scrub the handoff frame by frame. Exactly one owner and one visible item throughout. |
| Chop / portion | Show an upstroke, readable contact pose and recoil. Change the ingredient shape on the authoritative completion beat. | Record blade-on-board attacks with several takes. Align the transient with contact and vary repeated hits slightly. | Mute it and count the contacts. Then listen with eyes closed and identify the completion. |
| Heat / ready / danger | A restrained simmer loop gives way to a distinct ready shape; escalating danger adds a local symbol and changing cadence. Leave food visible through steam. | Quiet cooking bed, one ready accent, then spaced danger pulses. Stop the loop immediately when the vessel leaves. | With two active stations, point to the threatened one in mono and with sound muted. |
| Assemble / pass | Ingredients occupy fixed slots in the box. On transfer, the receiving pose and new owner marker resolve together. | Paper rustle and a short placement sound; distinguish handoff from successful sale. | Have a third player name what is missing while the two cooks exchange the box. |
| Serve | Close the box, move it over the service edge, acknowledge the matching ticket, then update the score. | One brief service signature, such as a counter bell with a paper snap. | Serve identical dishes quickly. Each accepted order clears exactly one ticket. |
| Invalid action / recovery | Keep the item visible. Mark the rejecting station and briefly show what it accepts. | A soft dry tap. Reserve stronger sounds for events everyone needs to act on. | A novice should correct the attempt without asking whether the phone disconnected. |

**Timing experiment.** At 60 fps, try a pickup with two frames of reach, contact on frame three, and four frames of settle. Compare it with a snappier variant in the same input recording. These are audition values. Input acknowledgement on the phone should appear on its next rendered frame where practical. The host confirms the actual exchange. Reconnection should restore the current item and station state without replaying an old sale or warning. Record phone and TV in the same camera shot to separate input delay from slow-looking animation.

**Mix for people talking.** Route music, ambience, actions and warnings independently. Keep the melodic material sparse around the pitch range of the ready cue. Try a gentle rhythmic layer for the last stretch of service instead of accelerating every cue. Prioritise danger, then handoffs and service, then routine work. Cap simultaneous chopping voices and merge redundant ambient loops. Play shared results through the TV; reserve optional phone vibration for personal confirmation. Test on TV speakers at conversational volume with two people actually calling orders. Verify that every critical sound also has a visible source and state. For the browser, unlock audio on a user gesture and retest after a tab suspension. [MDN Web Audio guidance](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)

## Build one reviewable slice

1. **Inventory the recovered game.** Capture one complete order with game audio on the actual TV and phone. Write down existing state names, camera limits, renderer, asset format and target devices. Mark each proposed cue as present, unclear or missing. Pick the most frequent misunderstanding.
2. **Greybox one dish and one handoff.** Use existing input and rules. With flat materials and sound muted, a second player should identify who owns the food, its preparation state and the next station. Repair silhouette or blocking before commissioning finished assets.
3. **Author against the shipping camera.** In Blender, keep common units, floor origin, hand sockets and station contact heights. Keep tool contact poses as named actions and review an exported test scene in the browser. For a sprite renderer, bake fixed-camera directional sheets with consistent pivots; for a 3D renderer, test one rigged GLB for scale, clip boundaries and materials. Choose the path matching the recovered build. [Blender glTF exporter manual](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html)
4. **Record an original sound kit.** A phone recorder, board, scoop, tray and paper box are enough for the first pass. Use Audacity or REAPER to trim attacks, make seamless loops and level-match variants. Keep dry masters, provenance and export settings. Image generation is optional for early palette studies; use photographed utensils and one controlled lighting setup to establish consistent final forms.
5. **Integrate effects after state reads clearly.** Emit one short-lived puff at the source on a meaningful change. Pool repeated effects and bound their lifetime. First shed ambient particles and decorative motion under load. Preserve input, food identity and warnings. Profile frame time on the intended host during maximum simultaneous activity. At a chosen 60 fps target the entire frame has about 16.7 ms.
6. **Review the whole round with strangers to the design.** Pair a new player with an experienced one. Record the shared screen, hands and spoken calls with consent. Classify each hesitation as target, ownership, recipe, input or timing confusion. Fix the most repeated failure and replay the identical kitchen before expanding the menu.

## Proposed acceptance tests

| Test | Initial pass criterion |
|---|---|
| Two-second still from sofa distance | Four of five first-time viewers locate their cook, the active order and the station needing attention. Log the actual viewing distance. |
| Silent service | A new pair completes one order and notices one urgent station with audio muted. |
| Busy mix | With music, conversation and several actions overlapping, both players recognise the ready cue and can locate its source on screen. |
| Frame and input capture | At peak activity, record median and 95th-percentile frame times, phone acknowledgement and host confirmation. Inspect the worst five interactions and identify the delay source. |
| Resilience | After pausing or reconnecting during a transfer, both displays agree on owner and item state; the sale sound and score occur once. |
| Identity | In a five-second clip without titles, viewers can name the food or stall activity. Ask which detail gave it away and keep that detail legible in play. |

**First decision when local development returns:** watch a single existing round from the sofa, with a second person holding a phone. If they ask “did my tap work?”, start with contact feedback. If they ask “where is mine?”, start with composition and identity. If they ask “can you pass me the chicken?”, the presentation is already carrying its share of the work.
