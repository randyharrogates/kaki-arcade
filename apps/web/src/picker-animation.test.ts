import { TV_PRIMARY_WIDTH } from '../../../packages/ui/src/index';
import { expect, it, vi } from 'vitest';
import { pickerAnimation, pickerRects, pickerFocusAnimation, pickerFocusKeyframes, pickerLayout } from './picker-animation';

const small = { left: 0, top: 0, width: 100, height: 100 };
const large = { left: 0, top: 0, width: 300, height: 200 };
function fixture() {
  const styles = new Map<string, string>();
  const style = new Proxy({ removeProperty(key: string) { styles.delete(key === 'z-index' ? 'zIndex' : key); } }, {
    set(_target, key, value: string) { styles.set(String(key), value); return true; },
  });
  const animations: { onfinish: (() => void) | null; oncancel: (() => void) | null; cancel: ReturnType<typeof vi.fn>; commitStyles: ReturnType<typeof vi.fn> }[] = [];
  const animate = vi.fn(() => {
    const animation = { onfinish: null, oncancel: null, cancel: vi.fn(), commitStyles: vi.fn() };
    animations.push(animation); return animation;
  });
  const tile = { style, animate } as unknown as HTMLElement;
  const removeAttribute = vi.fn();
  const content = { style: {}, removeAttribute } as unknown as HTMLElement;
  let clip = 'inset(0px 100px 50px 0px round 0px)';
  return { controller: pickerAnimation(tile, content, () => clip), styles, removeAttribute, animations, animate, setClip(value: string) { clip = value; } };
}
it.each([true, false])('PLAT-020 releases clip fill and temporary layout on finish/cancel (opening=%s)', opening => {
  for (const event of ['onfinish', 'oncancel'] as const) {
    const f = fixture(); const done = vi.fn();
    f.controller.start(opening ? small : large, opening ? large : small, 1, opening, 1, done);
    const animation = f.animations[0]; if (!animation) throw new Error('Missing animation');
    animation[event]?.();
    expect(animation.cancel).toHaveBeenCalledOnce();
    expect(animation.commitStyles).not.toHaveBeenCalled();
    expect(f.styles.size).toBe(0); expect(f.removeAttribute).toHaveBeenCalledWith('style'); expect(done).toHaveBeenCalledOnce();
  }
});
it.each([true, false])('PLAT-020 reverses from the current visible rectangle without a blank frame (%s)', opening => {
  const f = fixture(); f.controller.start(opening ? small : large, opening ? large : small, 1, opening, 1, () => undefined);
  const visible = f.controller.interrupt(); if (!visible) throw new Error('Missing visible rectangle');
  expect(visible).toEqual({ left: 0, top: 0, width: 200, height: 150 });
  f.controller.start(visible, opening ? small : large, 1, !opening, 1, () => undefined);
  const frames = f.animate.mock.calls as unknown as [Record<string, string>[], { fill: string }][];
  expect(frames[1]?.[0][0]?.clipPath).toBe(opening ? 'inset(0px 0px 0px 0px round 13px)' : 'inset(0px 100px 50px 0px round 13px)');
  expect(frames[1]?.[1].fill).toBe('both');
});
it('PLAT-020 cleans resize/unmount and converts visible CSS insets at host scale', () => {
  const f = fixture(); f.controller.start(small, large, 2, true, 1, () => undefined);
  f.setClip('inset(0px 50px 25px 0px round 0px)');
  expect(f.controller.interrupt()?.width).toBe(200);
  f.controller.start(small, large, 1, true, 1, () => undefined);
  f.controller.clear(); f.controller.clear(); expect(f.styles.size).toBe(0);
});
it('PLAT-020 reduced motion applies the final layout without creating a mask', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  try { const f = fixture(); const done = vi.fn(); f.controller.start(large, small, 1, false, 10, done);
    expect(f.animate).not.toHaveBeenCalled(); expect(f.styles.size).toBe(0); expect(done).toHaveBeenCalledOnce();
  } finally { vi.unstubAllGlobals(); }
});

it.each([
  ['inset(10px)', { left: 10, top: 10, width: 280, height: 180 }],
  ['inset(10px 20px)', { left: 20, top: 10, width: 260, height: 180 }],
  ['inset(0px 50px 25px round 13px)', { left: 50, top: 0, width: 200, height: 175 }],
] as const)('PLAT-020 reads computed CSS shorthand %s before reversing', (clip, visible) => {
  const f = fixture(); f.controller.start(small, large, 1, true, 1, () => undefined);
  f.setClip(clip); expect(f.controller.interrupt()).toEqual(visible);
});
it('PLAT-020 resumes a same-state render from its visible rectangle and ignores retired cancel handlers', () => {
  const f = fixture(); f.controller.start(small, large, 1, true, 1, () => undefined);
  const old = f.animations[0]; if (!old) throw new Error('Missing animation');
  const visible = f.controller.interrupt(); if (!visible) throw new Error('Missing visible rectangle');
  f.controller.start(visible, large, 1, true, 1, () => undefined);
  expect(old.oncancel).toBeNull(); expect(old.onfinish).toBeNull();
  expect(f.styles.size).toBeGreaterThan(0);
  f.controller.clear(); expect(f.styles.size).toBe(0);
});

