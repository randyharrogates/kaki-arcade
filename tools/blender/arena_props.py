"""TR-052/TR-057/TR-058: arena-only bake entry point and twist props.

Co-op and station render sources remain unchanged so their stamps stay fresh.
"""
import argparse
import json
import math
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from station_geometry import box
from levels import (SOURCE, LOOKS, VENUE_JADE, VENUE_FLOORS, golden_band_height,
                    baked_body, surround_top, body_kind, bake_geometry, camera,
                    write_exports)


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


def twist_geometry(kind):
    """TR-058: bake-only props; never added to the station sprite catalogue.

    All pieces stay within one twist tile and below the existing 1.2 wall.
    Shelves and hatches are empty: runtime ingredients/plates remain dynamic.
    """
    if kind == 'shared-pantry':
        return ([box((x, 0, .90), (.07, .07, .42), 'wood') for x in (-.38, .38)] +
                [box((0, -.20, z), (.84, .58, .06), 'wood') for z in (.72, 1.06)])
    if kind == 'gold-order':
        return [box((0, -.10, .70), (.80, .40, .04), 'gold')]
    if kind in ('trade-across', 'sabo'):
        # Open horizontal hatch: two rails and end bars leave the centre clear.
        colour = 'steel' if kind == 'trade-across' else 'ink'
        return ([box((x, 0, .76), (.08, .82, .16), colour) for x in (-.38, .38)] +
                [box((0, y, .72), (.84, .08, .08), colour) for y in (-.37, .37)] +
                ([box((0, .27, .86), (.28, .12, .12), 'steel')] if kind == 'sabo' else []))
    raise ValueError(kind)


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
        for part in twist_geometry(prop['kind']):
            K.rbox(root, part['at'], part['size'], K.mat(G.PALETTE[part['colour']]), bevel=.04)
        tile = prop['tile']
        root.location = (tile % w+.5-w/2, h/2-(tile//w+.5), 0)
    K.lights()
    # Blender orthographic scale is frame WIDTH in landscape, hence 1920/120.
    K.render('background', 1920, 1080, (0, camera(level)['Y0'], 0), 60, 16, transparent=True)
    # Reuse the level pipeline's contact-only receiver cleaning (D-331). Blender's Python has no
    # PIL, so the pipeline's own interpreter (KAKI_PIPELINE_PYTHON, else python3) runs it.
    clean = (
        "import json,sys; sys.path.insert(0, sys.argv[1]); from PIL import Image; from pipeline import clean_background; "
        "level=json.loads(open(sys.argv[2]).read()); image=Image.open(sys.argv[3]); "
        "clean_background(image, level).save(sys.argv[3])")
    import subprocess, os, tempfile
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as handle:
        json.dump(level, handle)
    try:
        subprocess.run([os.environ.get('KAKI_PIPELINE_PYTHON', 'python3'), '-c', clean,
                        str(Path(__file__).resolve().parents[1]/'assets'), handle.name, str(out/'background.png')], check=True)
    finally:
        os.unlink(handle.name)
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
    # A Python error under `blender -P` still exits 0; exit non-zero so the pipeline never stamps a failed bake.
    try:
        main()
    except BaseException:
        import os, traceback
        traceback.print_exc()
        sys.stdout.flush(); sys.stderr.flush()
        os._exit(1)
