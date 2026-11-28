import type { Locator } from 'playwright';
import type { Harness } from './harness.js';

/** Check the live depth buffer and the composited image that a player actually sees. */
export async function verifyLiftWorld(h: Harness, rooms: Locator, expected: number) {
  await h.until(() => rooms.evaluateAll((nodes, count) => nodes.length === count && nodes.every(node => {
    if (!(node instanceof HTMLCanvasElement) || node.width < 100 || node.height < 100 || node.dataset.liftRenderer !== 'webgl2' || !(Number(node.dataset.liftTriangles) > 0)) return false;
    const gl = node.getContext('webgl2');
    return gl !== null && !gl.isContextLost() && Number(gl.getParameter(gl.DEPTH_BITS)) > 0 && gl.isEnabled(gl.DEPTH_TEST);
  }), expected), { label: 'Every live 3D room has a depth buffer', timeoutMs: 30000 });
  for (const room of await rooms.all()) {
    await h.until(async () => {
      const png = await room.screenshot({type:'png'});
      return h.host.evaluate(async encoded => {
        const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
        const image = await createImageBitmap(new Blob([bytes], {type:'image/png'}));
        const sample = new OffscreenCanvas(16, 16);
        const ctx = sample.getContext('2d');
        if (!ctx) throw Error('Cannot sample room screenshot');
        ctx.drawImage(image, 0, 0, 16, 16);
        image.close();
        const pixels = ctx.getImageData(0, 0, 16, 16).data;
        const colours = new Set<number>();
        for (let i=0; i<pixels.length; i+=4) {
          const red = pixels[i] ?? 0, green = pixels[i+1] ?? 0, blue = pixels[i+2] ?? 0;
          colours.add((red >> 4) * 256 + (green >> 4) * 16 + (blue >> 4));
        }
        return colours.size > 12;
      }, png.toString('base64'));
    }, {label:'Composited gameplay contains the furnished room', timeoutMs:15000});
  }
}
