"""TR-050/TR-057: deterministic static kitchen bake; importable without Blender.

Grid south is Blender -Y. Body roots stay at floor height, matching A-05 sprites.
The camera's look-at Y0 incorporates T-07's bottom HUD reservation.
"""
import argparse
import json
import math
from pathlib import Path
import sys

# Venue trim jade (kopitiam tiles, from the A-06 board; kept here, not in the station palette,
# so the station renders' stamps do not change). Named in the A-06 decision.
VENUE_JADE = '#5E9C84'
# D-292: venue-only floor tones; shared fixture palette stays unchanged.
VENUE_FLOORS = {
    'kopitiam': '#EFEAE2',
    'hawker centre': '#E2E6DF',  # muted jade-grey, steel/jade family
    'pasar malam': '#E9DFD5',  # pale warm wood family
    'zi char': '#E6DCC3',
}

# Blender runs this file with -P, which does not put its folder on the path; kalib sits beside it.
sys.path.insert(0, str(Path(__file__).resolve().parent))

SOURCE = Path(__file__).resolve().parents[2] / 'assets/src'
LOOKS = ('terrazzo', 'tile', 'golden')
PHI = 1.618
COUNTER_TOP = .675
COUNTER_HEIGHT = .60


def twist_props(level):
    """Only declared versus twist tiles acquire props; co-op is unchanged."""
    kinds = ('shared-pantry', 'gold-order', 'trade-across', 'sabo')
    return [dict(kind=twist['kind'], tile=tile)
            for twist in level.get('twists', []) if twist['kind'] in kinds
            for tile in twist['tiles']]


def trim_colour(level, tile, default):
    colours = level.get('teamColours', {})
    if not colours:
        return default
    # Mirrored arenas reserve the middle column for shared interactions.
    column = tile % level['width']
    middle = level['width']//2
    kitchen = 'team-0' if column < middle else 'team-1' if column > middle else None
    return colours.get(kitchen, default)


def body_kind(kind):
    return 'ingredient-crate' if kind == 'crate' else kind


def baked_body(kind):
    # Only the shared static fixture set is baked. Item bodies (carried or
    # consumable) are absent by default, including future item station kinds.
    import station_geometry as G
    return body_kind(kind) in G.FIXTURES and G.metadata(body_kind(kind))['staticBody']


def bake_geometry(kind):
    """TR-050: keep A-05 fixture bodies, omitting consumable plates in bakes."""
    import station_geometry as G
    kind = body_kind(kind)
    parts = G.geometry(kind)
    # These fixtures use balls only for plates; rack uprights and counter
    # boxes remain byte-for-byte the shared station geometry's metadata.
    if kind in ('plating', 'dish-rack', 'return-counter'):
        return [part for part in parts if part['shape'] != 'ball']
    return parts


def body_top(kind):
    import station_geometry as G
    return max(p['at'][2] + p['size'][2] / (2 if p['shape'] == 'box' else 1)
               for p in G.geometry(body_kind(kind)))


def surround_top(kind):
    import station_geometry as G
    # Compare the structural body, excluding crate contents and accessories.
    parts = G.geometry(body_kind(kind))
    base_top = parts[0]['at'][2] + parts[0]['size'][2]/2
    return COUNTER_TOP if base_top >= COUNTER_HEIGHT and body_top(kind) > COUNTER_TOP else None


def golden_band_height():
    return COUNTER_HEIGHT / (1 + PHI)


def camera(level):
    centre = min(540, 881-55-level['height']*.866*120/2)
    return dict(width=1920, height=1080, pixelsPerTile=120, tilt=60,
                Y0=(centre-540)/(120*.866), centreY=centre)


def project(level, x, y, z=0):
    c = camera(level)
    return [round(960+120*(x-level['width']/2), 4),
            round(540-((level['height']/2-y-c['Y0'])*.866+z*.5)*120, 4)]


# TR-051/PERF-024: maximum receiver margin at the 1080p anchor projection.
CONTACT_BAND = 21
ALPHA_THRESHOLD = 8  # discard sampling noise 0..7 / 255


