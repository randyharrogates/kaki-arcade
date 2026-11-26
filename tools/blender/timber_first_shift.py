"""Fit the selected Timber stall meshes to the authoritative first-shift grid."""
import argparse
import json
from pathlib import Path
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kalib as K
import levels

PREVIEW = levels.SOURCE.parents[1] / 'design-gate/wok-kaki-kitchen-preview/B-kitchen.blend'
TOP = .675
SOURCE_TOP = .853
COUNTER_PARTS = ('Toe kick', 'Cabinet carcass', 'Counter bullnose', 'Counter top')
# The approved scene is the in-service pose. Movable food, steam and the
# cook must come from the simulation, so pick only the permanent fixture meshes.
PROPS = {
    'rice-bin': (-5.95, 2.40, ('bamboo rice measure', 'fragrant rice mound', 'long rice kernel',
                               'steel scoop bowl', 'scoop inner bowl', 'scoop handle')),
    'chicken-bin': (-4.22, 2.40, ('pressed tray base', 'tray interior', 'rolled tray lip',
                                  'raw boneless chicken breast', 'fine pale fascia')),
    'cucumber-bin': (-2.49, 2.40, ('pressed tray base', 'tray interior', 'rolled tray lip',
                                   'whole ridge cucumber', 'pale longitudinal cucumber ridge',
                                   'cucumber skin', 'pale cucumber flesh', 'cucumber seed cluster')),
    'chop': (-.54, 2.40, ("round butcher's block", 'chopping block binding', 'knife score')),
    'rice': (1.74, 2.40, ('cooker dark foot', 'electric rice cooker', 'cooker base trim',
                          'heat resistant side handle', 'domed cooker lid', 'lid seal',
                          'lid bridge', 'lid bridge support', 'cooker switch housing', 'cooker toggle')),
    'serving': (-5.50, -2.45, ('service landing', 'service tray rim', 'service tray well')),
    'sink': (-1.65, -2.45, ('pressed tray base', 'rolled tray lip', 'tray interior',
                            'inset enamel basin', 'drain flange', 'drain opening',
                            'tap upright', 'tap spout', 'tap outlet')),
    'bin': (.22, -2.45, ('waste bin', 'bin lid rim', 'bin dark opening', 'swing lid')),
}


def build(level, out):
    bpy.ops.wm.open_mainfile(filepath=str(PREVIEW))
    scene = bpy.context.scene
    originals = list(scene.objects)
    for obj in originals:
        if obj.type == 'MESH':
            obj.hide_render = True

    def place(obj, origin, destination, scale):
        part = obj.copy()
        scene.collection.objects.link(part)
        part.hide_render = False
        part.location = Vector(destination) + (obj.location - Vector(origin)) * Vector(scale)
        part.scale = obj.scale * Vector(scale)
        return part

    def group(names, origin, destination, scale, radius=None):
        found = set()
        for obj in originals:
            name = obj.name.split('.')[0]
            if name not in names:
                continue
            if radius and (abs(obj.location.x-origin[0]) > radius[0] or
                           abs(obj.location.y-origin[1]) > radius[1]):
                continue
            place(obj, origin, destination, scale)
            found.add(name)
        if found != set(names):
            raise ValueError(f'Missing Timber meshes at {origin}: {set(names)-found}')

    w, h = level['width'], level['height']
    group(('Cast base', 'Tiled plinth', 'Porcelain floor'), (0,.03,0), (0,0,-.025),
          (w/14.8,h/7.43,.44))
    # Keep the eaves inside the occupied northern bank, clear of walkable lanes.
    group(('Back rail','Back wall','Timber eave','Timber lintel bracket','Rear tiles','Woven screen'),
          (0,3.34,0), (0,h/2-.05,0), (w/14.6,.32,.78))
    anchors = {a['tile']: a for a in level['stations']}
    for tile, collision in enumerate(level['collision']):
        x, y = tile%w+.5-w/2, h/2-(tile//w+.5)
        anchor = anchors.get(tile)
        if collision == 'wall':
            place(bpy.data.objects['End post'], (-7.13,3.34,.68), (x,y,.45), (1.85,1.85,.66))
        if anchor is None and collision != 'counter':
            continue
        for name in COUNTER_PARTS:
            part = bpy.data.objects[name]
            place(part, (0,2.4,0), (x,y,0),
                  (1/part.dimensions.x,1/1.55,TOP/SOURCE_TOP))
        group(('Recessed cabinet','Tongue and groove','Pull'), (-6.055,2.40,0),
              (x,y,0), (.57,1/1.55,TOP/SOURCE_TOP), (.83,.80))
        if anchor is None:
            continue
        kind = anchor['kind']
        if kind == 'crate':
            kind = anchor['ingredient']+'-bin'
        if kind == 'chop':
            # Rest the idle cleaver across the rear edge of the block, clear of
            # the existing front-centre socket for the player's ingredient.
            steel = bpy.data.materials['b1c4be']
            K.rbox(None,(x-.10,y+.17,TOP+.163),(.30,.15,.027),steel,bevel=.012)
            K.rbox(None,(x-.10,y+.102,TOP+.177),(.29,.02,.008),
                   bpy.data.materials['e0e4d8'],bevel=.003)
            K.rbox(None,(x+.14,y+.206,TOP+.163),(.18,.046,.044),
                   bpy.data.materials['67402e'],bevel=.012)
        if kind in ('return-counter', 'dish-rack', 'plating'):
            # Only the fixed rack frame is baked. Loose/dirty plates remain sprites.
            if kind == 'dish-rack':
                steel = bpy.data.materials['b1c4be']
                for dx in (-.35,.35):
                    K.rbox(None,(x+dx,y,TOP+.045),(.045,.64,.09),steel,bevel=.018)
                for dy in (-.24,0,.24):
                    K.rbox(None,(x,y+dy,TOP+.018),(.69,.025,.035),steel,bevel=.01)
            continue
        sx, sy, names = PROPS[kind]
        group(names, (sx,sy,SOURCE_TOP), (x,y,TOP), (.62,.62,.62), (.78,.64))

    K.OUT, K.SAMPLES = str(out), 24
    K.render('background', 1920, 1080, (0,levels.camera(level)['Y0'],0), 60, 16, transparent=True)
    levels.write_exports(level, out)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--level', choices=('kopitiam-first-shift',), required=True)
    parser.add_argument('--look', choices=('terrazzo',), required=True)
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    folder = levels.SOURCE / 'tabao-rush/levels'
    build(json.loads((folder/(args.level+'.json')).read_text()), folder/args.level/args.look)
