"""Export live, indexed Blender triangles for the Shift House WebGL renderer.

Run blender -b --python design-gate/lift-lobby/art/export_meshes.py
from any checkout. Optional mesh names after -- restrict the output.
"""
import json
import struct
import sys
from pathlib import Path
from array import array
from functools import lru_cache

import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
GAME = HERE.parents[2] / 'apps/web/src/games/lift-lobby'
sys.path.insert(0, str(HERE))
import models
from crew import boot, glove, trunk
from furnishings import cargo, folding_stall, caster_fork, caster_wheel
from venues import architecture
from venue_cargo import LOADS, transport_envelope

VERTEX = struct.Struct('<3h3b3B')
TARGET = GAME / 'host/meshes'


@lru_cache(None)
def colour(mat):
    value = models.PALETTE.get(mat.name, mat.name)
    return tuple(bytes.fromhex(value))


def objects(collection, parent, nested=False):
    for obj in collection.objects:
        matrix = parent @ obj.matrix_basis
        if obj.instance_collection:
            yield from objects(obj.instance_collection, matrix, True)
        else:
            yield obj, matrix, nested


def moving_part(model, obj, nested):
    name = obj.name.split('.')[0]
    if model.startswith('stage-') and nested:
        if name in ('lowered tail ramp', 'ramp grit'):
            return 'tailgate'
        if name not in ('black tyre', 'wheel rim', 'hub'):
            return 'chassis'
    if model == 'furniture-sofa' and name in ('individual seat pad', 'seat piping', 'scatter cushion', 'upholstery button', 'pillow jacquard'):
        return 'cushions'
    if model == 'furniture-fan' and name in ('wire guard', 'centre cap', 'guard rim', 'fan dome', 'fan blade'):
        return 'head'
    if model == 'furniture-box' and name in ('right carton flap','top delivery label','label ruled line'):
        return 'flap'
    if model == 'furniture-table' and name not in ('table leg','rim'):
        return 'top'
    # The live caster assemblies below replace the original sculpted feet.
    if model in ('furniture-chair','furniture-trolley','furniture-chiller') and name in ('turned foot','castor'):
        return None
    return ''


def write_model(name, make, *args):
    if requested and name not in requested:
        return
    collection = models.collection(name)
    bpy.context.scene.collection.children.link(collection)
    models.target(collection)
    make(*args)
    bpy.context.view_layer.update()
    reflect = Matrix.Diagonal(Vector((1, -1, 1, 1)))
    groups = {}
    for obj, matrix, nested in objects(collection, reflect):
        part = moving_part(name, obj, nested)
        if part is not None:
            groups.setdefault(part, []).append((obj, matrix))
    for part, members in groups.items():
        if name.startswith('venue-cargo-'):
            members=transport_envelope(members,name,catalogue)
        write_geometry(name + ('-' + part if part else ''), members)
    for obj in list(collection.objects):
        child = obj.instance_collection
        bpy.data.objects.remove(obj, do_unlink=True)
        if child:
            for elem in list(child.objects):
                bpy.data.objects.remove(elem, do_unlink=True)
            bpy.data.collections.remove(child)
    bpy.data.collections.remove(collection)


def write_geometry(name, members):
    vertices = {}
    indices = array('I')
    for obj, matrix in members:
        mat = obj.material_slots[0].material
        rgb = colour(mat)
        transform = matrix.to_3x3().inverted().transposed()
        mesh = obj.to_mesh()
        try:
            mesh.calc_loop_triangles()
            positions = []
            for vertex in mesh.vertices:
                p = matrix @ vertex.co
                if obj.name.startswith('neighbourhood ground'):
                    p.x = max(-63, min(63, p.x))
                    p.y = max(-63, min(63, p.y))
                positions.append(tuple(round(c * 512) for c in p))
            corner_normals = mesh.corner_normals
            corners = []
            normals = []
            for loop in mesh.loops:
                normal = (transform @ corner_normals[loop.index].vector).normalized()
                quantized = tuple(round(c*127) for c in normal)
                normals.append(quantized)
                packed = VERTEX.pack(*positions[loop.vertex_index], *quantized, *rgb)
                corners.append(vertices.setdefault(packed, len(vertices)))
            order = (0, 2, 1) if matrix.to_3x3().determinant() < 0 else (0, 1, 2)
            for tri in mesh.loop_triangles:
                a, b, c = (tri.loops[i] for i in order)
                p, q, r = (positions[mesh.loops[k].vertex_index] for k in (a, b, c))
                ux, uy, uz = (q[i] - p[i] for i in range(3))
                vx, vy, vz = (r[i] - p[i] for i in range(3))
                face = (uy*vz-uz*vy, uz*vx-ux*vz, ux*vy-uy*vx)
                # Sub-millimetre bevels and lettering may collapse at fixed-point precision.
                if not any(face):
                    continue
                if sum(v*(normals[a][i]+normals[b][i]+normals[c][i]) for i,v in enumerate(face)) < 0:
                    b, c = c, b
                indices.extend((corners[a], corners[b], corners[c]))
        finally:
            obj.to_mesh_clear()
    assert vertices and len(indices) % 3 == 0
    if sys.byteorder == 'big':
        indices.byteswap()
    destination = TARGET / (name + '.bin')
    scratch = destination.with_suffix('.tmp')
    with scratch.open('wb') as out:
        out.write(struct.pack('<4sII', b'LLM1', len(vertices), len(indices)))
        out.write(b''.join(vertices))
        indices.tofile(out)
    scratch.replace(destination)
    print(f'{name}: {len(vertices):,} vertices, {len(indices)//3:,} triangles', flush=True)


if __name__ == '__main__':
    requested = set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    models.LIVE_GEOMETRY = True
    TARGET.mkdir(parents=True, exist_ok=True)
    catalogue = json.loads((GAME/'src/furniture.json').read_text())
    stages = json.loads((GAME/'src/stages.json').read_text())
    for number, model in enumerate(LOADS, 1):
        write_model(f'venue-cargo-{number}', model)
    for kind, item in catalogue.items():
        write_model('furniture-' + kind, cargo, kind, item['w'], item['h'])
    for seat in range(8):
        write_model('trunk-' + str(seat), trunk, seat)
    write_model('boot', boot)
    write_model('caster-fork', caster_fork)
    write_model('caster-wheel', caster_wheel)
    for side, hand in ((-1, 'left'), (1, 'right')):
        for opened, pose in ((True, 'open'), (False, 'closed')):
            write_model('glove-' + hand + '-' + pose, glove, side, opened)
    fold = next(s['fold'] for s in stages if 'fold' in s)
    for phase in range(5):
        write_model('fold-' + str(phase), folding_stall, fold['w'], fold['h'], phase)
    for stage in stages:
        write_model('stage-' + str(stage['id']), architecture, stage)
