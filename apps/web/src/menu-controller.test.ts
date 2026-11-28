import { layoutFor } from '@kaki/platform/layout';
import { controllerLayout as rabakzLayout } from '../../../games/rabakz/src/rules/views';
import { expect, it, vi } from 'vitest';
import { createSoundEngine, soundLevels } from '@kaki/platform';
import type { SoundContext } from '@kaki/platform';
import { faceFloor } from '@kaki/platform/phone-placement';
import { placeController } from '../../../packages/controller-kit/src/private-panel';
import { MemoryStorage } from './testing.fixture';
import type { LayoutOutput } from '@kaki/controller-kit';
import { controllerLayout, selectionStatus, dispatchMenuKey, menuAllowed, menuKey, menuLayout, menuLayoutFor, menuScreen, gameplayWatchHeading } from './menu-controller';
import { phoneController, phoneView } from './phone';
import { hostKeyboard } from './host-keyboard';
import { pauseLevelKey, stepLevel } from './pause-level';

const output = (control: string, value: LayoutOutput['value'] = true): LayoutOutput => ({ control, value, phase: 'press', revision: 0 });
it('PLAT-023 / CTRL-001 phone moves use the TV focus and slider path, save levels and resume', () => {
  let active: HTMLElement | null = null;
  const storage = new MemoryStorage();
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn() });
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn() });
  const context = { currentTime: 0, state: 'running', destination: node(), createGain: () => ({ ...node(), gain: param() }), createDynamicsCompressor: () => ({ ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }) } as unknown as SoundContext;
  const sound = createSoundEngine(context, storage);
  const resume = vi.fn();
  const nodes = ['Resume', 'Effects', 'Music', 'Quit'].map(textContent => {
    const node = { textContent, focus: () => { active = node as unknown as HTMLElement; }, click: textContent === 'Resume' ? resume : vi.fn() };
    return node as unknown as HTMLElement;
  });
  const keyboard = hostKeyboard({ state: () => ({ phase: 'paused', teams: false }), controls: () => nodes, active: () => active, join() { /* No join during pause. */ }, leave() { /* No leave during pause. */ }, command: resume });
  const press = (control: string, value: LayoutOutput['value'] = true) => {
    const key = menuKey(output(control, value));
    let defaultPrevented = false;
    const event = { key, code: key, type: 'keydown', repeat: false, get defaultPrevented() { return defaultPrevented; }, preventDefault() { defaultPrevented = true; }, stopPropagation() { /* The slider consumes horizontal keys. */ } } as KeyboardEvent;
    const channel = active?.textContent === 'Effects' ? 'effects' : active?.textContent === 'Music' ? 'music' : null;
    if (channel) pauseLevelKey(event, direction => { sound.setLevel(channel, stepLevel(sound.getLevel(channel), direction)); });
    keyboard.key(event);
  };
  nodes[0]?.focus();
  press('console-menu-pad', 'down'); expect(active).toBe(nodes[1]);
  press('console-menu-pad', 'right'); expect(sound.getLevel('effects')).toBe(80); expect(active).toBe(nodes[1]);
  press('console-menu-pad', 'down'); press('console-menu-pad', 'left'); expect(sound.getLevel('music')).toBe(45);
  press('console-menu-pad', 'up'); press('console-menu-pad', 'up'); press('console-menu-choose'); expect(resume).toHaveBeenCalledOnce();
  press('console-menu-back'); expect(resume).toHaveBeenCalledWith('resume');
  expect(soundLevels(storage)).toEqual({ effects: 80, music: 45 });
  expect(menuKey({ ...output('console-menu-choose'), phase: 'release' })).toBeNull();
});
it('PLAT-023 / PLAT-035 only the leader can Quit or carry on after a disconnect', () => {
  expect(menuAllowed('Enter', false, false, true, false)).toBe(false);
  expect(menuAllowed('Enter', true, false, true, false)).toBe(true);
  expect(menuAllowed('Escape', false, false, false, false)).toBe(true);
  expect(menuAllowed('Escape', false, true, false, false)).toBe(false);
  expect(menuAllowed('Enter', false, true, false, true)).toBe(false);
  expect(menuAllowed('ArrowRight', false, true, false, true)).toBe(true);
});
it('PLAT-030 console menus replace gameplay controls only where the TV owns the choice', () => {
  const base = { ...phoneView('lobby'), connected: true, seat: 2, leader: false };
  expect(menuScreen({ ...base, phase: 'paused' })).toBe(true);
  expect(menuScreen({ ...base, phase: 'paused', renaming: true })).toBe(false);
  expect(menuScreen({ ...base, phase: 'results' })).toBe(true);
  for (const screen of ['picker', 'start'] as const) {
    const view = { ...base, phase: 'lobby' as const, picker: { v: 1 as const, t: 'picker-state' as const, screen, revision: 0, game: null, leaderName: 'Leader', reason: null, failed: false } };
    expect(menuScreen(view)).toBe(true);
    expect(menuScreen({ ...view, leader: true })).toBe(true);
  }
  // Card grids, answer options, cook selection and level selection stay game-owned.
  for (const controls of [[{ kind: 'grid', id: 'cards', rows: 1, cols: 1, cells: [{ label: 'Card' }] }], [{ kind: 'options', id: 'answers', options: [{ id: 'a', label: 'Answer' }] }], [{ kind: 'grid', id: 'cooks', rows: 1, cols: 1, cells: [{ label: 'Cook' }] }], [{ kind: 'options', id: 'levels', options: [{ id: 'one', label: 'Level 1' }] }]]) {
    const view = { ...base, phase: 'playing', layout: true, gameLayout: { revision: 0, controls } } as Parameters<typeof controllerLayout>[0];
    expect(menuScreen(view)).toBe(false);
    expect(phoneController(view)).not.toBeNull();
    expect(controllerLayout(view)?.controls).toEqual([
      ...(view.gameLayout?.controls ?? []), { kind: 'stick', id: 'unused-stick', disabled: true },
      ...(['face-right', 'face-bottom', 'face-left', 'face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true })),
    ]);

  }
  expect(menuScreen({ ...base, connected: false, phase: 'paused' })).toBe(false);
  expect(menuScreen({ ...base, settings: { kind: 'console-settings', screen: 'settings', selected: 0, detail: 'Auto', music: 50, effects: 50 }, teamSetup: { screen: 'teams' } } as never)).toBe(true);
  expect(menuLayout.controls.map(c => c.kind)).toEqual(['stick', 'button', 'button', 'button', 'button']);
});

it('PP-005 / K-09 / PLAT-023 / CTRL-002 menu variants fit without scale-down at phone sizes', () => {
  const stickLayout = menuLayoutFor({ revision: 1, controls: [{ kind: 'stick', id: 'move' }] });
  for (const [width, height] of [[568, 320], [640, 360], [667, 375], [844, 390], [932, 430]] as const) {
    // Reserve a conservative 89 px for the menu heading, results stats and
    // wake status, including the 286 px small-phone area used by the route tests.
    const area = { width, height: height-89 }, viewport = { width, height };
    for (const layout of [menuLayout, stickLayout]) {
      const placed = placeController(layout, null, area, false, {}, viewport);
      expect(placed.fits, `${String(width)} × ${String(height)}, ${String(layout.controls.length)} controls`).toBe(true);
      expect(Math.min(1, area.width/placed.required.width, area.height/placed.required.height)).toBe(1);
      if (layout === menuLayout && height > width) {
        // The stacked plain menu is centred: equal space above the first part and below the last.
        const top = Math.min(...placed.parts.map(p => p.top)), bottom = Math.max(...placed.parts.map(p => p.top+p.height));
        expect(top).toBe(34);
        expect(bottom).toBeLessThanOrEqual(area.height - 13);
      }
      for (const p of placed.parts) {
        expect(p.left).toBeGreaterThanOrEqual(0);
        expect(p.top).toBeGreaterThanOrEqual(0);
        expect(p.left+p.width).toBeLessThanOrEqual(area.width);
        expect(p.top+p.height).toBeLessThanOrEqual(area.height);
        if (p.control.kind === 'button') {
          expect(p.width).toBeGreaterThanOrEqual(faceFloor(viewport));
          expect(p.height).toBeGreaterThanOrEqual(faceFloor(viewport));
        }
        if (p.control.kind === 'dpad') {
          expect((p.width-2*placed.gap)/3).toBeGreaterThanOrEqual(89);
          expect((p.height-2*placed.gap)/3).toBeGreaterThanOrEqual(68);
        }
      }
      for (const [i, a] of placed.parts.entries()) for (const b of placed.parts.slice(i+1)) {
        if (a.control.kind === 'button' && b.control.kind === 'button') {
          expect(Math.hypot(a.left-b.left, a.top-b.top)).toBeGreaterThanOrEqual((a.width+b.width)/2);
        } else expect(a.left < b.left+b.width && b.left < a.left+a.width && a.top < b.top+b.height && b.top < a.top+a.height).toBe(false);
      }
    }
  }
});

it('PLAT-006 / PLAT-020 leader screens refuse every non-leader key before dispatch', () => {
  for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape']) {
    const dispatch = vi.fn();
    expect(dispatchMenuKey(key, false, false, false, null, dispatch)).toBe(false);
    expect(dispatch).not.toHaveBeenCalled();
    expect(dispatchMenuKey(key, true, false, false, null, dispatch)).toBe(true);
    expect(dispatch).toHaveBeenCalledOnce();
  }
});
it('CTRL-001 the menu includes the game stick and maps its moves like the D-pad', () => {
  const layout = menuLayoutFor({ revision: 1, controls: [{ kind: 'stick', id: 'move' }] });
  expect(placeController(layout, null, { width: 667, height: 286 }, false, {}, { width: 667, height: 375 }).fits).toBe(true);
  expect(layout.controls[0]).toEqual({ kind: 'stick', id: 'console-menu-stick' });
  for (const [direction, x, y] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]] as const) {
    expect(menuKey({ ...output('console-menu-stick', { x, y }), phase: 'change' })).toBe(menuKey(output('console-menu-pad', direction)));
  }
});

