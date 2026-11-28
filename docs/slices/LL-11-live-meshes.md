# LL-11 · Live Blender geometry

## Close-out

Converted the authored neighbourhood, every movable load and all eight animal movers into indexed live triangles. The runtime loads a model once per stage or prop and can transform it each frame. Colour and smooth/hard surface normals come from the original Blender collection. Signs and nested lorry instances are included. Runtime hands, soles and trunks can follow continuous body yaw and the physical grip points.

The [mesh source and reproduction steps](../../design-gate/lift-lobby/art/README.md#live-3d-geometry) describe the standalone per-model byte layout. The independent binary reader checks all 39 assets for their complete names, byte lengths, indices, face winding, normals, nonzero area and authored palette.

## Requests

Verify the imported geometry, contact shadows and silhouettes on the actual game camera after integrating the renderer and physics. The mesh catalogue supports all eight live 3D stages under LL-003 and LL-006.
