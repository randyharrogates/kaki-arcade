# Jun’s kitchen actions

[Compare the walking arm swing](walking-hands.mp4) · [Movement and handoffs](movement-review.mp4) · [Phone-controller movement](live-movement.mp4) · [All 33 actions](all-actions.mp4)

[Face comparison](expression.jpg) · [Controller-driven chop close-up](live-chop-close.mp4) · [Full kitchen recording](live-chop.webm) · [Side view of the stroke](chop-side.webp)

Jun uses one 53-joint character throughout co-op, tutorial and Teams play. The kitchen animates the rig using the actual cook, dish and station positions. Her cleaver, spatula, spoon, rice paddle and sponge are kitchen geometry. This lets her turn to a workstation and use either side of an aisle. Automatic cooking continues after she steps away.

The action sheets show six samples from each editable take. [Movement and pickups](actions-1.jpg) · [Transfers, throws and cooking](actions-2.jpg) · [Drinks, assembly and service](actions-3.jpg) · [Returns and Teams interactions](actions-4.jpg)

The local [Jun-actions.blend](Jun-actions.blend) contains the character with all takes in the Action Editor. Select the armature, choose an action named **Jun | …**, and play its frame range at 60 fps (1–55 for the extended movement and transfer takes, 1–25 for station work). Each take is a short skeletal motion sample. The actual kitchen owns the utensils, food, work timing and the player's travel through the stage.

## Reproducing the library

Run the paired host test with the prototype URL, the existing festival passcode on stdin and `JUN_ACTION_CAPTURE` set to a private output JSON path. The test captures Jun's skin matrices from WebGL, exercises the controller unlock, and checks cleaver contact from 16 approaches. Run this Blender command with the studio GLB, captured JSON and desired output file.

```sh
blender -b --python-exit-code 1 -P tools/blender/anime-cooks/jun_actions.py -- jun.glb poses.json Jun-actions.blend
```

The controller video comes from the separate co-op shift test with `JUN_PHONE_CHOP` set to the video output path. The action sheets use controlled game-state sequences in the paired Teams renderer.