it('CTRL-001 fresh stick directions require entry strength across axes and after release', () => {
  const move = (x: number, y: number, previous: string | null) => menuKey({ control: 'console-menu-stick', revision: 0, phase: 'change', value: { x, y } }, previous);
  expect(move(0.05, 0.42, 'ArrowRight')).toBeNull();
  expect(move(0.05, 0.51, 'ArrowRight')).toBe('ArrowDown');
  expect(move(0, 0.34, 'ArrowDown')).toBeNull();
  expect(move(0, 0.42, null)).toBeNull();
  expect(move(0, 0.5, null)).toBe('ArrowDown');
  expect(move(0.42, 0, 'ArrowRight')).toBe('ArrowRight');
});

it('PLAT-025 D-359 team remotes fit both phone orientations, including leader marker navigation', () => {
  for (const leader of [true, false]) for (const [width, height] of [[390,844],[844,390]] as const) {
    const view = { ...phoneView('lobby'), connected:true, seat:1, leader, teamSetup:{screen:'teams',players:[]} } as never;
    const layout = controllerLayout(view);
    expect(layout?.controls.some(c=>c.kind === 'stick')).toBe(true);
    expect(layout?.controls.some(c=>c.kind === 'dpad')).toBe(false);
    if (!layout) throw new Error('Missing team remote');
    expect(placeController(layout, null, {width,height:height-89}, leader, {}, {width,height}).fits).toBe(true);
  }
});

