"""Fit the selected Timber stall meshes to the authoritative kitchen grids."""
import argparse
import json
import math
from pathlib import Path
import sys
import traceback

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kalib as K
import levels
import items
import arena_props
import station_geometry as G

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


def tint_venue_floor(floor, venue):
    """Retain Timber's porcelain pattern with the existing venue-specific floor tone."""
    material = floor.active_material.copy()
    floor.material_slots[0].link = 'OBJECT'
    floor.material_slots[0].material = material
    nodes = material.node_tree
    base = next(n for n in nodes.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']
    tint = nodes.nodes.new('ShaderNodeMixRGB')
    tint.blend_type = 'MULTIPLY'
    tint.inputs[0].default_value = .35
    tint.inputs[2].default_value = (*K.hexc(levels.VENUE_FLOORS[venue]), 1)
    if base.is_linked:
        nodes.links.new(base.links[0].from_socket, tint.inputs[1])
    else:
        tint.inputs[1].default_value = base.default_value
    nodes.links.new(tint.outputs[0], base)


def stock(kind, x, y):
    """The same original raw food seen in hand, arranged in a permanent tray."""
    if kind not in items.INGREDIENTS:
        raise ValueError(f'No raw ingredient model for {kind}')
    items.model_root(kind, 'stock')
    if kind in ('pineapple', 'turnip', 'bread', 'kopi', 'teh'):
        for off_x, off_y in ((-.17, -.08), (.15, .09)):
            items.ingredient(kind, 'raw', (off_x, off_y, 0), .83)
            if kind == 'turnip':
                for sign in (-1, 1):
                    leaf = items.ball((off_x-.13, off_y+sign*.055, .13),
                                      (.112,.034,.021), '#648046')
                    leaf.rotation_euler.z = sign*.53
        if kind == 'kopi':
            # The front tin is open: show whole roasted beans beside the sealed reserve.
            items.cylinder((-.17,-.08,.326), .103, .013, '#493122')
            for i in range(7):
                angle = i*2.4
                radius = .028*math.sqrt(i)
                bx, by = -.17+radius*math.cos(angle), -.08+radius*math.sin(angle)
                bean = items.ball((bx,by,.345), (.032,.021,.015), '#71462b')
                bean.rotation_euler.z = angle
    else:
        items.ingredient(kind, 'raw', scale=1.13)
    items.model.location = (x, y, TOP+.05)


def appliance(kind, x, y, facing):
    items.model_root(kind, 'fixture')
    if kind == 'wok':
        items.cylinder((0, 0, .04), .32, .08, '#49423c')
        K.shell(items.model, (0, 0, .25), .32, (1, 1, .52), items.material('#393838'),
                lambda x, y, z: z <= .10, thick=.018)
        items.box((.34, 0, .23), (.23, .075, .055), '#67402e')
    elif kind == 'pot':
        items.cylinder((0, 0, .14), .29, .28, '#a5b3b0')
        items.cylinder((0, 0, .29), .31, .025, '#bbc7c2')
        items.ball((0, 0, .30), (.27, .27, .04), '#99a5a1')
        items.box((0, 0, .355), (.13, .055, .045), '#48433c')
        for dx in (-.33, .33):
            items.box((dx, 0, .21), (.14, .16, .04), '#48433c')
    elif kind == 'grill':
        items.box((0, 0, .07), (.77, .63, .13), '#4c4840')
        for dx in range(-3, 4):
            items.box((dx*.1, 0, .15), (.035, .58, .035), '#afb9b4')
        for dx in (-.23, .23):
            items.ball((dx, -.325, .075), (.052, .025, .044), '#332f29')
    elif kind == 'drinks':
        for dx in (-.20, .20):
            items.cylinder((dx, .03, .20), .16, .39, '#a5afad')
            items.cylinder((dx, .03, .40), .17, .03, '#5d6864')
            items.ball((dx, .03, .43), (.038, .038, .025), '#443e34')
            items.box((dx, -.16, .12), (.055, .13, .055), '#4d5751')
    else:
        raise ValueError(kind)
    items.model.rotation_euler.z = math.radians((2-facing)*45)
    items.model.location = (x, y, TOP)


def fit_counter_depth(objects, x, y):
    """The renderer reuses this counter's rectangle from the background to occlude cooks."""
    # Orthographic 60° camera, 120px/tile. Reserve a full-detail pixel for AA.
    sin_tilt = math.sin(math.radians(60))
    upper = .5*sin_tilt + .685*.5 - 1/120
    corners = [obj.matrix_world @ Vector(corner) for obj in objects
               if obj.type in ('MESH', 'CURVE') for corner in obj.bound_box]
    heights = [(point.y-y)*sin_tilt + point.z*.5 for point in corners]
    delta = max(0., (max(heights) - upper) / sin_tilt)
    # A prop that cannot fit its tile needs different geometry, not new collision or a deeper crop.
    if (min(heights) - delta*sin_tilt < -.5*sin_tilt + 1/120 or
            max(abs(point.x-x) for point in corners) > .5):
        raise ValueError(f'Timber prop exceeds its counter at {x}, {y}')
    for obj in objects:
        if obj.parent not in objects:
            obj.location.y -= delta



def build(level, out):
    bpy.ops.wm.open_mainfile(filepath=str(PREVIEW))
    scene = bpy.context.scene
    items.K, items.bpy, items.Vector, items.materials = K, bpy, Vector, {}
    originals = list(scene.objects)
    for obj in originals:
        if obj.type == 'MESH':
            obj.hide_render = True

    def place(obj, origin, destination, scale):
        part = obj.copy()
        scene.collection.objects.link(part)
        part.hide_render = False
        # Chicken rice goes directly from carving to the plate. The original
        # preview mesh gives us the breast outline; give it poached skin here.
        source_name = obj.name.split('.')[0]
        if source_name in ('raw boneless chicken breast', 'fine pale fascia'):
            part.material_slots[0].link = 'OBJECT'
            part.material_slots[0].material = items.material(
                '#E8CFAD' if source_name == 'raw boneless chicken breast' else '#D8B57E')
        if obj.name == 'Porcelain floor' and level['venue'] != 'kopitiam':
            tint_venue_floor(part, level['venue'])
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
    depth_groups = []
    for tile, collision in enumerate(level['collision']):
        x, y = tile%w+.5-w/2, h/2-(tile//w+.5)
        anchor = anchors.get(tile)
        if collision == 'wall':
            post = bpy.data.objects['End post']
            # Blocked tiles occupy a full square even where the timber post is narrow.
            if level['id'] == 'kopitiam-first-shift':
                place(post, (-7.13,3.34,.68), (x,y,.45), (1.85,1.85,.66))
            else:
                K.rbox(None, (x,y,.29), (.98,.98,.58),
                       bpy.data.objects['Cabinet carcass'].active_material, bevel=.025)
                for plank in range(3):
                    board = bpy.data.objects['Timber eave' if plank != 1 else 'Tongue and groove']
                    K.rbox(None, (x,y+(plank-1)*.33,.594), (.985,.321,.05),
                           board.active_material, bevel=.009)
        if anchor is None and collision != 'counter':
            continue
        for name in COUNTER_PARTS:
            part = bpy.data.objects[name]
            place(part, (0,2.4,0), (x,y,0),
                  (1/part.dimensions.x,1/1.55,TOP/SOURCE_TOP))
        group(('Recessed cabinet','Tongue and groove','Pull'), (-6.055,2.40,0),
              (x,y,0), (.57,1/1.55,TOP/SOURCE_TOP), (.83,.80))
        if level.get('teamColours'):
            colour = arena_props.trim_colour(level, tile, None)
            if colour:
                K.rbox(None, (x,y-.475,.40), (.91,.025,.052), items.material(colour), bevel=.009)
        if anchor is None:
            continue
        kind = anchor['kind']
        if kind == 'extinguisher':
            # The simulation owns the portable extinguisher and its home socket.
            continue
        before = set(scene.objects)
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
            # Fixed work surfaces leave the centre free for the live vessel stack.
            steel = bpy.data.materials['b1c4be']
            if kind == 'plating':
                # A fitted prep mat with a narrow contrasting border around the
                # assembly area; its four corners remain visible under a plate.
                K.rbox(None, (x,y,TOP+.012), (.78,.68,.020),
                       items.material('#667c69'), bevel=.014)
                K.rbox(None, (x,y,TOP+.025), (.72,.62,.011),
                       items.material('#b4c5aa'), bevel=.005)
            elif kind == 'return-counter':
                # The low stainless drainboard and its raised ribs are fixed
                # fittings. A vacant board never depicts a dirty plate.
                K.rbox(None, (x,y,TOP+.018), (.81,.66,.033), steel, bevel=.015)
                K.rbox(None, (x,y,TOP+.039), (.74,.59,.012),
                       items.material('#798785'), bevel=.005)
                for dx in (-.27,-.16,-.055,.055,.16,.27):
                    K.rbox(None, (x+dx,y,TOP+.056), (.035,.49,.024), steel, bevel=.011)
            else:
                for dx in (-.35,.35):
                    K.rbox(None,(x+dx,y,TOP+.045),(.045,.64,.09),steel,bevel=.018)
                for dy in (-.24,0,.24):
                    K.rbox(None,(x,y+dy,TOP+.018),(.69,.025,.035),steel,bevel=.01)
            continue
        if kind in PROPS:
            sx, sy, names = PROPS[kind]
            group(names, (sx,sy,SOURCE_TOP), (x,y,TOP), (.62,.62,.62), (.78,.64))
        elif anchor['kind'] == 'crate':
            group(('pressed tray base', 'tray interior', 'rolled tray lip'),
                  (-4.22,2.40,SOURCE_TOP), (x,y,TOP), (.62,.62,.62), (.78,.64))
            stock(anchor['ingredient'], x, y)
        else:
            appliance(kind, x, y, anchor['facing'])
        north = tile - w
        if north >= 0 and north not in anchors and level['collision'][north] == 'floor':
            depth_groups.append((set(scene.objects) - before, x, y))

    bpy.context.view_layer.update()
    for objects, x, y in depth_groups:
        fit_counter_depth(objects, x, y)
    for prop in arena_props.twist_props(level):
        root = K.new_root(prop['kind'])
        for part in arena_props.twist_geometry(prop['kind']):
            K.rbox(root, part['at'], part['size'], items.material(G.PALETTE[part['colour']]), bevel=.04)
        root.location = (prop['tile']%w+.5-w/2, h/2-(prop['tile']//w+.5), 0)

    K.OUT, K.SAMPLES = str(out), 24
    K.render('background', 1920, 1080, (0,levels.camera(level)['Y0'],0), 60, 16, transparent=True)
    levels.write_exports(level, out)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--level', choices=sorted(p.stem for p in (levels.SOURCE/'tabao-rush/levels').glob('*.json')), required=True)
    parser.add_argument('--look', choices=('terrazzo',), required=True)
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    folder = levels.SOURCE / 'tabao-rush/levels'
    try:
        build(json.loads((folder/(args.level+'.json')).read_text()), folder/args.level/args.look)
    except Exception:
        traceback.print_exc()
        sys.exit(1)  # Report script errors to the parent render-stamp pipeline.
