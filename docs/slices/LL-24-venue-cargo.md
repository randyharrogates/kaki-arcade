# LL-24 · Eight venue loads

LL-004, LL-006 and LL-009.

## Close-out

Each stage has one signature pickup in its expanded rooms. The load uses the original box or crate physics, with an individually modelled Blender object, a matching manifest image, its own grip prompt and an accurate receipt entry. Ordinary cartons keep their flap animation. The new gong, tins and other rigid loads use their own intact mesh. The renderer loads the active venue’s model alongside the room.

Rebuild the eight indexed meshes with the normal Blender exporter. Run `python3 design-gate/lift-lobby/art/venue_icons.py` to regenerate the transparent atlas directly from the shipped triangles and colours.

## Requests

Integrate with the signature marker in the expanded stage manifests and verify it in live play.

All 136 integrated game and replay checks passed. Solo, four-mover co-op and asymmetric four-versus-four cleared every new layout. A paired phone also walked across the Office Hours skybridge and collected its signature cassette. [Campaign runs](../../uat/evidence/LL-21-neighbourhood-plans/campaign/README.md) · [Recorded phone walkthrough](../../uat/evidence/LL-21-neighbourhood-plans/print-studio/REPORT.md)

Review: clean
