"""Render the shared-grid handoff from the production anonymous Blender card back.

blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/blender/card_handoff.py
Pillow, used by the existing atlas pipeline, packs the eight RGBA poses into one strip.
"""
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cards


def render():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cards.B.K.STYLE = 'matte'
    cards.B.K.lights()
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.seed = 8
    scene.cycles.transparent_max_bounces = 32
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    cards.camera(scene)
    back = cards.face('A', 's', back=True)
    # The backing model contains its own eight soft shadow planes. Their footprint
    # stays on the felt as the striped paper lifts away from it.
    shadows = [obj for obj in back.children if any(
        mat and mat.use_nodes and any(node.type == 'BSDF_TRANSPARENT' for node in mat.node_tree.nodes)
        for mat in obj.data.materials)]
    assert shadows
    for shadow in shadows:
        world = back.matrix_world @ shadow.matrix_basis
        shadow.parent = None
        shadow.matrix_world = world
    out = Path(__file__).resolve().parents[2] / 'assets/src/peek-poker/handoff'
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        for index in range(1, 9):
            t = index / 8
            back.rotation_euler = (
                Matrix.Rotation(math.radians(30 - 20*t), 4, 'X') @
                Matrix.Rotation(math.radians(32*t), 4, 'Y')
            ).to_euler()
            back.location.z = .06*t
            scene.render.filepath = str(Path(temp) / f'pose-{index}.png')
            bpy.ops.render.render(write_still=True)
        subprocess.run(['python3', '-c', '''
from pathlib import Path
import sys
from PIL import Image
temp, out = map(Path, sys.argv[1:])
with Image.new("RGBA", (176 * 8, 231)) as sheet:
    for i in range(8):
        with Image.open(temp / f"pose-{i+1}.png") as pose:
            sheet.paste(pose, (176*i, 0))
    sheet.save(out / "card-handoff.webp", quality=89, method=6)
    sheet.resize((88*8, 116), Image.Resampling.LANCZOS).save(out / "card-handoff-half.webp", quality=89, method=6)
''', temp, str(out)], check=True)


if __name__ == '__main__':
    render()