it('RZ-032 D-355 scoreboard leader receives a remote and other players receive no controls', () => {
  // The source layout declares both audiences; delivery filters before the phone sees it.
  const gameLayout = rabakzLayout({ round: 1, phase: 'scoreboard', players: [{info:{id:'p1'}}, {info:{id:'p2'}}] } as unknown as Parameters<typeof rabakzLayout>[0], 'p2');
  expect(gameLayout.controls).toEqual([{kind:'options',id:'continue',audience:'leader',options:[{id:'next',label:'Continue'}]}, {kind:'text',id:'header-heading',audience:'not-leader',text:'Watch the TV'}, ...[{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right','face-bottom','face-left','face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))]]);
  const base = {...phoneView('lobby'),connected:true,seat:1,phase:'playing' as const,gameLayout,picker:{v:1,t:'picker-state',revision:1,screen:'starting',game:{id:'rabakz',name:'Rabakz',blurb:'Trivia',min:2,max:8},leaderName:'Leader',reason:null,failed:false}} as Parameters<typeof controllerLayout>[0];
  expect(gameplayWatchHeading({...base,leader:false})).toBe('Watch the TV');
  expect(gameplayWatchHeading({...base,leader:true})).toBeUndefined();
  expect(menuScreen({...base,leader:true})).toBe(true);
  expect(menuScreen({...base,leader:false})).toBe(false);
  expect(controllerLayout({...base,leader:false})?.controls.map(c => c.id)).toEqual(['header-heading', ...[{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right','face-bottom','face-left','face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))].map(c=>c.id)]);
  expect(controllerLayout({...base,leader:true})?.controls).toEqual(menuLayout.controls);
  expect(menuScreen({...base,leader:true,picker:{v:1,t:'picker-state',revision:1,screen:'starting',game:{id:'peek-poker',name:'Ali Bomb',blurb:'Cards',min:2,max:8},leaderName:'Leader',reason:null,failed:false}})).toBe(false);
});

