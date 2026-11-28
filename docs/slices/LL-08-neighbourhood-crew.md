# LL-08 · Neighbourhood moving crew

LL-006 and LL-008. Eight original Blender models share the movement rig and furniture contacts. Each has a different head, tail or feather silhouette, working jacket, equipment, ready gesture and delivery celebration.

## Close-out

- The smooth-coated otter carries a towline, the oriental pied hornbill wears a marshal’s radio, the Sunda pangolin has packing tape and the community cat carries the caretaker’s keys. The long-tailed macaque has a dispatch satchel, the wild boar wears a rigger’s reflective band, the common myna carries a pencil and tally, and the Asian water monitor wears a surveyor’s plan tube.
- The [rendered selection board](../../design-gate/lift-lobby/art/neighbourhood-crew.webp) compares a 62%-width studio portrait with the play-scale atlas illustration. The first treatment exposes each mover’s working gear. The same model produces its 320 × 320 transparent portrait and sixteen gameplay bearings.
- The selected model controls the jacket, forearms, trunk and gestures. The seat number and seat-colour ring still identify the phone. Saved gameplay recorded before selection uses its seat to resolve the mover.
- Opening poses last 52 ticks. A nearby accepted delivery gives idle, empty-handed movers a 33-tick signature cheer. Movement, holding, reach, throw and release take priority. Reduced-motion mode suppresses the cosmetic gestures. A regression test compares all eight opening poses, celebrations and hand contacts at the same simulation ticks.
- The production sculpt is scripted in Blender with matte materials and the existing studio and orthographic lighting. Export the atlas and portraits with `crew_atlas.py` and `crew_portraits.py`. Run `crew_pack.py ATLAS_DIR APP_ART_DIR` then `crew_board.py PORTRAIT_DIR APP_ART_DIR BOARD.webp` with Pillow.

The eight targeted motion tests and the workspace TypeScript build passed in the persistent issue checkout. The eight job photographs rotate through the crew and show the actual paired carry for their route. The game cover and lorry receipt also use the animal models. Rebuild those ten images using the `crew-photos` mode of `render.py` and `pack.py`.

Run `node tools/lift-lobby/record.ts OUTPUT_DIRECTORY crew` on the merged game. Two full-size 4v4 films pick different characters through the game’s normal crew action. Together they put all eight animals on the same sofa, on the same route. Each team turns the load through 360 degrees in the loading bay before setting it down. The camera holds its gameplay position so the far carrier passes behind the sofa and each end is visible from the rear. Each input log records the cast in seat order.

## Requests

Integrate with LL-09’s phone claims and TV lineup. Verify character changes, reconnect, seat colour and two-hand grips in the merged eight-seat room.

Review: clean