it('PLAT-020 reads every currently painted focus box before restarting an interrupted move', () => {
  const reads: string[] = [];
  const visible = { left: 70, top: 20, width: 180, height: 140 } as DOMRect;
  const tiles = new Map(['a', 'b', 'c'].map(id => [id, {
    getBoundingClientRect: () => { reads.push(id); return visible; },
  } as unknown as HTMLElement]));
  const boxes = pickerRects(tiles);
  expect(reads).toEqual(['a', 'b', 'c']);
  const f = fixture();
  const tile = { animate: f.animate } as unknown as HTMLElement;
  const content = { style: {}, removeAttribute: f.removeAttribute } as unknown as HTMLElement;
  const animation = pickerFocusAnimation(tile, content, boxes.get('b') ?? small, large, { duration: 377 });
  expect(f.animate.mock.calls[0]).toBeDefined();
  const calls = f.animate.mock.calls as unknown as [Record<string, string>[], unknown][];
  expect(calls[0]?.[0][0]).toMatchObject({ transform: 'translate(70px, 20px)', width: '180px', height: '140px' });
  expect(animation).toBeDefined();
});

it('PLAT-020 resize cancellation clears focus content geometry as well as normal completion', () => {
  const f = fixture();
  const tile = { animate: f.animate } as unknown as HTMLElement;
  const content = { style: {}, removeAttribute: f.removeAttribute } as unknown as HTMLElement;
  pickerFocusAnimation(tile, content, small, large, { duration: 377 });
  f.animations[0]?.oncancel?.();
  expect(f.removeAttribute).toHaveBeenCalledWith('style');
});

it('PLAT-020 a retired focus cancel event cannot clear the replacement move geometry', () => {
  const f = fixture();
  const tile = { animate: f.animate } as unknown as HTMLElement;
  const content = { style: {}, removeAttribute: f.removeAttribute } as unknown as HTMLElement;
  pickerFocusAnimation(tile, content, small, large, { duration: 377 });
  const retired = f.animations[0]?.oncancel;
  pickerFocusAnimation(tile, content, large, small, { duration: 377 });
  retired?.();
  expect(f.removeAttribute).not.toHaveBeenCalled();
  f.animations[1]?.oncancel?.();
  expect(f.removeAttribute).toHaveBeenCalledOnce();
});

it.each([60, 144])('PLAT-020 painted focus rect survives three presses interrupted at %d ms', elapsed => {
  let layout = { left: 55, top: 230, width: 1098, height: 795 };
  let active: { from: typeof layout; to: typeof layout } | undefined;
  let progress = 0;
  const frames: Record<string, string>[][] = [];
  const read = () => {
    if (!active) return { ...layout } as DOMRect;
    const box = { ...layout };
    for (const key of ['left', 'top', 'width', 'height'] as const)
      box[key] = active.from[key] + (active.to[key] - active.from[key]) * progress;
    // Position is relative to the CURRENT grid base, as in a real animated element.
    box.left += layout.left - active.to.left;
    box.top += layout.top - active.to.top;
    return box as DOMRect;
  };
  const tile = {
    dataset: {}, style: {}, getBoundingClientRect: read,
    animate(keyframes: Record<string, string>[]) {
      frames.push(keyframes);
      const first = keyframes[0]; if (!first) throw new Error('Missing first frame');
      const delta = first.transform?.match(/-?[\d.]+/g)?.map(Number) ?? [];
      active = { from: { left: layout.left + (delta[0] ?? 0), top: layout.top + (delta[1] ?? 0),
        width: parseFloat(first.width ?? ''), height: parseFloat(first.height ?? '') }, to: { ...layout } };
      progress = 0;
      return { cancel() { active = undefined; }, onfinish: null, oncancel: null };
    },
  } as unknown as HTMLElement;
  Object.defineProperty(tile.style, 'gridColumn', { set(value: string) {
    layout = value === '1' ? { left: 55, top: 230, width: 1098, height: 795 }
      : { left: TV_PRIMARY_WIDTH, top: 230, width: 678, height: 380 };
  } });
  const tiles = new Map([['a', tile]]);
  let animation: Animation | undefined;
  for (const focus of ['b', 'a', 'b']) {
    progress = elapsed / 377;
    const painted = pickerRects(tiles).get('a');
    if (!painted) throw new Error('Missing painted box');
    animation?.cancel();
    const target = pickerLayout(tiles, focus, false).get('a');
    if (!target) throw new Error('Missing layout box');
    animation = pickerFocusAnimation(tile, null, painted, target, { duration: 377 });
    const firstPaint = read();
    for (const key of ['left', 'top', 'width', 'height'] as const)
      expect(firstPaint[key] - painted[key]).toBeCloseTo(0, 10);
    expect(firstPaint.left).toBeGreaterThanOrEqual(55);
    expect(firstPaint.left + firstPaint.width).toBeLessThanOrEqual(1865);
  }
  expect(frames).toHaveLength(3);
});

