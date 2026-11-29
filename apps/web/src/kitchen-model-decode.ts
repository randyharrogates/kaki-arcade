/** Invert the per-accessor byte planes written by the cook transport packer. */
function decodeIndices(input: DataView, start: number, length: number, target: DataView, offset: number, count: number): void {
  const misses = (length - count) / 2;
  if (!Number.isInteger(count) || !Number.isInteger(misses) || misses < 0) throw Error('Invalid cook indices');
  const recent = new Uint16Array(32);
  let used = 0;
  let previous = 0;
  let residual = 0;
  for (let index = 0; index < count; index++) {
    const code = input.getUint8(start + index);
    let value: number;
    let shift = Math.min(used, 31);
    if (code < 32) {
      const hit = recent[code];
      if (code >= used || hit === undefined) throw Error('Invalid cook index reference');
      value = hit;
      shift = code;
    } else if (code === 32) {
      if (residual >= misses) throw Error('Missing cook index');
      const low = input.getUint8(start + count + residual);
      const high = input.getUint8(start + count + misses + residual++);
      value = (previous + low + (high << 8)) & 65535;
    } else {
      if (code > 97) throw Error('Invalid cook index distance');
      value = previous + code - 65;
    }
    for (let rank = shift; rank > 0; rank--) recent[rank] = recent[rank - 1] ?? 0;
    recent[0] = value;
    if (used < 32) used++;
    target.setUint16(offset + index * 2, value, true);
    previous = value;
  }
  if (residual !== misses) throw Error('Unused cook indices');
}

export function unpackKitchenModel(buffer: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4 || bytes[0] !== 75 || bytes[1] !== 65 || bytes[2] !== 75 || bytes[3] !== 49) return buffer;
  const input = new DataView(buffer);
  const outputSize = input.getUint32(4, true);
  const segmentCount = input.getUint32(8, true);
  if (outputSize > 64 * 1024 * 1024 || segmentCount > bytes.length / 13) throw Error('Invalid cook transport');
  const output = new Uint8Array(outputSize);
  const target = new DataView(output.buffer);
  let next = 12;
  let written = 0;
  for (let segment = 0; segment < segmentCount; segment++) {
    const size = input.getUint32(next, true);
    const length = input.getUint32(next + 4, true);
    const scale = input.getUint16(next + 8, true);
    const width = input.getUint8(next + 10);
    const lanes = input.getUint8(next + 11);
    const delta = input.getUint8(next + 12);
    next += 13;
    if (next + length > bytes.length || written + size > outputSize) throw Error('Truncated cook transport');
    if (!width) {
      if (size !== length) throw Error('Invalid cook literal');
      output.set(bytes.subarray(next, next + length), written);
    } else if (delta === 2 && width === 2 && lanes === 1 && !scale) {
      decodeIndices(input, next, length, target, written, size / 2);
    } else {
      if ((width !== 1 && width !== 2) || lanes < 1 || lanes > 4 || delta > 1 ||
          length % (width * lanes) !== 0 || size !== length / width * (scale ? 4 : width)) throw Error('Invalid cook accessor');
      const rows = length / (width * lanes);
      const modulus = 2 ** (width * 8);
      const sign = modulus / 2;
      for (let lane = 0; lane < lanes; lane++) {
        let previous = 0;
        const plane = next + lane * width * rows;
        for (let row = 0; row < rows; row++) {
          let word = input.getUint8(plane + row);
          if (width === 2) word |= input.getUint8(plane + rows + row) << 8;
          if (delta) word = (word + previous) & (modulus - 1);
          previous = word;
          const index = row * lanes + lane;
          if (scale) {
            const value = word === sign ? -0 : (word >= sign ? word - modulus : word) / scale;
            target.setFloat32(written + index * 4, value, true);
          } else if (width === 2) target.setUint16(written + index * width, word, true);
          else target.setUint8(written + index, word);
        }
      }
    }
    next += length;
    written += size;
  }
  if (next !== bytes.length || written !== outputSize) throw Error('Incomplete cook transport');
  return output.buffer;
}
