import { expect, it } from 'vitest';
import { unpackKitchenModel } from './kitchen-model-decode';

interface Segment { raw: Uint8Array; packed: number[]; scale: number; width: number; lanes: number; mode: number }
function transport(segments: Segment[]): ArrayBuffer {
  const size = segments.reduce((total, segment) => total + segment.raw.length, 0);
  const bytes = new Uint8Array(12 + segments.reduce((total, segment) => total + 13 + segment.packed.length, 0));
  const header = new DataView(bytes.buffer);
  bytes.set([75, 65, 75, 49]);
  header.setUint32(4, size, true);
  header.setUint32(8, segments.length, true);
  let at = 12;
  for (const segment of segments) {
    header.setUint32(at, segment.raw.length, true);
    header.setUint32(at + 4, segment.packed.length, true);
    header.setUint16(at + 8, segment.scale, true);
    bytes.set([segment.width, segment.lanes, segment.mode, ...segment.packed], at + 10);
    at += 13 + segment.packed.length;
  }
  return bytes.buffer;
}
it('reconstructs float bits, literal padding and all mesh-index commands', () => {
  const floats = new Uint8Array(new Float32Array([0.001, -0, -0.001, 0.002]).buffer);
  const indices = new Uint8Array(new Uint16Array([513, 514, 513, 100]).buffer);
  const literal = Uint8Array.of(7, 0);
  const segments = [
    { raw: floats, packed: [1, 254, 0, 255, 0, 2, 128, 128], scale: 1000, width: 2, lanes: 2, mode: 1 },
    { raw: indices, packed: [32, 66, 1, 32, 1, 99, 2, 254], scale: 0, width: 2, lanes: 1, mode: 2 },
    { raw: literal, packed: [...literal], scale: 0, width: 0, lanes: 0, mode: 0 },
  ];
  expect([...new Uint8Array(unpackKitchenModel(transport(segments)))]).toEqual(segments.flatMap(segment => [...segment.raw]));
});
it('accepts existing GLBs and rejects truncated packed data', () => {
  const legacy = Uint8Array.of(103, 108, 84, 70).buffer;
  expect(unpackKitchenModel(legacy)).toBe(legacy);
  expect(() => unpackKitchenModel(transport([{ raw: Uint8Array.of(1), packed: [1], width: 0, scale: 0, lanes: 0, mode: 0 }]).slice(0, -1))).toThrow();
});
