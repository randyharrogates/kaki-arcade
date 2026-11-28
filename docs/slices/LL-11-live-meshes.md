# LL-11 · Live Blender geometry

## Close-out

Converted the authored neighbourhood, every movable load and all eight animal movers into indexed live triangles. The runtime loads a model once per stage or prop and can transform it each frame. Colour and smooth/hard surface normals come from the original Blender collection. Signs and nested lorry instances are included. Runtime hands, soles and trunks can follow continuous body yaw and the physical grip points.

The [mesh source and reproduction steps](../../design-gate/lift-lobby/art/README.md#live-3d-geometry) describe the standalone per-model byte layout. The independent binary reader checks all 39 assets for their complete names, byte lengths, indices, face winding, normals, nonzero area and authored palette.

The [two-camera Blender proof](../../design-gate/lift-lobby/art/live-mesh-camera.webp) reads the exported binary vertices and reconstructs First Flat with its live furniture. The second camera exposes another side of the walls and cargo. The original shared view keeps the carry route and lorry clear. This is an asset-level shaded proof. Browser performance and lighting are checked with the live renderer. The complete catalogue weighs 3,931,989 gzip bytes and comprises 522,868 non-degenerate triangles.

## Requests

Verify the imported geometry, contact shadows and silhouettes on the actual game camera after integrating the renderer and physics. The mesh catalogue supports all eight live 3D stages under LL-003, LL-006 and LL-009.

Review: clean
