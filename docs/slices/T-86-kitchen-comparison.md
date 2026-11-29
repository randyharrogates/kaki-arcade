# T-86 · Playable Kopitiam camera and handoff comparison

## Close-out

This local design experiment exercises TR-001 and TR-060 and measures aspects of PERF-001, PERF-010 and PERF-012. From the worktree, start `pnpm dev` with the host's LAN IP in `KAKI_HOST`. Open `/kitchen-comparison.html` on the host. Select **Replay handoff** to follow the same two inputs in the shipping sprite renderer and an original, instanced WebGL 2 kitchen. The comparison replays the scripted two-cook handoff. **Pair phones** opens the normal local lobby. Join with two controllers, start Wok the Fudge, and select Kopitiam first shift. The first human cook begins with the bowl in the comparison room.

The initial comparison used a fixed orthographic camera looking down at 60 degrees. The worktops, cooks, hands and bowl have geometry and use the depth buffer. The live scene focuses on identifying the carrier and recognising a transfer. Its materials, animation and station detail are prototype quality. The current kitchen includes its normal tickets, HUD and effects. This experiment does not establish visual parity or the cost of a fully featured 3D round.

The benchmark drives the actual simulation, checks the final owner, times three moving handoffs with each renderer in isolation, then times 120 keyboard actions per renderer that each change bowl ownership. A separate run uses two emulated touch controllers, the normal lobby and WebRTC transport. It checks ownership at the handoff counter in the simulation and the receiving player's inventory before recording 100 touch events and their matching input steps. Reported frame intervals come from requestAnimationFrame. The touch timings end at simulation-step entry; the feedback timing samples the pressed control style. Display scan-out, real handset touch hardware and the TV remain unmeasured.

From this worktree with the local stack running, repeat the runs sequentially:

```sh
node spikes/tabao-kitchen-comparison/measure.mjs http://127.0.0.1:5490/kitchen-comparison.html
node --import ./tools/perf/hooks.mjs spikes/tabao-kitchen-comparison/paired.mjs http://192.168.0.8:5490
```

Use the LAN origin advertised by the dev server for the paired run. [Counter handoff](../../uat/evidence/T-86-kitchen-comparison/counter.png) · [Second cook holding bowl](../../uat/evidence/T-86-kitchen-comparison/handoff.png) · [Renderer measurements](../../uat/evidence/T-86-kitchen-comparison/measurements.json) · [Paired input samples](../../uat/evidence/T-86-kitchen-comparison/paired.json)

In the initial comparison on the Apple M3 using Chrome 158.0.8127.37, both renderers recorded a 16.7 ms p95 interval during the moving handoffs. The 120 keyboard transfers per renderer took 15.5 ms at p95 in both modes. With both renderers active and two emulated controllers, the 100 presses took 13.1 ms p95 to host simulation-step entry and 16.4 ms p95 to the controller’s pressed-style observation. The prototype does less presentation work than the shipping game.

## Perspective stall revision

In all three Switch reference frames, the far worktops occupy less screen width than the near ones. The front wall has a visible face, the centre partitions overlap work surfaces, and the neighbouring rooms and street extend beyond the cooking area. The first prototype's parallel edges, uniform tile grid and blank surround gave few of those cues.

For the comparison only, the camera now looks down at 48 degrees with perspective. Directional shadow mapping makes the red and blue cooks, cabinets and bowls cast onto the surrounding geometry. An original louvred kopitiam wall, tiled work aisle, striped awning, stools and an adjacent covered walkway place the handoff in a setting. The original Kopitiam first shift collision layout and handoff route are preserved. Its broad open aisle still looks different from the partitioned kitchen in the references. The scene uses simplified prototype materials and props.

[Revised counter still](../../uat/evidence/T-86-kitchen-comparison/perspective-stall/counter.png) · [Revised handoff still](../../uat/evidence/T-86-kitchen-comparison/perspective-stall/handoff.png) · [Revised renderer measurements](../../uat/evidence/T-86-kitchen-comparison/perspective-stall/measurements.json) · [Revised paired input samples](../../uat/evidence/T-86-kitchen-comparison/perspective-stall/paired.json)

During the revised moving handoff the sprite renderer measured 16.7 ms p95 per frame and the live renderer 16.8 ms, with 477 intervals apiece and zero above 50 ms. Keyboard-to-ownership p95 measured 16.8 ms and 16.0 ms respectively. With both renderers active, 100 emulated phone presses took 11.2 ms p95 to simulation-step entry and 17.0 ms p95 to the observed controller pressed style.

