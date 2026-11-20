import { describe, expect, it } from 'vitest';
import { stickModel } from '../../packages/controller-kit/src/stick-model';
import { floorRoute, stationWorkDone, walkArrived, walkDeflection } from './walk';

const area = { left: 0, top: 0, width: 178, height: 178 };
const origin = { x: 0, y: 0 };

describe('U-01 TR-001 UAT walking', () => {
  it('waits for the same station ingredient to finish and rejects partial, empty or burnt work', () => {
    const ready = { status: 'done', progress: 180, total: 180, contents: { id: 7, kind: 'chopped' } };
    expect(stationWorkDone(ready, 7, 'chopped')).toBe(true);
    expect(stationWorkDone({ ...ready, contents: { id: 7, kind: 'cooked' } }, 7, 'cooked')).toBe(true);
    for (const station of [undefined, { ...ready, status: 'working', progress: 179 },
      { ...ready, progress: 179 }, { ...ready, total: 0, progress: 0 },
      { ...ready, contents: null }, { ...ready, status: 'burnt' },
      { ...ready, contents: { id: 8, kind: 'chopped' } },
      { ...ready, contents: { id: 7, kind: 'raw' } }]) {
      expect(stationWorkDone(station, 7, 'chopped')).toBe(false);
    }
  });

  it('routes around stations without wrapping rows, and corrects within the starting tile', () => {
    const level = { width: 3, tiles: ['floor', 'station', 'floor', 'floor', 'floor', 'floor'].map(kind => ({ kind })) };
    expect(floorRoute(level, { x: 0.5, y: 0.5 }, 2)).toEqual([3, 4, 5, 2]);
    expect(floorRoute(level, { x: 0.8, y: 0.8 }, 0)).toEqual([0]);
    expect(() => floorRoute({ width: 3, tiles: ['floor', 'station', 'floor'].map(kind => ({ kind })) }, origin, 2)).toThrow('No floor route');
    expect(() => floorRoute(level, origin, 1)).toThrow('must be floor');
  });

  it('allows intermediate drift while keeping the final standing point precise enough', () => {
    expect(walkArrived({ x: 0.3, y: 0 }, origin, false)).toBe(true);
    expect(walkArrived({ x: 0.3, y: 0 }, origin, true)).toBe(false);
    expect(walkArrived({ x: 0.19, y: 0 }, origin, true)).toBe(true);
    expect(walkArrived({ x: 0.36, y: 0 }, origin, false)).toBe(false);
    expect(walkArrived({ x: 0.13, y: 0 }, origin, true, 0.12)).toBe(false);
  });

  it('inverts the actual controller deadzone for small, diagonal and full deflections', () => {
    for (const width of [68, 178]) {
      const box = { ...area, width };
      for (const distance of [0.12, 0.2, 0.5, 2]) {
        const goal = { x: distance / Math.SQRT2, y: -distance / Math.SQRT2 };
        const pointer = walkDeflection(origin, goal, box);
        const vector = stickModel(box, origin, pointer).vector;
        expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(Math.min(1, distance * 1.5));
        expect(vector.x).toBeGreaterThan(0); expect(vector.y).toBeLessThan(0);
      }
    }
    expect(walkDeflection(origin, origin, area)).toEqual(origin);
    expect(walkDeflection(origin, { x: 1, y: 1 }, { width: 0, height: 0 })).toEqual(origin);
  });

  it('converges without overshooting across delayed movement pulses', () => {
    for (const pulseMs of [68, 150, 200]) {
      let position = { x: 2, y: -1 };
      for (let step = 0; step < 160 && !walkArrived(position, origin, true); step++) {
        const pointer = walkDeflection(position, origin, area);
        const vector = stickModel(area, origin, pointer).vector;
        const next = { x: position.x + vector.x * 3 * pulseMs / 1000, y: position.y + vector.y * 3 * pulseMs / 1000 };
        expect(next.x).toBeGreaterThanOrEqual(0); expect(next.y).toBeLessThanOrEqual(0);
        position = next;
      }
      expect(walkArrived(position, origin, true)).toBe(true);
    }
  });
});
