"""Check the exported geometry as consumed by the GPU, using only Python stdlib."""
import gzip
import json
import struct
from pathlib import Path

GAME = Path(__file__).resolve().parents[3] / 'apps/web/src/games/lift-lobby'
FOLDER = GAME / 'host/meshes'
VERTEX = struct.Struct('<3h3b3B')


def verify(path):
    data = path.read_bytes()
    magic, count, indices = struct.unpack_from('<4sII', data)
    assert magic == b'LLM1' and count >= 3 and indices > 0 and indices % 3 == 0, path
    assert len(data) == 12 + count * VERTEX.size + indices * 4, path
    end = 12 + count * VERTEX.size
    vertices = list(VERTEX.iter_unpack(data[12:end]))
    assert all(125**2 < sum(k*k for k in v[3:6]) < 129**2 for v in vertices), path
    for a,b,c in struct.iter_unpack('<III',data[end:]):
        p,q,r = vertices[a],vertices[b],vertices[c]
        ux,uy,uz = (q[k]-p[k] for k in range(3))
        vx,vy,vz = (r[k]-p[k] for k in range(3))
        n = (uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)
        assert any(n), (path,'zero-area triangle')
        assert sum(v*(p[k+3]+q[k+3]+r[k+3]) for k,v in enumerate(n)) >= 0, (path,'winding')
    assert len(set(v[6:] for v in vertices)) >= 2, (path,'missing authored colours')
    return indices//3, len(gzip.compress(data))


if __name__ == '__main__':
    furniture = json.loads((GAME/'src/furniture.json').read_text())
    stage_ids = [s['id'] for s in json.loads((GAME/'src/stages.json').read_text())]
    expected = {'furniture-' + k for k in furniture}
    expected.update({'caster-wheel','caster-fork','furniture-table-top','furniture-fan-head','furniture-box-flap','furniture-sofa-cushions'})
    expected.update('stage-' + str(i) + '-' + part for i in stage_ids for part in ('chassis','tailgate'))
    expected.update('stage-' + str(i) for i in stage_ids)
    expected.update('trunk-' + str(i) for i in range(8))
    expected.update('fold-' + str(i) for i in range(5))
    expected.update('glove-' + s + '-' + g for s in ('left','right') for g in ('open','closed'))
    expected.update('venue-cargo-' + str(i) for i in stage_ids)
    expected.add('boot')
    files = sorted(FOLDER.glob('*.bin'))
    assert {p.stem for p in files} == expected
    report = [verify(path) for path in files]
    print(f'{len(report)} meshes; {sum(t for t,b in report):,} non-degenerate triangles; '
          f'{sum(b for t,b in report):,} total gzip bytes.')