it('PLAT-022 CTRL-005 Results non-leaders have nothing to choose; game audiences filter before placement', () => {
  const base = {...phoneView('lobby'), connected:true, seat:2, leader:false};
  expect(controllerLayout({...base, phase:'results'})?.controls).toEqual([{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right','face-bottom','face-left','face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))]);
  expect(controllerLayout({...base, leader:true, phase:'results'})?.controls).toEqual(menuLayout.controls);
  const gameLayout = {revision:4, controls:[
    {kind:'button' as const,id:'leader',label:'Choose',button:'face-right' as const,audience:'leader' as const},
    {kind:'button' as const,id:'all',label:'Back',button:'face-bottom' as const},
  ]};
  expect(controllerLayout({...base, phase:'playing',gameLayout})?.controls.map(c=>c.id)).toEqual(['all', 'unused-stick', 'unused-face-right', 'unused-face-left', 'unused-face-top']);
  expect(controllerLayout({...base, leader:true, phase:'playing',gameLayout})?.controls.map(c=>c.id)).toEqual(['leader','all','unused-stick','unused-face-left','unused-face-top']);
  expect(gameplayWatchHeading({...base, phase:'playing',gameLayout:{revision:4,controls:gameLayout.controls.filter(c=>c.id === 'leader')}})).toBeUndefined();
  expect(controllerLayout({...base, phase:'playing',gameLayout:{revision:4,controls:gameLayout.controls.filter(c=>c.id === 'leader')}})?.controls).toEqual([{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right','face-bottom','face-left','face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))]);
});

it.each([false, true])('PLAT-022 RZ-032 scoreboard headings survive delivery filtering (teams=%s)', teams => {
  const state = {round:1,phase:'scoreboard',teams,players:[{info:{id:'p1',...(teams ? {team:0} : {})}},{info:{id:'p2',...(teams ? {team:1} : {})}}]} as unknown as Parameters<typeof rabakzLayout>[0];
  for (const leader of [true, false]) {
    const id = leader ? 'p1' : 'p2';
    const gameLayout = layoutFor(rabakzLayout(state, id), leader);
    const view = {...phoneView('lobby'),connected:true,seat:leader ? 1 : 2,leader,phase:'playing' as const,gameLayout,
      picker:{v:1,t:'picker-state',revision:1,screen:'starting',game:{id:'rabakz',name:'Rabakz',blurb:'Trivia',min:2,max:8},leaderName:'Leader',reason:null,failed:false}} as Parameters<typeof controllerLayout>[0];
    expect(gameplayWatchHeading(view)).toBe(leader ? undefined : 'Watch the TV');
    expect(menuScreen(view)).toBe(leader);
    expect(controllerLayout(view)?.controls).toEqual(leader ? menuLayout.controls : gameLayout.controls);
    expect(gameLayout.controls.map(c => c.id)).toEqual([...(leader ? ['continue'] : ['header-heading']), ...[{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right','face-bottom','face-left','face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))].map(c=>c.id)]);
    expect(gameplayWatchHeading({...view,phase:'results'})).toBeUndefined();
  }
});

it('CTRL-001 CTRL-002 lobby and follower team screens dim every unused face', () => {
  const base = {...phoneView('lobby'),connected:true,seat:1,leader:true};
  const home = controllerLayout({...base,picker:{screen:'lobby'}} as never);
  expect(home?.controls.map(c => c.kind)).toEqual(['button','stick','button','button','button']);
  expect(home?.controls.flatMap(c => c.kind === 'button' && !c.disabled ? [c.button] : [])).toEqual(['face-right']);
  expect(home?.controls.find(c => c.kind === 'stick')?.id).toBe('unused-stick');
  const team = controllerLayout({...base,leader:false,teamSetup:{screen:'teams',players:[]}} as never);
  expect(team?.controls.map(c => c.kind)).toEqual(['stick','button','button','button','button']);
  expect(team?.controls.find(c => c.kind === 'stick')?.id).toBe('console-menu-stick');
  expect(team?.controls.filter(c => c.kind === 'button').every(c => c.disabled)).toBe(true);
});

it('PLAT-009 seated lobby notices retain their title and detail', () => {
  const view = { ...phoneView('name-replaced', { seat: 1 }), picker: { screen: 'lobby' } } as Parameters<typeof selectionStatus>[0];
  expect(selectionStatus(view)).toContain(view.title);
  expect(selectionStatus(view)).toContain(view.detail);
});


it('CTRL-001 D-465 keeps the starting instruction on the visible standard heading', () => {
  const view = { ...phoneView('lobby'), phase:'lobby', picker:{screen:'starting',game:{name:'Wok the Fudge'}} } as Parameters<typeof selectionStatus>[0];
  expect(selectionStatus(view)).toBe('Starting Wok the Fudge');
});
