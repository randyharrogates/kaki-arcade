import { expect, it, vi } from 'vitest';
import { contentSelectors, measureContentBounds, wokContentBounds, rasterContentBounds } from './content-bounds';
for (const selector of contentSelectors.split(', ')) it(`PLAT-034 measures ${selector} in board coordinates`, () => {
  const element = { closest: vi.fn<(selector: string) => object | null>(() => null), getBoundingClientRect: () => ({ x: 200, y: 100, width: 80, height: 40 }) };
  const root = { querySelectorAll: (selectors: string) => selectors.includes(selector) ? [element] : [] } as unknown as ParentNode;
  expect(measureContentBounds(root, 1280, 720)).toEqual([{ x: 300, y: 150, width: 120, height: 60 }]);
  expect(element.closest).toHaveBeenCalledWith('[inert], [hidden]');
  element.closest.mockReturnValue({});
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
  element.closest.mockReturnValue(null);
  element.getBoundingClientRect = () => ({ x: 0, y: 0, width: 0, height: 0 });
  expect(measureContentBounds(root, 1280, 720)).toEqual([]);
});

it('PLAT-034 picker suppresses raster measurement; tutorial and kitchen include it unchanged', () => {
  const raster = vi.fn(() => [{ x: 360, y: 98, width: 1200, height: 728 }, { x: 55, y: 34, width: 960, height: 21 }]);
  let picking = true;
  const root = { querySelectorAll: () => [], querySelector: () => picking ? {} : null } as unknown as ParentNode;
  expect(wokContentBounds(root, 1920, 1080, raster)).toEqual([]);
  expect(raster).not.toHaveBeenCalled();
  picking = false;
  expect(wokContentBounds(root, 1920, 1080, raster)).toEqual(raster.mock.results[0]?.value);
  expect(raster).toHaveBeenCalledTimes(1);
});

it('PLAT-034 raster provider preserves legacy visible children, complete floor and diagnostic bounds', () => {
  const box = { x: 100, y: 200, width: 30, height: 40 };
  const child = { visible: true, alpha: 1, getBounds: () => box };
  const background = { ...child };
  const children = [background, child, { ...child, visible: false }, { ...child, alpha: 0 }];
  const floor = { x: 360, y: 98, width: 1200, height: 728 };
  const legacy = children.filter(c => c !== background && c.visible && c.alpha > 0).map(c => ({ ...c.getBounds() }));
  legacy.push(floor, { x: 55, y: 34, width: 960, height: 21 });
  expect(rasterContentBounds(children, background, floor)).toEqual(legacy);
});

it('PLAT-034 excludes plaque textures already inside the kitchen rectangle',()=>{
  const getBounds=vi.fn(()=>({x:0,y:0,width:1920,height:1080}));
  const background={visible:true,alpha:1,getBounds};
  const plaque={visible:true,alpha:1,getBounds};
  const floor={x:300,y:202,width:1320,height:624};
  const boxes=rasterContentBounds([background,plaque],background,floor,[plaque]);
  expect(getBounds).not.toHaveBeenCalled();
  expect(boxes).toContain(floor);
  expect(boxes.some(box=>box.width===1920&&box.height===1080)).toBe(false);
});

it('PLAT-034 picker includes left heading and hint, rail and Team size', () => {
  for (const part of ['h1','.tr-cook-hint','.tr-cook-rail','.tr-cook-team']) expect(contentSelectors.split(', ')).toContain(`.tr-cook-picker:not([hidden]) ${part}`);
});
