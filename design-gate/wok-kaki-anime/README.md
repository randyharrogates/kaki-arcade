# Wok Kaki character art standards

Open **Cast.blend** in Blender. The opening scene displays both complete ImageGen sheets.
Use the scene selector to choose any of the sixteen named cooks. The image on the left
is that cook's reference. The rigged mesh on the right is the editable study. Use Frame
All in the 3D Viewport to fit the pair. Reference images are packed inside the file.
The standard applies to the original eight and the festival expansion on every kitchen map.

[Original eight](../../assets/src/images/concepts/original-eight-anime.png) ·
[Festival eight](../../assets/src/images/concepts/hawker-eight-jun-activewear.png) ·
[Originals comparison](originals-comparison.jpg) · [Festival comparison](festival-comparison.jpg)

## What to judge

Compare the face in profile and three-quarter view, weight through the shoulders and hips,
hair silhouette, garment volume at seams and folds, and readability at kitchen-camera scale.
The reference poses communicate personality. The studies use an open rigging pose to
make the hands, seams, and clothing clear. The illustrated poses and expressions, cloth
drape, and individual hair masses need further sculpting before final character sign-off.

Both ImageGen sheets are front or three-quarter illustrations. Hidden costume surfaces
and the backs of the hairstyles are interpretations. Separate approved turnaround drawings
would resolve those details.

## Rebuild

The authoring steps and source licenses are in [the model sources](../../tools/blender/anime-cooks/SOURCES.md).
After building all masters, run the following from the character tools directory.

```sh
python3 reference_tiles.py /tmp/cook-masters
blender -b --python-exit-code 1 -P reference_scene.py -- /tmp/cook-masters /tmp/Cast.blend
python3 comparison.py /tmp/cook-stills /tmp/cook-proofs
```
