"""TR-050/TR-051: D-346 option C; isolated from static station render stamps."""
import json
from pathlib import Path
import sys
import bpy
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kalib as K
import station_geometry as G

FOLDER = 'tabao-rush/stations/trolley'


def specification():
    frame = G.specification('trolley', FOLDER)
    frame.update(stationKind='trolley', footprint=[-.5, -.5, 1, 1],
                 staticBody=False, supportedStates=[], layerOrder=['body'])
    frame.pop('overlay', None)
    return frame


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


def build():
    root = K.new_root('trolley')
    # All geometry, including handles and wheels, stays inside one XY tile.
    length, width = (.76, .62)
    bottom = .24
    height = .44
    top = bottom + height
    lower = bottom
    for z in (lower, top):
        box(root, (0, 0, z), (length, width, .045),
            'steel', .02)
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


def main():
    out = Path(__file__).resolve().parents[2]/'assets/src'/FOLDER
    out.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    K.STYLE, K.OUT, K.SAMPLES = 'matte', str(out), 32
    build()
    K.lights()
    K.render('trolley', G.SIZE, G.SIZE, (0, 0, 8/15), 60,
             G.SIZE/G.PPU, transparent=True)
    (out/'frames.json').write_text(json.dumps([specification()], indent=2)+'\n')


if __name__ == '__main__':
    main()