Review: clean

## Requests

Randy to review the playable board before changing the approved rendering approach. The release assessment requires production Chrome on the reference 60 Hz display, the busiest eight-player level and the separate physical TV and phone checks in PERFORMANCE.md.

## Full-stage prototype

Randy selected the perspective stall and requested a playable stage with the original layout. The full-stage entry reads the authored Zi char full house level and runs its existing 210-second round, orders, recipes, scoring, bot actions, fires and moving trolley. The 3D TV renderer uses the selected cook heads and projects carry, workstation and hazard cues onto the same playing field.

Open `/kitchen-comparison.html?room=full` on the host TV and scan its QR code with a phone on the same network. On the phone choose Wok the Fudge, co-op, and Zi char full house. The earlier shift link also opens pairing.

The eight-controller run on Apple M3 and Chrome 158.0.8127.37 reached the regular room results. Its 12,549 browser frame intervals measured 16.7 ms p95 with zero over 50 ms. Across 104 touchscreen presses over WebRTC, touch-to-host-step entry measured 16.8 ms p95 and touch-to-controller pressed-style observation measured 16.0 ms p95. The eight controller pages shared the host computer. Physical phone input, TV display delay and wireless-network variation require a hardware session.

[Eight-controller view](../../uat/evidence/T-86-kitchen-comparison/full-house/room.png) · [Room frame timings](../../uat/evidence/T-86-kitchen-comparison/full-house/room-frames.json) · [Controller timings](../../uat/evidence/T-86-kitchen-comparison/full-house/room-latency.json) · [Keyboard shift](../../uat/evidence/T-86-kitchen-comparison/full-house/full-shift.png) · [Keyboard results](../../uat/evidence/T-86-kitchen-comparison/full-house/completed.png) · [Keyboard run timings](../../uat/evidence/T-86-kitchen-comparison/full-house/full-shift.json)

To repeat the two checks, run each separately against the same running LAN host:

```sh
node spikes/tabao-kitchen-comparison/test-shift.mjs http://192.168.0.8:5490
node --import ./tools/perf/hooks.mjs spikes/tabao-kitchen-comparison/test-room.mjs http://192.168.0.8:5490
```

Review: clean

The verified keyboard run followed one pineapple through pickup, loading a chopping board, holding the work control, collection and throwing. Pause stopped the round clock. After resume, all 12,600 ticks completed with 13 orders served and 990 points, and Play again started a fresh shift. Across 12,317 frame intervals after resume, p95 was 16.7 ms with zero above 50 ms.

## Kitchen artwork and action revision

The full-stage tickets now show the original dish illustrations and the raw ingredients from each order's recipe. The cooking gauge uses a cream bezel and a segmented green fill. During inspection the previous implementation put food at the same height on every worktop, hiding noodles below the wok. Each station now positions its contents at its working surface. The wok uses a dark steel bowl, burner and wooden handle. The grill has an open grate. Pantry and prepared ingredients share their meshes with held food and finished dishes. Containers, noodle width, cut surfaces, skewers and sauce colour distinguish foods at play scale.

The cook's arms, legs and tools use the simulation's facing, velocity, dash cooldown, flight and station worker. A cook can leave an automatically heating wok. Stirring and tossing accompany active work there. Reduced motion keeps functional poses and item transport. The side-by-side stroke samples below use staged working views to show the tool trajectory across four ticks.

[Earlier stage](../../uat/evidence/T-86-kitchen-comparison/full-house/full-shift.png) · [Illustrated tickets and kitchen](../../uat/evidence/T-86-kitchen-comparison/cooking-art/stage.jpg) · [Chopping and frying strokes](../../uat/evidence/T-86-kitchen-comparison/cooking-art/strokes.png)

Review: clean

The live keyboard check captured kway teow at the working wok during an ordinary eight-cook shift. In the local eight-controller Chrome run on Apple M3, 12,571 frame intervals measured 16.7 ms p95 with zero over 50 ms. Across 104 emulated touches, simulation-step entry measured 11.4 ms p95 and controller pressed feedback measured 15.9 ms p95. These samples include the revised rendering workload.

