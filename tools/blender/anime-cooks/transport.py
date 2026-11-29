"""Reversible GLB transport. Literal spans preserve headers, JPEGs, padding and unfamiliar data."""
import argparse
import gzip
import json
import struct
import zlib
from pathlib import Path

import numpy as np


def index_cache(words):
    # Mesh triangles reuse nearby vertices. Hits cost one small rank. Misses use
    # a short distance from the previous index or two separate residual byte planes.
    recent, misses, codes = [], [], bytearray()
    previous = 0
    for word in words.tolist():
        if word in recent:
            rank = recent.index(word)
            codes.append(rank)
            recent.pop(rank)
        else:
            difference = word - previous
            if abs(difference) <= 32:
                codes.append(65 + difference)
            else:
                codes.append(32)
                misses.append(difference % 65536)
        recent.insert(0, word)
        if len(recent) > 32:
            recent.pop()
        previous = word
    residuals = np.array(misses, dtype='<u2').view('u1').reshape(-1, 2)
    return bytes(codes) + residuals.T.tobytes()


def segment(raw, semantic, lanes):
    # Scale only if IEEE-754 reconstruction reproduces every original bit, including signed zero.
    scale = {'POSITION': 1000, 'NORMAL': 127, 'TEXCOORD_0': 1024, 'WEIGHTS_0': 255}.get(semantic, 0)
    if scale:
        floats = np.frombuffer(raw, '<f4')
        numbers = np.rint(floats.astype('float64') * scale)
        if not np.isfinite(numbers).all() or np.max(np.abs(numbers)) > 32767:
            return (0, 0, 0, 0), raw
        reconstructed = (numbers / scale).astype('<f4')
        if reconstructed.tobytes() != raw:
            return (0, 0, 0, 0), raw
        negative_zero = (numbers == 0) & np.signbit(numbers)
        width = 1 if np.max(np.abs(numbers)) <= 127 else 2
        numbers[negative_zero] = -(1 << (8 * width - 1))
        words = numbers.astype('<i' + str(width)).view('<u' + str(width))
    else:
        width = 2 if semantic == 'indices' else 1
        words = np.frombuffer(raw, '<u' + str(width))
    # Compare sequential and per-lane predictors. Byte planes collect repeated high bytes.
    best = None
    for stride in {1, lanes}:
        rows = words.reshape(-1, stride)
        for delta in (False, True):
            coded = rows.copy()
            if delta:
                coded[1:] -= rows[:-1]
            planes = coded.view('u1').reshape(-1, stride * width).T.tobytes()
            cost = len(zlib.compress(planes, 4))
            if best is None or cost < best[0]:
                best = cost, (scale, width, stride, int(delta)), planes
    if semantic == 'indices':
        cached = index_cache(words)
        if len(zlib.compress(cached, 4)) < best[0]:
            return (0, 2, 1, 2), cached
    return best[1:]


def pack_glb(data):
    json_size, = struct.unpack_from('<I', data, 12)
    doc = json.loads(data[20:20 + json_size])
    binary_start = 28 + json_size
    spans = []
    for mesh in doc['meshes']:
        for primitive in mesh['primitives']:
            for semantic, index in dict(primitive['attributes'], indices=primitive['indices']).items():
                accessor = doc['accessors'][index]
                view = doc['bufferViews'][accessor['bufferView']]
                shape = {'POSITION': (5126, 'VEC3', 3), 'NORMAL': (5126, 'VEC3', 3),
                         'TEXCOORD_0': (5126, 'VEC2', 2), 'WEIGHTS_0': (5126, 'VEC4', 4),
                         'JOINTS_0': (5121, 'VEC4', 4), 'indices': (5123, 'SCALAR', 3)}.get(semantic)
                if not shape or (accessor['componentType'], accessor['type']) != shape[:2]:
                    continue
                if accessor.get('byteOffset') or 'byteStride' in view or 'sparse' in accessor:
                    continue
                start = binary_start + view.get('byteOffset', 0)
                length = view['byteLength']
                width = {5126: 4, 5123: 2, 5121: 1}[shape[0]]
                expected = accessor['count'] * (1 if semantic == 'indices' else shape[2]) * width
                if expected == length and length % (width * shape[2]) == 0:
                    spans.append((start, length, semantic, shape[2]))
    parts = []
    position = 0
    def append(raw, setting=(0, 0, 0, 0), payload=None):
        if payload is None:
            payload = raw
        parts.append(struct.pack('<IIHBBB', len(raw), len(payload), *setting) + payload)
    for start, length, semantic, lanes in sorted(spans):
        if start < position:
            continue
        if start > position:
            append(data[position:start])
        raw = data[start:start + length]
        settings, payload = segment(raw, semantic, lanes)
        append(raw, settings, payload)
        position = start + length
    if position < len(data):
        append(data[position:])
    return gzip.compress(b'KAK1' + struct.pack('<II', len(data), len(parts)) + b''.join(parts), mtime=0)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for source in sorted(args.source.glob('*.glb')):
        data = source.read_bytes()
        packed = pack_glb(data)
        print(source.stem, len(packed), flush=True)
        (args.output / (source.stem + '.gz')).write_bytes(packed)
