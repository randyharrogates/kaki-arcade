"""A-14 / TR-050: original trolley choices for OQ-063, D-334; board only.

Run: blender -b --factory-startup -P tools/blender/board_trolley.py -- /abs/outdir
Writes eight PNGs only. No pipeline registration or shipped assets.
192px station canvas, 120px/tile, shared 60-degree camera and daylight.
16 Cycles samples and small scenes target <60s per image; integrator must time
and visually review renders (runtime is machine-dependent, not yet measured).
"""
import math
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kalib as K
import station_geometry as G

PHI = (1 + math.sqrt(5)) / 2


def box(root, at, size, colour, bevel=.02):
    return K.rbox(root, at, size, K.mat(G.PALETTE[colour]), bevel=bevel)


def ring(root, at, radius, colour, rotation=(0, 0, 0), thickness=.018):
    bpy.ops.mesh.primitive_torus_add(major_segments=24, minor_segments=8,
                                   major_radius=radius, minor_radius=thickness,
                                   location=at, rotation=rotation)
    return K._fin(bpy.context.object, K.mat(G.PALETTE[colour]), root)


def cylinder(root, at, radius, depth, colour, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius, depth=depth,
                                      location=at, rotation=rotation)
    obj = bpy.context.object
    bevel = obj.modifiers.new('soft edge', 'BEVEL')
    bevel.width, bevel.segments = .012, 3
    obj.modifiers.new('normals', 'WEIGHTED_NORMAL')
    return K._fin(obj, K.mat(G.PALETTE[colour]), root)


def trolley(option):
    root = K.new_root('trolley-'+option)
    # All geometry, including handles and wheels, stays inside one XY tile.
    # D's BODY envelope is .84 long × (.84/phi) tall, excluding wheels/cargo.
    length, width = (.84, .58) if option == 'd' else (.76, .62)
    bottom = .24
    height = length/PHI if option == 'd' else .44
    top = bottom + height
    lower = top-height/PHI if option == 'd' else bottom
    for z in (lower, top):
        box(root, (0, 0, z), (length, width, .045),
            'wood' if option == 'b' else 'steel', .04 if option == 'b' else .02)
    for x in (-length/2+.04, length/2-.04):
        for y in (-width/2+.035, width/2-.035):
            box(root, (x, y, bottom+height/2), (.04, .04, height), 'steel')
    # Four dark outboard wheels: front pair exposed below the open shelf.
    for x in (-.30, .30):
        for y in (-.35, .35):
            box(root, (x, y, .20), (.035, .035, .13), 'steel')
            rot = (K.rad(90), 0, 0)
            cylinder(root, (x, y, .115), .105, .065, 'ink', rot)
            cylinder(root, (x, y+(-.035 if y < 0 else .035), .115), .043, .009, 'steel', rot)
    for y in (-.23, .23):
        box(root, (-.46, y, top+.04), (.035, .035, .25), 'steel')
    box(root, (-.46, 0, top+.165), (.045, .50, .045), 'wood')
    if option in ('a', 'd'):
        # Empty nested bowls: open rims and dark interiors, never ingredient shapes.
        for x in (-.15, .17):
            for i in range(3):
                z = top+.045+i*.045
                cylinder(root, (x, 0, z), .105+i*.006, .04, 'cream')
                cylinder(root, (x, 0, z+.022), .080+i*.006, .006, 'ink')
                ring(root, (x, 0, z+.027), .096+i*.006, 'cream', thickness=.012)
    elif option == 'b':
        # Closed bamboo steamer stack; no visible dumplings or other food.
        for i in range(3):
            z = top+.07+i*.105
            cylinder(root, (.04, 0, z), .245, .10, 'wood')
            ring(root, (.04, 0, z+.045), .24, 'gold', thickness=.012)
        for x in (-.12, -.04, .04, .12, .20):
            box(root, (x, 0, top+.335), (.018, .33, .014), 'wood')
        box(root, (.04, 0, top+.37), (.10, .035, .05), 'ink')
    else:
        box(root, (0, 0, top+.035), (.58, .45, .035), 'wood')
        for x in (-.16, .08):
            for y in (-.12, .12):
                cylinder(root, (x, y, top+.105), .057, .12, 'cream')
                cylinder(root, (x, y, top+.167), .043, .006, 'ink')
                ring(root, (x+.063, y, top+.10), .032, 'cream', (K.rad(90), 0, 0), .012)
        for x in (-.34, .34):
            box(root, (x, .25, top+.25), (.025, .025, .50), 'steel')
        box(root, (0, .24, top+.51), (.78, .23, .06), 'red')
        box(root, (0, .115, top+.46), (.78, .025, .08), 'red')
        for x in (-.26, 0, .26):
            box(root, (x, .098, top+.46), (.08, .012, .08), 'cream')
    return root


def kitchen():
    # Small level-1 hawker-floor excerpt: A-06 terrazzo recipe, same world scale.
    material = K.mat('#E6DCC3')
    nodes, links = material.node_tree.nodes, material.node_tree.links
    coord = nodes.new('ShaderNodeTexCoord')
    previous = None
    for scale, threshold, tone, weight in ((9, .26, 'wood', .72), (18, .25, 'steel', .78), (32, .24, 'ink', .32)):
        noise = nodes.new('ShaderNodeTexVoronoi')
        noise.inputs['Scale'].default_value = scale
        links.new(coord.outputs['Object'], noise.inputs['Vector'])
        mask = nodes.new('ShaderNodeMath')
        mask.operation = 'LESS_THAN'
        mask.inputs[1].default_value = threshold
        links.new(noise.outputs['Distance'], mask.inputs[0])
        mix = nodes.new('ShaderNodeMixRGB')
        links.new(mask.outputs[0], mix.inputs[0])
        if previous is None:
            mix.inputs[1].default_value = (*K.hexc('#E6DCC3'), 1)
        else:
            links.new(previous, mix.inputs[1])
        base, chip = K.hexc('#E6DCC3'), K.hexc(G.PALETTE[tone])
        mix.inputs[2].default_value = tuple((1-weight)*b+weight*c for b, c in zip(base, chip))+(1,)
        previous = mix.outputs[0]
    links.new(previous, nodes['Principled BSDF'].inputs['Base Color'])
    K.rbox(None, (0, 0, -.06), (4, 2, .12), material, bevel=.015)
    for kind, x in (('plating', -1), ('chop', 1)):
        root = K.new_root(kind)
        for part in G.geometry(kind):
            mat = K.mat(G.PALETTE[part['colour']])
            if part['shape'] == 'box':
                K.rbox(root, part['at'], part['size'], mat, bevel=.04)
            else:
                K.ball(root, part['at'], 1, mat, part['size'])
        root.location.x = x
    K.cook('matte', same_body=True, loc=(1.45, -.65, 0))


def main():
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    if len(args) != 1 or not Path(args[0]).is_absolute():
        raise SystemExit('Supply one absolute output directory after --')
    out = Path(args[0])
    out.mkdir(parents=True, exist_ok=True)
    for option in 'abcd':
        for context in ('alone', 'kitchen'):
            bpy.ops.wm.read_factory_settings(use_empty=True)
            K.STYLE, K.OUT, K.SAMPLES = 'matte', str(out), 16
            trolley(option)
            if context == 'kitchen':
                kitchen()
            K.lights()
            width, height = (G.SIZE, G.SIZE) if context == 'alone' else (600, 371)
            K.render(f'trolley-{option}-{context}', width, height,
                     (0, 0, 8/15), 60, width/G.PPU,
                     transparent=True)
    print('A-14 board complete: eight PNGs; no shipped files written')


if __name__ == '__main__':
    main()