def kitchen_bounds(level):
    """Conservative projected body envelope: slab underside to 1.2-tile walls.

    Includes every body top if a future fixture exceeds the walls. Anchors and
    floor use the same camera/project function; right/bottom are exclusive.
    """
    height = max([1.2] + [body_top(a['kind']) for a in level['stations']
                              if baked_body(a['kind'])])
    points = [project(level, x, y, z) for x in (0, level['width'])
              for y in (0, level['height']) for z in (-.12, height)]
    return (math.floor(min(p[0] for p in points)), math.floor(min(p[1] for p in points)),
            math.ceil(max(p[0] for p in points)), math.ceil(max(p[1] for p in points)))


def contact_bounds(level):
    left, top, right, bottom = kitchen_bounds(level)
    # Round inward to even edges: half detail is exact and never exceeds 21 px.
    return (max(0, math.ceil((left-CONTACT_BAND)/2)*2),
            max(0, math.ceil((top-CONTACT_BAND)/2)*2),
            min(1920, math.floor((right+CONTACT_BAND)/2)*2),
            min(1080, math.floor((bottom+CONTACT_BAND)/2)*2))


def exports(level):
    def point(entry):
        tile = entry['tile']
        return dict(entry, screen=project(level, tile % level['width']+.5,
                                         tile//level['width']+.5))
    anchors = dict(levelId=level['id'], camera=camera(level),
                   stations=[point(a) for a in level['stations']],
                   spawns=[point(a) for a in level['spawns']],
                   tiles=[point(dict(tile=t)) for t in range(level['width']*level['height'])])
    collision = list(level['collision'])
    for anchor in level['stations']:
        collision[anchor['tile']] = 'counter'
    return anchors, dict(levelId=level['id'], width=level['width'], height=level['height'], tiles=collision)


def write_exports(level, out):
    out.mkdir(parents=True, exist_ok=True)
    for name, value in zip(('anchors', 'collision'), exports(level)):
        (out/(name+'.json')).write_text(json.dumps(value, indent=2)+'\n')


def build(level, look, out):
    import bpy
    import kalib as K
    import station_geometry as G
    bpy.ops.wm.read_factory_settings(use_empty=True)
    K.STYLE, K.OUT, K.SAMPLES = 'matte', str(out), 32

    def material(colour, treatment='grain'):
        # One low-contrast treatment per surface: grain, terrazzo or tile joints.
        m = K.mat(colour)
        nt = m.node_tree
        shader = nt.nodes['Principled BSDF']
        if treatment == 'terrazzo':
            # World tile units, not normalised slab coordinates: chips span
            # roughly 2–7 pixels at 120 px/tile, in three muted palette tones.
            coords = nt.nodes.new('ShaderNodeTexCoord')
            previous = None
            for scale, threshold, tone, weight in ((9, .26, 'wood', .72), (18, .25, 'steel', .78), (32, .24, 'ink', .32)):
                texture = nt.nodes.new('ShaderNodeTexVoronoi')
                texture.inputs['Scale'].default_value = scale
                nt.links.new(coords.outputs['Object'], texture.inputs['Vector'])
                mask = nt.nodes.new('ShaderNodeMath')
                mask.operation = 'LESS_THAN'
                mask.inputs[1].default_value = threshold
                nt.links.new(texture.outputs['Distance'], mask.inputs[0])
                mix = nt.nodes.new('ShaderNodeMixRGB')
                nt.links.new(mask.outputs[0], mix.inputs[0])
                if previous is None:
                    mix.inputs[1].default_value = (*K.hexc(colour), 1)
                else:
                    nt.links.new(previous, mix.inputs[1])
                base, chip = K.hexc(colour), K.hexc(G.PALETTE[tone])
                mix.inputs[2].default_value = tuple((1-weight)*b+weight*c for b,c in zip(base,chip))+(1,)
                previous = mix.outputs[0]
            nt.links.new(previous, shader.inputs['Base Color'])
            return m
        texture = nt.nodes.new('ShaderNodeTexBrick' if treatment == 'tile' else 'ShaderNodeTexNoise')
        coords = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(coords.outputs['Object'], texture.inputs['Vector'])
        if treatment == 'tile':
            texture.offset = 0
            texture.inputs['Scale'].default_value = 4
            texture.inputs['Mortar Size'].default_value = .015
            texture.inputs['Color1'].default_value = (*K.hexc(colour), 1)
            texture.inputs['Color2'].default_value = (*K.hexc(colour), 1)
            texture.inputs['Mortar'].default_value = (*K.hexc('#D8CDBB'), 1)
            nt.links.new(texture.outputs['Color'], shader.inputs['Base Color'])
        else:
            texture.inputs['Scale'].default_value = 55
            ramp = nt.nodes.new('ShaderNodeValToRGB')
            rgb = K.hexc(colour)
            ramp.color_ramp.elements[0].position = 0
            ramp.color_ramp.elements[1].position = 1
            ramp.color_ramp.elements[0].color = tuple(v*.87 for v in rgb)+(1,)
            ramp.color_ramp.elements[1].color = (*rgb, 1)
            nt.links.new(texture.outputs['Fac'], ramp.inputs[0])
            nt.links.new(ramp.outputs[0], shader.inputs['Base Color'])
        return m

    cream = material('#F4F1E8')
    default_trim = G.PALETTE['wood'] if look == 'tile' else VENUE_JADE
    trims = {colour: material(colour) for colour in
             {default_trim, *level.get('teamColours', {}).values()}}
    floor = material(VENUE_FLOORS[level['venue']],
                     'tile' if look == 'tile' else 'terrazzo')
    w, h = level['width'], level['height']
    # Transparent receiver keeps only contact shadows outside the finite slab.
    K.floor(catcher=True)
    bpy.context.object.location.z = -.12
    # Finite floor extent leaves HUD clear. World surface is at z=0.
    K.rbox(None, (0, 0, -.06), (w, h, .12), floor, bevel=.015)
    band = golden_band_height() if look == 'golden' else .21
    occupied = {a['tile']: a for a in level['stations']}
    for tile, kind in enumerate(level['collision']):
        x, y = tile % w+.5-w/2, h/2-(tile//w+.5)
        trim = trims[trim_colour(level, tile, default_trim)]
        if kind == 'wall':
            K.rbox(None, (x, y, .6), (.98, .98, 1.2), cream, bevel=.04)
            if level.get('teamColours'):
                K.rbox(None, (x, y, band/2), (1, 1, band), trim, bevel=.015)
        anchor = occupied.get(tile)
        surround = anchor is None or not baked_body(anchor['kind']) or surround_top(anchor['kind']) is not None
        if (anchor is not None or kind == 'counter') and surround:
            # Surround A-05's body without lifting it or changing its silhouette.
            K.rbox(None, (x, y, .30), (.99, .99, .60), cream, bevel=.02)
            K.rbox(None, (x, y, .635), (1, 1, .08), trim, bevel=.015)
            if anchor is None or not baked_body(anchor['kind']):
                # Empty counters retain a trim edge around a station-tone top.
                K.rbox(None, (x, y, .675), (.90, .90, .02),
                       material(G.PALETTE['steel']), bevel=.01)
            K.rbox(None, (x, y, band/2), (1, 1, band), trim, bevel=.015)
    for anchor in level['stations']:
        if not baked_body(anchor['kind']):
            continue
        kind = body_kind(anchor['kind'])
        root = K.new_root(anchor['id'])
        for part in bake_geometry(kind):
            m = K.mat(G.PALETTE[part['colour']])
            if part['shape'] == 'box':
                K.rbox(root, part['at'], part['size'], m, bevel=.04)
            else:
                K.ball(root, part['at'], 1, m, part['size'])
        # A-05's front is -Y (south), facing 2; grid facing increments clockwise.
        root.rotation_euler.z = math.radians((2-anchor['facing'])*45)
        root.location = (anchor['tile'] % w+.5-w/2, h/2-(anchor['tile']//w+.5), 0)
    for prop in twist_props(level):
        root = K.new_root(f"{prop['kind']}-{prop['tile']}")
        for part in G.twist_geometry(prop['kind']):
            K.rbox(root, part['at'], part['size'], K.mat(G.PALETTE[part['colour']]), bevel=.04)
        tile = prop['tile']
        root.location = (tile % w+.5-w/2, h/2-(tile//w+.5), 0)
    K.lights()
    # Blender orthographic scale is frame WIDTH in landscape, hence 1920/120.
    K.render('background', 1920, 1080, (0, camera(level)['Y0'], 0), 60, 16, transparent=True)
    write_exports(level, out)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--level', required=True)
    parser.add_argument('--look', choices=LOOKS, default='terrazzo')
    args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    level = json.loads((SOURCE/'tabao-rush/levels'/(args.level+'.json')).read_text())
    out = SOURCE/'tabao-rush/levels'/args.level/args.look
    out.mkdir(parents=True, exist_ok=True)
    build(level, args.look, out)


if __name__ == '__main__':
    main()