it('PLAT-020 uses the real 1080p single-move rectangles without tile-derived scaling', () => {
  const primary = { left: 55, top: 230, width: 1098, height: 795 };
  const side = { left: TV_PRIMARY_WIDTH, top: 230, width: 678, height: 380 };
  const third = { left: TV_PRIMARY_WIDTH, top: 645, width: 678, height: 380 };
  const anchor = { justifySelf: 'start', alignSelf: 'start' };
  expect(pickerFocusKeyframes(primary, side)).toEqual([
    { transform: 'translate(-1132px, 0px)', width: '1098px', height: '795px', ...anchor },
    { transform: 'none', width: '678px', height: '380px', ...anchor },
  ]);
  expect(pickerFocusKeyframes(side, primary)).toEqual([
    { transform: 'translate(1132px, 0px)', width: '678px', height: '380px', ...anchor },
    { transform: 'none', width: '1098px', height: '795px', ...anchor },
  ]);
  expect(pickerFocusKeyframes(third, third)).toBeUndefined();
  expect(pickerFocusKeyframes(third, { ...third, left: third.left + 0.5 })).toBeUndefined();
  const f = fixture();
  const tile = { animate: f.animate } as unknown as HTMLElement;
  const content = { style: {}, removeAttribute: f.removeAttribute } as unknown as HTMLElement;
  expect(pickerFocusAnimation(tile, content, third, third, { duration: 377 })).toBeUndefined();
  expect(f.animate).not.toHaveBeenCalled();
  pickerFocusAnimation(tile, content, side, primary, { duration: 377 });
  expect(content.style).toMatchObject({ width: '1098px', height: '795px' });
});

it('PLAT-020 retargets at 60 ms from animated geometry even after the grid base moves', async () => {
  const { expand, bezier, bezierAt } = await import('@kaki/ui');
  const start = { left: 55, top: 230, width: 1098, height: 795 };
  const destination = { left: TV_PRIMARY_WIDTH, top: 645, width: 678, height: 380 };
  const motion = expand(start, destination, { reduced: false });
  const interpolate = (from: typeof start, to: typeof start, time: number) => {
    const progress = bezierAt(bezier.inOut, Math.min(1, time / motion.options.duration));
    return Object.fromEntries(Object.keys(from).map(key => {
      const k = key as keyof typeof start;
      return [k, from[k] + (to[k] - from[k]) * progress];
    })) as typeof start;
  };
  const drawn = interpolate(start, destination, 60);
  const animate = vi.fn(() => ({ playState: 'running', cancel: vi.fn(), onfinish: null, oncancel: null }));
  const tile = { animate, getBoundingClientRect: () => drawn } as unknown as HTMLElement;
  pickerFocusAnimation(tile, null, start, destination, motion.options);
  const captured = pickerRects(new Map([['tile', tile]])).get('tile');
  for (const key of ['left', 'top', 'width', 'height'] as const) expect(captured?.[key]).toBeCloseTo(drawn[key], 10);
  if (!captured) throw new Error('Missing drawn box');
  const frames = pickerFocusKeyframes(captured, start);
  expect(frames?.[0]).toMatchObject({ width: `${String(drawn.width)}px`, height: `${String(drawn.height)}px`,
    transform: `translate(${String(captured.left - start.left)}px, ${String(captured.top - start.top)}px)` });
  let previous = interpolate(start, destination, 60);
  for (let time = 0; time <= motion.options.duration; time += 1000 / 60) {
    const next = interpolate(captured, start, time);
    for (const key of ['left', 'top', 'width', 'height'] as const)
      expect(Math.abs(next[key] - previous[key])).toBeLessThanOrEqual(105);
    previous = next;
  }
});


