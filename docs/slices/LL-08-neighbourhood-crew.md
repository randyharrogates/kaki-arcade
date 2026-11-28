# LL-08 · Neighbourhood moving crew

LL-006 and LL-008. Eight original Blender models share the movement rig and furniture contacts. Each has a different head, tail or feather silhouette, working jacket, equipment, ready gesture and delivery celebration.

## Close-out

- The smooth-coated otter carries a towline, the oriental pied hornbill wears a marshal’s radio, the Sunda pangolin has packing tape and the community cat carries the caretaker’s keys. The long-tailed macaque has a dispatch satchel, the wild boar wears a rigger’s reflective band, the common myna carries a pencil and tally, and the Asian water monitor wears a surveyor’s plan tube.
- The [rendered selection board](../../design-gate/lift-lobby/art/neighbourhood-crew.webp) compares a 62%-width studio portrait with the play-scale atlas illustration. The first treatment exposes each mover’s working gear. The same model produces its 320 × 320 transparent portrait and sixteen gameplay bearings.
- The selected model controls the jacket, forearms, trunk and gestures. The seat number and seat-colour ring still identify the phone. Saved gameplay recorded before selection uses its seat to resolve the mover.
- Opening poses last 52 ticks. A nearby accepted delivery gives idle, empty-handed movers a 33-tick signature cheer. Movement, holding, reach, throw and release take priority. Reduced-motion mode suppresses the cosmetic gestures. A regression test compares all eight opening poses, celebrations and hand contacts at the same simulation ticks.
- The production sculpt is scripted in Blender with matte materials and the existing studio and orthographic lighting. Export the atlas and portraits with `crew_atlas.py` and `crew_portraits.py`. Run `crew_pack.py ATLAS_DIR APP_ART_DIR` then `crew_board.py PORTRAIT_DIR APP_ART_DIR BOARD.webp` with Pillow.

Eight targeted motion tests, the web application TypeScript project, changed-file ESLint and design lint passed. In this worktree the full TypeScript build also reports an unrelated generic-settings incompatibility in the Rabakz performance fixture at `tools/perf/assessment.test.ts:44`.

## Requests

Integrate with LL-09’s phone claims and TV lineup. Verify character changes, reconnect, seat colour and two-hand grips in the merged eight-seat room.
