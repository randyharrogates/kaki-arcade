import { describe, expect, it } from 'vitest';
import { BUTTON, createTick, EMPTY_SETUP, STEP_MS, STEPS_PER_SECOND } from '@kaki/platform';
import { checkLayout, checkPrivateView } from '@kaki/platform/kit';
import { placeController } from '@kaki/platform/private-placement';
import { placeController as shippedPlacement } from '../../../packages/controller-kit/src/private-panel';
import { tabaoRush as realGame } from './rules/game';
import { tabaoRush } from './rules/playing.fixture';
import { DASH_DISTANCE, WALK_SPEED } from './rules/state';
import type { TabaoState } from './rules/state';
import { prepareStations } from './rules/stations';
import { twin } from '../../../packages/platform/src/session/testing.fixture';
const player = { id: 'seat-1', seat: 1, name: 'Cook', colour: 'seat-1' as const };
function initial() { return tabaoRush.init(42, [player], {}, EMPTY_SETUP); }
function input(button = 0, pressed = button, x = 0, y = 0) {
  return createTick({ frames: new Map([[player.id, { held: button, pressed, released: 0,
    axes: [x,y,0,0], age: 0, seq: 0 }]]) });
}
function step(state: TabaoState, button = 0, pressed = button, x = 0, y = 0) {
  return tabaoRush.step(state, input(button,pressed,x,y), STEP_MS);
}
function crate() {
  const state = initial();
  return { ...state, cooks: state.cooks.map(c => ({ ...c, x:3.5,y:2.2,facing:6 as const,targetTile:13 })) };
}
describe('TR-020 phone controls', () => {
  it('valid pick/play layouts with cook picks fit each phone with kit floors', () => {
    const pick = realGame.init(42,[player,{ ...player,id:'seat-2',seat:2,colour:'seat-2' }],{},EMPTY_SETUP);
    const play = { ...pick, phase: 'play' as const };
    expect(play.picks).toHaveLength(2);
    for (const state of [pick, play]) {
      const layout = realGame.controllerLayout(state,player.id), view = realGame.privateView(state,player.id);
      expect(checkLayout(layout)).toEqual([]);
      if (view) expect(checkPrivateView(view)).toEqual([]);
      for (const [width,height] of [[844,390],[667,375],[932,430]] as const) {
        const placed = shippedPlacement(layout,view,{width,height:height-68},true,{}, {width,height});
        expect(placed.fits, `${String(width)} ${String(state.phase)}`).toBe(true);
        if (state.phase === 'play') expect(placed.gap).toBe(({ 667: 13, 844: 21, 932: 21 })[width]); // D-306 / D-384.
        const buttons = placed.parts.filter(p => p.control.kind === 'button');
        expect(buttons).toHaveLength(4);
        for (const part of buttons) {
          if (state.phase === 'play') expect(part.width).toBeCloseTo(({ 667: 108, 844: 110, 932: 121 })[width]);
          expect(part.width).toBeGreaterThanOrEqual((width >= 844 ? 110 : 89)-0.01);
          expect(part.height).toBe(part.width);
        }
      }
    }
    const view = realGame.privateView({ ...pick,phase:'play' },player.id);
    expect(view).toBeNull();
    expect(JSON.stringify(view)).not.toContain('Uncle');
    expect(realGame.privateView(pick,player.id)).toBeNull();
    expect(realGame.privateView({ ...pick,phase:'play' },'unknown')).toBeNull();
  });
  it.each([[667,375],[844,390]])('TR-064 TR-061 D-355 picker controller fits %i × %i at faceFloor', (width,height) => {
    const state = realGame.init(42,[player],{},EMPTY_SETUP);
    const layout = realGame.controllerLayout(state,player.id);
    const placed = shippedPlacement(layout,null,{width,height:height-68},true,{}, {width,height});
    expect(placed.fits).toBe(true);
    expect(placed.parts.map(p=>p.control.kind)).toEqual(['stick','button','button','button','button']);
    for (const part of placed.parts) if (part.control.kind==='button') {
      expect(part.width).toBeGreaterThanOrEqual(Math.max(89,110*Math.min(1,Math.max(width,height)/844)));
      expect(part.height).toBe(part.width);
    }
  });
  it.each([[844, 322], [844, 301], [874, 301], [874, 290]])(
    'TR-020 CTRL-007 D-341 shake placement at %i × %i', (width, height) => {
      const layout = tabaoRush.controllerLayout(initial(), player.id);
      expect(layout.controls).toContainEqual({ kind: 'shake', id: 'wok-toss', button: 'face-right' });
      expect(checkLayout(layout)).toEqual([]);
      const area = { width, height }, viewport = { width, height: height + 68 };
      const placed = placeController(layout, null, area, true, {}, viewport, 21);
      const plain = { ...layout, controls: layout.controls.filter(c => c.kind !== 'shake') };
      const before = placeController(plain, null, area, true, {}, viewport);
      const scale = (p: typeof placed) => Math.min(1, width / p.required.width, height / p.required.height);
      expect(placed.fits).toBe(height !== 290);
      expect(placed.parts).toHaveLength(5);
      if (!placed.status) throw Error('Missing status row');
      const floor = width >= 844 ? 110 : 89;
      // CTRL-001/002: motion status uses free space without moving any slot.
      expect(placed.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height }))).toEqual(before.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height })));
      const portrait = height === 776;
      const margin = portrait || height === 322 ? 13 : height === 290 ? 5 : 8;
      const size = 110, gap = height === 322 ? 21 : 13;
      const step = portrait ? (size+gap)/Math.SQRT2 : Math.ceil((size+gap)/Math.SQRT2*64)/64;
      const left = portrait ? (width-size-2*step)/2 : height === 322 ? 535 : width-(height === 290 ? 289 : 292);
      const top = portrait ? 225 : margin;
      expect(placed.status).toEqual(portrait
        ? {left:margin,top:top+size+2*step+5,width:width-2*margin,height:21}
        : {left:margin+183,top:margin,width:left-margin-188,height:21});
      expect(placed.parts.find(p => p.control.kind === 'stick')).toMatchObject({
        left:margin,top:portrait ? 34 : height-margin-178,width:178,height:178,
      });
      const offsets = { 'face-top': [step, 0], 'face-left': [0, step],
        'face-right': [2 * step, step], 'face-bottom': [step, 2 * step] };
      for (const box of placed.parts) {
        expect(box.width).toBeGreaterThanOrEqual(floor);
        expect(box.height).toBeGreaterThanOrEqual(floor);
        if (box.control.kind === 'button') {
          const offset = offsets[box.control.button as keyof typeof offsets];
          expect(box.left).toBeCloseTo(left + (offset[0] ?? 0));
          expect(box.top).toBeCloseTo(top + (offset[1] ?? 0));
          expect(box.width).toBe(size);
          expect(box.height).toBe(size);
        }
      }
      const overlaps = (a: typeof placed.status, b: typeof placed.status) =>
        a.left < b.left + b.width && b.left < a.left + a.width &&
        a.top < b.top + b.height && b.top < a.top + a.height;
      for (const [i, box] of placed.parts.entries()) {
        expect(overlaps(box, placed.status)).toBe(false);
        for (const other of placed.parts.slice(i + 1)) {
          if (box.control.kind === 'button' && other.control.kind === 'button') {
            expect(Math.hypot(box.left - other.left, box.top - other.top))
              .toBeGreaterThanOrEqual((box.width + other.width) / 2);
          } else expect(overlaps(box, other)).toBe(false);
        }
      }
      for (const box of [...placed.parts, placed.status]) {
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect((1 - scale(placed)) * width / 2 + (box.left + box.width) * scale(placed)).toBeLessThanOrEqual(width);
        expect((box.top + box.height) * scale(placed)).toBeLessThanOrEqual(height);
      }
      if (height === 290) {
        expect(scale(placed)).toBeCloseTo(scale(before), 10);
        expect(placed.required).toEqual(before.required);
        expect(placed.parts.filter(p => p.control.kind === 'button'))
          .toEqual(before.parts.filter(p => p.control.kind === 'button'));
      } else expect(scale(placed)).toBe(1);
    });
  it('each face maps to its rule action; Cross and Triangle use press edges', () => {
    const controls = tabaoRush.controllerLayout(initial(),player.id).controls;
    expect(controls.filter(c => c.kind === 'button').map(c => [c.id,c.button,c.disabled ?? false])).toEqual([
      ['cross','face-bottom',false],['circle','face-right',false],['square','face-left',false],['triangle','face-top',false],
    ]);
    const taken = step(crate(),1 << BUTTON.FACE_BOTTOM);
    expect(taken.inventory.held[player.id]?.ingredient).toBe('cucumber');
    expect(step(taken,1 << BUTTON.FACE_BOTTOM,0).inventory.held[player.id]).toBeDefined();
    const thrown = step(taken,1 << BUTTON.FACE_TOP);
    expect(thrown.inventory.held[player.id]).toBeUndefined();
    expect(thrown.inventory.flights).toHaveLength(1);
    const walk = step(initial(),0,0,1,0), dash = step(initial(),1 << BUTTON.FACE_LEFT,undefined,1,0);
    expect((dash.cooks[0]?.x ?? 0)-(walk.cooks[0]?.x ?? 0)).toBeCloseTo(DASH_DISTANCE);
    expect(step(dash,1 << BUTTON.FACE_LEFT,0).cooks[0]?.x).toBe(dash.cooks[0]?.x);
    const cooled = step(dash,1 << BUTTON.FACE_LEFT);
    expect(cooled.cooks[0]?.x).toBe(dash.cooks[0]?.x);
    expect(step({ ...cooled,tick:60 },1 << BUTTON.FACE_LEFT).cooks[0]?.x).toBeGreaterThan(dash.cooks[0]?.x ?? 0);
  });
  it('Circle continues extinguishing with held frames and stops on release', () => {
    const base = crate();
    let state = prepareStations({ ...base, level: { ...base.level,
      tiles: base.level.tiles.map((tile,i) => i === 13
        ? { kind: 'station', stationId: 'chop', stationType: 'chop' } : tile) } });
    const station = state.stations?.[13]; if (!station) throw new Error('Missing station');
    state = { ...state, stations:{ ...state.stations,13:{ ...station,fire:true,extinguish:0 } },
      inventory:{ ...state.inventory,held:{ [player.id]:{id:99,kind:'extinguisher',place:{kind:'held',cook:player.id}} } } };
    const pressed = step(state,1 << BUTTON.FACE_RIGHT);
    const held = step(pressed,1 << BUTTON.FACE_RIGHT,0);
    expect(pressed.stations?.[13]?.extinguish).toBe(1);
    expect(held.stations?.[13]?.extinguish).toBe(2);
    expect(step(held).stations?.[13]?.extinguish).toBe(0);
  });
  it('input boundary applies the newly arrived stick on the next step and stops immediately', () => {
    const t = twin({game:tabaoRush,seed:42,players:1,settings:{}});
    const before = t.session.state?.cooks[0]?.x; if (before === undefined) throw new Error('Missing cook');
    t.buffer.receive(player.id,0,0,[1,0,0,0]);
    expect(t.session.state?.cooks[0]?.x).toBe(before);
    t.session.advance(STEP_MS);
    expect(t.session.state?.cooks[0]?.x).toBeCloseTo(before+WALK_SPEED/STEPS_PER_SECOND);
    t.buffer.receive(player.id,1,0,[-1,0,0,0]);t.session.advance(STEP_MS);
    expect(t.session.state?.cooks[0]?.x).toBeCloseTo(before);
    t.buffer.receive(player.id,2,0,[0,0,0,0]);t.session.advance(STEP_MS);
    expect(t.session.state?.cooks[0]?.x).toBeCloseTo(before);
  });
});