it('PLAT-020 samples actual transform AND size through two moves, cancellation and finish for 1 s', async () => {
  const { expand, bezier, bezierAt } = await import('@kaki/ui');
  type Box = typeof small;
  interface Running { frames: Keyframe[]; start: number; duration: number; playState: string;
    onfinish: (() => void) | null; oncancel: (() => void) | null; cancel: () => void };
  let now = 0;
  // The viewport origin need not equal the previous animation's saved destination:
  // ancestor layout/host scaling can change it before the next state is rendered.
  let origin = 0;
  let focus = 'a';
  const layout = (id: string): Box => id === focus
    ? { left: 55 + origin, top: 264, width: 1098, height: 761 }
    : { left: TV_PRIMARY_WIDTH + origin, top: id === ['a', 'b', 'c'].find(id => id !== focus) ? 264 : 662,
      width: 678, height: 363 };
  const running = new Map<string, Running>();
  const css = (id: string): Box => {
    const base = layout(id), animation = running.get(id);
    if (animation?.playState !== 'running') return base;
    const first = animation.frames[0] ?? {}, last = animation.frames[1] ?? {};
    const delta = String(first.transform).match(/-?[\d.]+/g)?.map(Number) ?? [0, 0];
    const progress = bezierAt(bezier.inOut, Math.min(1, (now - animation.start) / animation.duration));
    return { left: base.left + (delta[0] ?? 0) * (1 - progress), top: base.top + (delta[1] ?? 0) * (1 - progress),
      width: parseFloat(String(first.width)) * (1 - progress) + parseFloat(String(last.width)) * progress,
      height: parseFloat(String(first.height)) * (1 - progress) + parseFloat(String(last.height)) * progress };
  };
  const tiles = new Map(['a', 'b', 'c'].map(id => [id, {
    dataset: {}, style: {}, getBoundingClientRect: () => css(id),
    animate(frames: Keyframe[], options: KeyframeAnimationOptions) {
      const animation: Running = { frames, start: now, duration: Number(options.duration), playState: 'running',
        onfinish: null, oncancel: null, cancel() { this.playState = 'idle'; this.oncancel?.(); } };
      running.set(id, animation); return animation;
    },
  } as unknown as HTMLElement]));
  vi.stubGlobal('getComputedStyle', (tile: HTMLElement) => {
    const id = [...tiles].find(([, value]) => value === tile)?.[0] ?? 'a';
    const drawn = css(id), base = layout(id);
    return { transform: `matrix(1, 0, 0, 1, ${String(drawn.left - base.left)}, ${String(drawn.top - base.top)})`,
      width: String(drawn.width), height: String(drawn.height) };
  });
  const speeds = new Map<string, number>();
  const move = (next: string) => {
    const painted = pickerRects(tiles); // same pre-mutation capture as ReadyGamePicker
    const actual = new Map([...tiles].map(([id, tile]) => [id, tile.getBoundingClientRect()]));
    for (const animation of running.values()) animation.cancel();
    focus = next;
    const targets = pickerLayout(tiles, focus, false);
    for (const [id, tile] of tiles) {
      const from = painted.get(id), to = targets.get(id);
      if (!from || !to) throw new Error('Missing box');
      const motion = expand(from, to, { reduced: false });
      pickerFocusAnimation(tile, null, from, to, motion.options);
      const travel = Math.max(...(['left', 'top', 'width', 'height'] as const).map(key => Math.abs(from[key] - to[key])));
      speeds.set(id, Math.max(speeds.get(id) ?? 0, travel * 2.86 / motion.options.duration));
      // Cancellation and replacement happen in one task: the first painted frame is identical.
      expect(css(id)).toEqual(actual.get(id));
    }
  };
  try {
    move('b');
    const retired = [...running.values()];
    const previous = new Map([...tiles].map(([id]) => [id, css(id)]));
    let previousTime = now;
    const times = [...Array.from({ length: 59 }, (_, index) => (index + 1) * 16.7), 60, 377, 437, 1000]
      .sort((a, b) => a - b);
    for (const time of times) {
      now = time;
      if (time === 60) { origin = 21; move('c'); }
      // Even a queued callback from the retired move cannot clear its replacement.
      if (time === 377) for (const animation of retired) animation.onfinish?.();
      for (const animation of running.values()) if (animation.playState === 'running' && now >= animation.start + animation.duration) {
        animation.onfinish?.();
      }
      for (const [id] of tiles) {
        const next = css(id), last = previous.get(id);
        if (!last) throw new Error('Missing previous box');
        for (const key of ['left', 'top', 'width', 'height'] as const)
          expect(Math.abs(next[key] - last[key]), `${id}.${key} at ${String(time)}`).toBeLessThanOrEqual((speeds.get(id) ?? 0) * (now - previousTime) + 2);
        previous.set(id, next);
      }
      previousTime = now;
    }
  } finally { vi.unstubAllGlobals(); }
});
