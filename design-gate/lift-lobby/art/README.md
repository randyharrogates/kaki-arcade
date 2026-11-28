# Lift Lobby art

Open [the camera board](index.html) to compare the two full-resolution renders of First Flat. Option A supplies the camera for all eight shipped courses.

The miniatures and scenery are original geometry. The visual brief called for a furnished cutaway building, an identifiable truck bay, distinct carriers at television distance, consistent daylight, material and silhouette separation, and natural contact shadows. The source screenshots also show job selection and completion screens. Those surfaces belong to the host UI.

## Rebuild

From the repository root, with Blender and Pillow available, use a scratch directory for the intermediate PNGs.

```sh
tools/agents/memcheck.sh render
blender -b --python-exit-code 1 --python design-gate/lift-lobby/art/render.py -- apps/web/src/games/lift-lobby/src /private/tmp/lift-lobby-render all
python3 design-gate/lift-lobby/art/pack.py /private/tmp/lift-lobby-render
```

The renderer reads the same stage rectangles, cargo dimensions and starting positions as the simulation. It creates eight 1,400 × 900 backgrounds, two four-mover camera studies, seven furnished previews, and separate transparent strips for the furniture and crew. The packer combines those strips into the runtime WebPs and produces thumbnails from the furnished views. The shared host assets are under `apps/web/src/games/lift-lobby/host/art/`. The runtime projection and sprite pivots come from the generated manifest. The alterable market counter has its own sprite row.

Each frame begins with its baked background. Moving sprites use 16 furniture directions and eight mover directions, with idle, braced carry, step and carry-step poses for all eight seats. Each viewport uses the same source images. Manifest polygons permit the renderer to paint an intervening wall back over a character or item. A background comprises 1,260,000 pixels, or 4.81 MiB decoded as RGBA. Compressed transfer sizes and TV frame time depend on the asset set loaded and the host hardware.