[Live wok and tickets](../../uat/evidence/T-86-kitchen-comparison/cooking-art/live-wok.png) · [Frame timings](../../uat/evidence/T-86-kitchen-comparison/cooking-art/room-frames.json) · [Controller timings](../../uat/evidence/T-86-kitchen-comparison/cooking-art/room-latency.json)

## Recipe guidance, pickup and dash

TR-033 destination brackets and seat numbers now use the same cached acceptance grid as the original TV renderer. Nearby human cooks also see the available interaction controls. The laksa ticket gives the Soup, noodles and bowl sequence, and the pot indicates when to add raw noodles or take the finished soup. The plating counter displays the next toast-set assembly step. A filled cup can be added to a toast plate, or the cook can bring the prepared toast plate to a filled cup. Loose brew requires a cup. After lifting the finished set, the cook gets a service prompt for an open order.

The dash uses a launch lean, split stride, braking pose and a dust trail anchored at the previous published position. Reduced-motion mode omits these cosmetic movements. A real keyboard pickup and dash exercised the TV indications. The ready-broth screenshot uses a staged view. Tests covered both recipes through service, both toast assembly directions, and accepting-station visibility.

[Station destinations](../../uat/evidence/T-86-kitchen-comparison/recipe-cues/destinations.jpg) · [Laksa ticket and pot](../../uat/evidence/T-86-kitchen-comparison/recipe-cues/laksa.jpg) · [Keyboard dash](../../uat/evidence/T-86-kitchen-comparison/recipe-cues/dash.png)

Review: clean

## Mobile controllers

Randy selected phone-only play for this kitchen on 29 November. This revises the Wok Kaki local participation choice in D-230. Its arcade metadata uses the existing spectator role for a local seat. The prototype lobby accepts phone pairing, and the historical quick-shift URL opens that same lobby. The visual comparison still runs its automatic handoff. Earlier keyboard run measurements above describe the retired prototype.

Verified a single emulated phone joining from the old shift URL, selecting Zi char full house, moving, picking up pineapple, chopping, collecting and throwing it. The phone dash test also pressed movement, dash and pause on the TV and checked the cook position, dash cooldown and pause panel. Mobile menu forwarding, the tutorial skip and face-button prompts were exercised in Chrome. The 600-frame art sample recorded 16.7 ms p95.

[Mobile stage](../../uat/evidence/T-86-kitchen-comparison/phone-controls/stage.jpg) · [Phone-triggered dash](../../uat/evidence/T-86-kitchen-comparison/phone-controls/dash.png)

Review: clean

## Cooking and handoff animations

The mobile stage animates the steps Randy selected for laksa, the toast and kopi set, dashing, throwing and catching, wok frying, chopping and serving. Simmer, spreading and chopping follow station progress. Transfers follow the item identity between published snapshots. The host keeps a short-lived copy of the served order card so a second ticket for the same recipe stays in place. Reduced motion retains the served confirmation.

A Chrome test joins through the mobile controller and renders nine sequences from staged game snapshots. It checks two tickets for the same dish, an expired order, service and a catch between host updates, and placing a completed set back on a counter. The recipe and host model suites passed 76 tests. The scope remains the local 3D prototype.

[Action frames](../../uat/evidence/T-86-kitchen-comparison/mobile-motion/action-frames.png) · [Served ticket](../../uat/evidence/T-86-kitchen-comparison/mobile-motion/served-ticket.png)

The eight-controller room reached results after a full shift on the Apple M3. Chrome recorded 12,555 frame intervals, 16.7 ms p95, 16.8 ms maximum and zero above 50 ms. In 104 emulated touches, p95 was 15.1 ms to host application and 15.7 ms to controller feedback. The benchmark exercised movement and action input. The isolated animation test exercised catches, including the final reach adjustment. Physical handset, Wi-Fi and TV display latency require a device run.

[Eight-cook room](../../uat/evidence/T-86-kitchen-comparison/mobile-motion/room.png) · [Frame intervals summary](../../uat/evidence/T-86-kitchen-comparison/mobile-motion/room-frames.json) · [Input samples](../../uat/evidence/T-86-kitchen-comparison/mobile-motion/room-latency.json)

The repository ESLint/TypeScript project excludes the spike directory. All five changed JavaScript files passed Node syntax checks.

Review: clean

## All maps and team kitchens

