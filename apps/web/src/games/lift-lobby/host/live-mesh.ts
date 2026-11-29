// Coordinates are metres in the simulation's x/y floor plane with z upward.
export interface Mesh {
  vertices: Uint8Array;
  indices: Uint32Array;
}

export function decodeMesh(bytes: ArrayBuffer): Mesh {
  if (bytes.byteLength < 12) throw new Error('Truncated Shift House mesh');
  const header = new DataView(bytes);
  const vertexCount = header.getUint32(4, true);
  const indexCount = header.getUint32(8, true);
  const indexOffset = 12 + vertexCount * 12;
  const magic = 0x314d4c4c; // design-lint-ignore-line: binary LLM1 mesh header, not a colour
  if (header.getUint32(0, true) !== magic || !vertexCount || !indexCount ||
      indexCount % 3 || bytes.byteLength !== indexOffset + 4 * indexCount)
    throw new Error('Invalid Shift House mesh');
  const indices = new Uint32Array(bytes, indexOffset, indexCount);
  for (const index of indices) if (index >= vertexCount) throw new Error('Invalid Shift House triangle index');
  return { vertices: new Uint8Array(bytes, 12, vertexCount * 12), indices };
}

type V3 = readonly [number,number,number];
type Vertex = readonly [V3,V3];

// A rounded unit capsule for sleeves and legs, a disc for markers and a cube for tape,
// all lit and depth-tested by the same pipeline as the authored geometry.
export function primitive(vertices: Vertex[], triangles: number[]): Mesh {
  const data = new Uint8Array(vertices.length * 12);
  const view = new DataView(data.buffer);
  vertices.forEach(([point,normal], i) => {
    for (const k of [0,1,2] as const) {
      view.setInt16(i*12+k*2, Math.round(point[k]*512), true);
      view.setInt8(i*12+6+k, Math.round(normal[k]*127));
      data[i*12+9+k] = 255;
    }
  });
  return {vertices:data, indices:new Uint32Array(triangles)};
}

export function roundedMesh(): Mesh {
  const vertices: Vertex[] = [], triangles:number[] = [];
  const rings = 8, sides = 12;
  for (let r=0;r<=rings;r++) {
    const elevation = Math.PI*r/rings-Math.PI/2;
    for (let i=0;i<sides;i++) {
      const theta = i*2*Math.PI/sides;
      const normal: V3 = [Math.cos(theta)*Math.cos(elevation), Math.sin(theta)*Math.cos(elevation), Math.sin(elevation)];
      vertices.push([normal,normal]);
      if (r<rings) {
        const a=r*sides+i, b=r*sides+(i+1)%sides;
        triangles.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
  }
  return primitive(vertices,triangles);
}

export function blockMesh(): Mesh {
  const vertices: Vertex[] = [], triangles:number[] = [];
  for (const k of [0,1,2] as const) for (const side of [-1,1]) {
    const base=vertices.length;
    for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]] as const) {
      const pos:[number,number,number]=[0,0,0], normal:[number,number,number]=[0,0,0];
      pos[k]=side; pos[(k+1)%3]=u*side; pos[(k+2)%3]=v;
      normal[k]=side; vertices.push([pos,normal]);
    }
    triangles.push(base,base+1,base+2,base,base+2,base+3);
  }
  return primitive(vertices,triangles);
}
