# Shift House artwork

View the Shift House [mover comparison](neighbourhood-crew.webp), [furniture and display comparison](shift-house-furnishings.webp) and [all ten venue workshops](expanded-workshops.webp). The live game uses the indexed meshes described below. The original sprite and plate export is retained for historical illustrations.


[Compare the full-size views and browse the eight jobs](index.html). The shipped camera turns 20° in plan and looks down at 40°. The team views use the same orthographic projection. Each job is rendered from its own simulation rectangles. Stage photos include its own assigned furniture in the original starting positions.

## Legacy sprite sheets and posed print artwork

For the current stage geometry and job selector, use the live geometry export and expanded venue photography instructions below. The following recipe rebuilds the original sprite and print resources. Run the expanded photo pass last when rebuilding the entire asset collection.

Use Blender 5.2 and Pillow with WebP support. The crew for the staged photographs comes from the motion slice’s `crew.py`. Its separate exporter owns the player-motion artwork.

```sh
tools/agents/memcheck.sh render
blender -b --python-exit-code 1 --python design-gate/lift-lobby/art/render.py -- apps/web/src/games/lift-lobby/src /private/tmp/lift-lobby-render all
python3 design-gate/lift-lobby/art/pack.py /private/tmp/lift-lobby-render
```

- `venues.py` constructs the eight cutaways, their local streets, shared lorry and dedicated arrival set. `scene.py` supplies reusable fitted cabinetry, plants, windows and market stalls.
- `furnishings.py` finishes each moveable load and constructs the bi-fold counter. The counter has five poses on the same north-jamb hinge. Its fixed orientation uses column zero of the five `fold` rows. The 13 moveable furniture types each have 16 directions.
- `render.py` exports the 1,600 × 900 stage plates, projectors, collision masks, transparent sprite strips and posed print artwork. The projector matches Blender world coordinates with simulation south mapped to negative Blender Y. Furniture uses a 224 × 256 pixel cell, pivot [112, 174].
- `pack.py` writes full and half-resolution rooms and furniture, 540 × 304 furnished job photos, a 768 × 494 cover, and a 960 × 700 lorry receipt. The two 1,600 × 900 camera comparisons remain lossless PNGs.
- A detailed stage and its furniture atlas occupy up to 715,290 compressed bytes and 68.5 MiB decoded. At half resolution the figures are 443,980 bytes and 17.1 MiB. These measurements exclude crew, UI and audio.

## Live 3D geometry

The live renderer consumes indexed Blender geometry. Regenerate and verify the catalogue from the checkout with:

```sh
tools/agents/memcheck.sh render
blender -b --python-exit-code 1 --python design-gate/lift-lobby/art/export_meshes.py
python3 design-gate/lift-lobby/art/verify_meshes.py
```

Passing mesh names after Blender's `--` regenerates a subset, for example `stage-1 furniture-sofa`. The catalogue contains the furnished static geometry for eight venues, thirteen movable loads, five stall positions, eight animal trunks and five shared hand/foot parts. Each stage exports the streetscape and lorry tyres together, plus a separate suspended chassis and hinged tailgate. The carton flap, scatter cushions, fan head and dining tabletop have their own meshes. Forks and rolling tyres share two caster meshes across the wheeled loads. Placements, dimensions and materials come from the same construction functions as the job photographs. Small bevels, round segments and font triangles are tessellated for the gameplay camera.

Every .bin begins with ASCII LLM1 followed by two little-endian uint32 counts for vertices and triangle indices. Vertices are interleaved in 12 bytes: three signed int16 positions at 512 units per metre, three signed int8 normalized normals and three unsigned int8 sRGB components. Little-endian uint32 indices follow. Faces wind counterclockwise in the simulation's x,y,z coordinate system. Ground y increases towards the street, z points up. The centre of each load's floor footprint is its pivot, while the crew parts retain their authored local attachment coordinates. A neutral trunk faces +y.

## Expanded venues

The eight sites use the authoritative room, wall and fitted-furniture rectangles in the stage file. The Blender generator builds thresholds only along their solid segments. The access roads, canal, metro tracks, rooftop machinery, garden walk, freight drainage and theatre promenade sit outside the playable footprint. Inaccessible pockets between rooms carry lower surroundings with clearance from every walkable room.

The stage board and gallery use photographs of these meshes through the game renderer. To refresh them after the geometry and landmark animation have been integrated, run the following from the repository root.

```sh
node tools/lift-lobby/stage-photos.ts /private/tmp/lift-lobby-photos
python3 design-gate/lift-lobby/art/pack.py /private/tmp/lift-lobby-photos campaign
```

The full image and thumbnail both frame the whole job and its lorry. The capture also saves a close photograph of each working landmark for review. [Eight locations](expanded-stages.webp) · [Workshop close-ups](expanded-workshops.webp)