The normal host and phone-only prototype link now load the same 3D kitchen for the tutorial, eight selectable co-op shifts and three team arenas. Each map supplies its original collision tiles, workstations, menu and twists. Teams have separate order queues, serving confirmations, coloured kitchen trim and published standings. Pass counters, lunch rush, moving trolleys, shared pantry stock, trade counters, gold orders and airborne sabo plates follow the selected map. The tutorial retains step instructions, a checklist, highlighted work targets and the phone skip action.

Chrome mounted all twelve maps through the registered host screen. On each arena the regression test served one of two matching tickets with the same order ID in different kitchens. Two emulated phones independently moved their cooks in Pasar trade through the regular host lobby. A second browser run picked up, chopped, collected and threw an ingredient in Zi char full house. The catalogue sweep uses published game views; the two controller runs exercise the room transport. The registry, level and versus suites passed 124 tests. Type checks, design lint, changed TypeScript and UAT helper lint, and the production web build passed.

[All twelve maps](../../uat/evidence/T-86-kitchen-comparison/all-maps/catalogue.jpg) · [Two-phone team room](../../uat/evidence/T-86-kitchen-comparison/all-maps/team-room.jpg)

Review: clean

## Anime cook studies

The ImageGen original crew and the approved festival reference are paired with sixteen rigged studies in the [native Blender workbench](../../design-gate/wok-kaki-anime/README.md). The web kitchen loads reduced versions of these meshes through its shared renderer. The expansion uses the selected cook's encrypted asset capability from the joined phone, and the original crew uses rendered portraits. The two-phone team test selects Jun from the connected phone, reopens the picker, starts Pasar trade and moves both cooks independently. Studio proof verifies that the elbow deforms vertices on every imported rig.

The boards define the art standard; the studies still need more individually sculpted facial expressions, hair masses and cloth folds. This slice does not close final-art acceptance.

### Jun likeness pilot

The Jun build uses individual body contours, face and hair surfaces and finger weights. Two generated neutral views supply the paint. The kitchen compiler groups her geometry by painted material. The original festival illustration is authoritative for the visible design. The rear view is an interpretation. The catalog and other encrypted models retain their keys.

Review the [reference and posed Blender model](../../design-gate/wok-kaki-anime/jun-pilot/comparison.jpg), [portrait](../../design-gate/wok-kaki-anime/jun-pilot/face.png), [Teams room](../../design-gate/wok-kaki-anime/jun-pilot/room.jpg) and [station stroke](../../design-gate/wok-kaki-anime/jun-pilot/stroke.webp). The Teams capture uses two browser phone controllers and the regular passcode picker. The stroke uses a controlled station-progress sequence with the selected player's unlocked skin and the kitchen renderer. Artist sign-off is pending.

Technical pilot review: clean. The independent reviewer compared the jaw and neck, low and high cleaver frames, weight packing and encrypted model integration.

### Jun’s kitchen actions and expression

Jun's front texture now lowers her upper eyelids, shifts her gaze and lifts one lip corner. Her 53-joint rig animates the spine, head, wrist, fingers, knees and feet. The cleaver follows one grip during lift, cut, contact and recovery. Check the [controller video and 33-action library](../../design-gate/wok-kaki-anime/jun-actions/README.md).

The co-op test unlocked Jun, collected pineapple, chopped it with the phone work button, retrieved it and threw it. The paired Teams test unlocked Jun, moved both seats and checked blade height and overlap against the ingredient at eight headings and two distances. The other library poses use controlled renderer snapshots. On the final local co-op recording, 181 host animation-frame intervals had median and p95 of 16.7 ms. One browser-controller press took 35.1 ms to appear as work on the host. This is a local diagnostic measurement.

Review: clean for the addressed contact, ownership, maximum-reach and event-timestamp findings. Randy's visual sign-off is pending.

### Revised walking, dashing and item transfers

Jun plants her support ankle in world space and plans the next landing from the distance traveled. The renderer adjusts her pelvis height to keep the planted leg within reach. Dashing transitions through push-off, suspension and landing. Prepared sets and bowls have two supporting hands, while loose ingredients use her throwing hand. Direct transfers use an item path shared by giver and receiver. A throw gathers at the carrying hand, releases and joins the published flight.

The paired renderer checks planted ankle positions through full-speed walking and stopping against their world-space targets (maximum permitted error 0.035 tiles). The phone-controller shift exercised pickup, carry, work, collect, throw and dash. The handoff and receiving poses in the close-up reel come from controlled paired-room snapshots. [Movement close-ups](../../design-gate/wok-kaki-anime/jun-actions/movement-review.mp4) · [Controller recording](../../design-gate/wok-kaki-anime/jun-actions/live-movement.mp4)

Review: clean on the walking reach, dish transition and dash-reset findings.

### Walking arm swing

Jun's free arms swing from the shoulders, following opposite-foot placement through the stance phase. The forearm trails the upper arm, the wrist follows its direction and the fingers have a slight resting curl. Holding a loose item leaves one free arm. Grips, passing and service retain their action targets. The [side-by-side recording](../../design-gate/wok-kaki-anime/jun-actions/walking-hands.mp4) uses the same controlled kitchen views for both versions. The paired Teams renderer capture passed; the separate controller recording ran out of temporary disk space before writing the new video.

Review: clean. Reduced-motion service retains its forward reach.


### Confirmed sixteen-cook roster

Each cook has a separate 53-joint skinned mesh and 33 named Blender actions. The original eight wear their approved hawker workwear. Festival selections use the existing encrypted catalog. Mesh detail and the separate texture charts follow the confirmed front, rear and supplementary profile references. The native action libraries pack their textures. The real kitchen continues to solve grips, feet and chopping contact relative to live objects.

The two-controller Teams capture exercises the ordinary passcode picker, reloads its saved selection, starts Pasar trade and moves both cooks. The renderer inspection then exercises each of the 16 skins against the same action fixtures. At the chopping station it checks the blade against the board and ingredient from eight headings at two approach distances. The exported GLB audit reconstructs each pose through the skeleton hierarchy, checks joint positions and polar rotations, validates skin weights and triangle indices, and compares the frame timestamps to the original kitchen samples. See the [authoring and verification commands](../../tools/blender/anime-cooks/SOURCES.md).

The [roster overview](../../design-gate/wok-kaki-anime/roster/roster.jpg) and four pose sheets show model renders. The studio action scenes omit kitchen props. From top to bottom the motion reel uses the two rows of original cooks and the two rows of festival cooks in the approved concept order.

On the development Mac the revised 1080p Teams stage with Cap and Jun had a 16.8 ms p95 host frame interval across 600 intervals, with zero above 50 ms. All 12 browser-controller stick movements produced an observed movement frame. Median controller pointer event to first observed host movement was 20.8 ms, maximum 24.9 ms. The two controller pages shared the host computer. These diagnostic measurements exclude physical handset touch, wireless traffic and display scan-out. [Measurements and stage capture](../../uat/evidence/T-86-kitchen-comparison/confirmed-roster/)

The fitted heads use the drawings' eye and chin heights, skull widths and registered lateral portraits. The costume pieces include rear apron bows, pockets and service towels, fitted lenses and frames, headpieces and earrings, and the individual festival wraps. Separate palms and fifteen finger joints per hand follow measured cuff and knuckle positions. The fitted-rig capture uses Makcik's actual cuff openings, preserving the embroidery and full skirt. The comparison boards pair each approved drawing and a frontal Blender render at the same scale, plus face crops.

Review: clean for the playable sixteen-cook prototype. The final portrait pass checked the cheeks, curls and hoops on Auntie, the single visors on Cap and Mina, Bun’s apron neckline, the swept ponytail on Mei and the paired buns and gold cuffs on Kavi. The front, profile, rear and action renders were inspected against the source sheets. At portrait scale, individual locks are broader than the illustration and studio lighting changes the contrast around the eyes.

### Live 3D production path

The host opens the shared WebGL kitchen in tutorial, co-op and Teams play. The selector thumbnails show renders of the stages. The cook picker displays portraits rendered from the new models. The production asset manifest keeps the round music and omits the legacy Wok sprite and level-bake atlases. The host loads the playing cooks only, and all sixteen packed payloads reconstruct the original runtime GLBs byte for byte. [All maps, browser controller evidence and transfer accounting](../../uat/evidence/T-86-kitchen-comparison/3d-only-maps/).

Review: clean for the 3D-only production route and preparation gate. The clock waits for the current roster after selection and reconciles admissions received during loading. The two-controller test verified zero cook downloads before confirmation, then compared 528 captured actions in the playable renderer. All sixteen decoded game models match their previous approved runtime GLBs byte for byte.
