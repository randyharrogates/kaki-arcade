import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { GameController } from './phone-route';
import { PhoneMenuHeading, PhoneMenuPanel, PhoneMenuStats } from './phone-menu-panel';
import { phoneView } from './phone';
import { controllerLayout, menuKey, selectionStatus } from './menu-controller';
import { ControllerShell } from '@kaki/controller-kit';
vi.mock('preact/hooks', () => ({
  useRef: () => ({ current: null }),
  useState: (initial: unknown) => [typeof initial === 'function' ? (initial as () => unknown)() : initial, vi.fn()],
  useEffect: vi.fn(), useLayoutEffect: vi.fn(), useMemo: (factory: () => unknown) => factory(),
}));
function nodes(value: unknown): VNode<Record<string, unknown>>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (!value || typeof value !== 'object' || !('props' in value)) return [];
  const node = value as VNode<Record<string, unknown>>;
  return [node, ...nodes(node.props.children)];
}
it('PLAT-006 / D-210 renders a one-line status and personal Place and Score separately', () => {
  const view = { ...phoneView('lobby', { seat: 1, phase: 'results' }), roomLeaderName: 'Randy', resultStats: [{ label: 'Place', value: '=2' }, { label: 'Score', value: '1,234' }] };
  const tree = nodes(GameController({ view, controller: { seat: 1, name: 'Fern', link: 'connected', theme: 'console' }, send: vi.fn() }));
  const heading = tree.find(node => (node.type as unknown) === ControllerShell)?.props.heading as VNode<Parameters<typeof PhoneMenuHeading>[0]>;
  expect(heading.type).toBe(PhoneMenuHeading);
  const rendered = nodes(PhoneMenuHeading(heading.props));
  expect(rendered.find(node => node.props.class === 'phone-menu-status')?.props.children).toBe('Randy chooses');
  expect(heading.props.stats).toEqual([]);
  const stats = tree.find(node => (node.type as unknown) === PhoneMenuStats) as VNode<Parameters<typeof PhoneMenuStats>[0]>;
  const renderedStats = PhoneMenuStats(stats.props);
  const text = (value: unknown): string => Array.isArray(value) ? value.map(text).join('') : value && typeof value === 'object' && 'props' in value ? text((value as VNode<{children: unknown}>).props.children) : typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  expect(text(renderedStats)).toBe('Place =2 · Score 1,234');
  expect(nodes(renderedStats).filter(node => node.props.children === 'Place')).toHaveLength(1);
  expect(nodes(renderedStats).filter(node => node.props.children === 'Score')).toHaveLength(1);
});

it('PLAT-023 an unavailable menu panel draws nothing on its first frame, even with a wait message', () => {
  expect(PhoneMenuPanel({ label: 'Players', available: false, initialOpen: true, children: 'x' })).toBeNull();
  expect(PhoneMenuPanel({ label: 'Players', available: true, initialOpen: true, children: 'x' })).not.toBeNull();
});

it('CTRL-001 CTRL-002 keeps the landscape status in the Board 4 bar with its full accessible name', () => {
  const status = 'Questions: 10 · ← → change';
  const heading = nodes(PhoneMenuHeading({ status, stats: [] })).find(node => node.props.class === 'phone-menu-status');
  expect(heading?.props).toMatchObject({ 'aria-label': status, title: status, children: status });
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  const landscape = css.slice(css.indexOf('/* C-51 / Board 4:'));
  expect(landscape).toContain('@media (orientation: landscape)');
  expect(landscape).toContain('height: calc(var(--ka-space-34) + var(--ka-space-8) + var(--ka-space-8))');
  expect(landscape).toContain('grid-column: 2; grid-row: 1; min-width: 0;');
  expect(landscape).toContain('overflow: hidden; text-overflow: ellipsis; white-space: nowrap;');
  expect(landscape).toContain('.phone-menu-actions { grid-column: 4; grid-row: 1; height: var(--ka-space-34); min-width: max-content; align-items: start; top: calc(-1 * var(--ka-space-5)); }');
  expect(css).toContain('min-height: var(--ka-space-55);');
  const layoutCSS = readFileSync(new URL('../../../packages/controller-kit/src/layout.css', import.meta.url), 'utf8');
  expect(layoutCSS).not.toMatch(/transition: (?:left|top|width|height)/);
});

it('CTRL-001 PLAT-034 PLAT-008 rejoin wait blocks the controller and leaves labelled waiting actions live', () => {
  const send = vi.fn();
  const resume = vi.fn();
  const leave = vi.fn();
  const remove = vi.fn();
  const view = { ...phoneView('lobby', { seat: 1, phase: 'paused' }), connected: true, leader: true,
    waiting: { message: 'Waiting for Randy to rejoin', countdown: null } };
  const tree = nodes(GameController({ view, controller: { seat: 1, name: 'Mei', link: 'connected', theme: 'console' }, send, sessionCommand: resume, leave, removePlayer: remove }));
  const controls = tree.find(node => node.props.class === 'phone-game-controls');
  expect(controls?.props).toMatchObject({ inert: true, 'aria-hidden': true });
  const panel = tree;
  expect(panel.find(node => node.props.role === 'region')?.props).toMatchObject({ 'aria-labelledby': 'phone-waiting-heading' });
  expect(panel.find(node => node.type === 'h2')?.props).toMatchObject({ id: 'phone-waiting-heading', children: 'Waiting for Randy to rejoin' });
  const carry = panel.find(node => node.type === 'button' && node.props.children === 'Carry on without them');
  expect(carry?.props.disabled).toBe(false);
  (carry?.props.onClick as () => void)();
  expect(resume).toHaveBeenCalledOnce();
  const leaveButton = panel.find(node => node.type === 'button' && node.props.children === 'Leave');
  (leaveButton?.props.onClick as () => void)();
  expect(leave).toHaveBeenCalledOnce();
  expect(panel.find(node => node.type === 'button' && node.props.children === 'Players')?.props.inert).toBeUndefined();
  expect(panel.find(node => node.props.waiting === true)?.props.remove).toBe(remove);
  expect(send).not.toHaveBeenCalled();
});

it.each([true, false])('PLAT-035 PLAT-023 PLAT-008 CTRL-001 rejoin wait → countdown → playing (leader=%s)', leader => {
  const resume = vi.fn();
  const base = { ...phoneView('lobby', { seat: 1, phase: 'paused' }), connected: true, leader };
  const render = (waiting: typeof base.waiting, phase: typeof base.phase = 'paused') => nodes(GameController({
    view: { ...base, phase, waiting }, controller: { seat: 1, name: 'Mei', link: 'connected', theme: 'console' },
    send: vi.fn(), sessionCommand: resume,
  }));
  const button = (tree: ReturnType<typeof nodes>, label: string) => tree.filter(node => node.type === 'button' && node.props.children === label);
  const away = render({ message: 'Waiting for Randy to rejoin', countdown: null });
  expect(away.find(node => node.type === 'h2')?.props.children).toBe('Waiting for Randy to rejoin');
  expect(button(away, 'Carry on without them')).toHaveLength(1);
  expect(button(away, 'Carry on without them')[0]?.props.disabled).toBe(!leader);
  expect(button(away, 'Resume')).toHaveLength(0);
  expect(button(away, 'Players')).toHaveLength(1);
  expect(button(away, 'Leave')).toHaveLength(1);
  expect(away.find(node => node.props.identity === 'waiting')?.props).toMatchObject({ fade: true, tempo: 'base' });
  for (const countdown of [3, 2, 1]) {
    const tree = render({ message: 'Waiting for Randy to rejoin', countdown });
    expect(tree.find(node => node.type === 'h2')?.props.children).toBe(`Back in ${String(countdown)}`);
    expect(button(tree, 'Carry on without them')).toHaveLength(0);
    expect(button(tree, 'Resume')).toHaveLength(leader ? 1 : 0);
    expect(button(tree, 'Quit to picker')).toHaveLength(0);
    expect(tree.some(node => node.props.children === 'Only the leader can quit.')).toBe(false);
    expect(tree.find(node => node.props.class === 'phone-game-controls')?.props.inert).toBe(true);
    expect(tree.find(node => node.props.identity === 'countdown')?.props).toMatchObject({ fade: true, tempo: 'base' });
    if (leader) (button(tree, 'Resume')[0]?.props.onClick as () => void)();
  }
  expect(resume).toHaveBeenCalledTimes(leader ? 3 : 0);
  if (leader) expect(resume).toHaveBeenLastCalledWith();
  const playing = render(undefined, 'playing');
  expect(playing.some(node => node.props.class === 'phone-game-veil phone-waiting-veil')).toBe(false);
  expect(button(playing, 'Resume')).toHaveLength(0);
  expect(button(playing, 'Carry on without them')).toHaveLength(0);
  expect(playing.find(node => node.props.class === 'phone-game-controls')?.props.inert).toBe(false);
});


it('PLAT-022 bounds the status text box inside its header before ellipsising in either orientation', () => {
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  const rule = '.phone-game-page .ka-controller-heading:has(.phone-menu-status) { display: grid; grid-template-columns: minmax(0, 1fr); }';
  expect(css).toContain(rule);
  // This rule follows the landscape block, outside any orientation query.
  expect(css.indexOf(rule)).toBeGreaterThan(css.indexOf('/* C-68 / D-312:'));
  expect(css.slice(css.indexOf('/* C-68 / D-312:'), css.indexOf(rule))).not.toContain('@media');
  expect(css).toContain('.phone-game-page .ka-controller-heading .phone-menu-status { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }');
  for (const status of ['Questions: 10', 'Watch the TV', 'The leader chooses']) {
    const heading = nodes(PhoneMenuHeading({ status, stats: [] })).find(node => node.props.class === 'phone-menu-status');
    expect(heading?.props).toMatchObject({ children: status, title: status, 'aria-label': status });
  }
});

it('RZ-012 PLAT-022 CTRL-001 final Results ignores retained setup focus and preserves other statuses', () => {
  const base = { ...phoneView('lobby'), connected: true, seat: 1, roomLeaderName: 'Randy',
    teamSetup: { kind: 'team-setup', revision: 1, error: null, teamsReason: null, screen: 'choice', enabled: false, teamsOffered: true, players: [], focus: { row: 0, option: null },
      settings: { loading: false, problem: null, fields: [{ kind: 'number', id: 'length', label: 'Questions', help: null, value: 10, min: 10, max: 50, step: 10 }] } } } as Parameters<typeof GameController>[0]['view'];
  const status = (view: typeof base) => {
    const tree = nodes(GameController({ view, controller: { seat: 1, name: 'Fern', link: 'connected', theme: 'console' }, send: vi.fn() }));
    return (tree.find(node => (node.type as unknown) === ControllerShell)?.props.heading as VNode<Parameters<typeof PhoneMenuHeading>[0]>).props.status;
  };
  for (const screen of ['choice', 'teams'] as const) {
    const setupView = { ...base, teamSetup: { ...base.teamSetup, screen } } as typeof base;
    expect(selectionStatus(setupView)).not.toBeNull();
    for (const phase of ['playing', 'paused', 'results'] as const) expect(selectionStatus({ ...setupView, phase })).toBeNull();
  }
  for (const leader of [true, false]) for (const screen of ['starting', 'start'] as const) {
    const view = { ...base, phase: 'results' as const, leader, picker: { screen, leaderName: 'Randy' } } as typeof base;
    expect(status(view)).toBe(leader ? screen === 'starting' ? '○ Continue' : '○ Play again · ✕ Game picker' : 'Randy chooses');
  }
  expect(status({ ...base, phase: 'paused', leader: true })).toBe('Paused');
  expect(status({ ...base, phase: 'results', leader: true, picker: { screen: 'starting' }, waiting: { message: 'Waiting for Randy', countdown: 3 } } as typeof base)).toBe('Back in 3');
});

it.each([false, true])('PLAT-022 CTRL-001 D-348 platform Results retains console remote (stick=%s)', stick => {
  const view = { ...phoneView('lobby'), connected: true, seat: 1, phase: 'results', leader: true,
    picker: { v: 1, t: 'picker-state', revision: 0, screen: 'start', game: null, leaderName: 'Randy', reason: null, failed: false },
    teamSetup: { kind: 'team-setup', revision: 1, players: [], error: null, screen: 'choice', enabled: false, teamsOffered: true, teamsReason: null, settings: null },
    gameLayout: { revision: 7, controls: stick ? [{ kind: 'stick', id: 'move' }] : [] },
  } as Parameters<typeof GameController>[0]['view'];
  const layout = controllerLayout(view);
  expect(layout?.controls).toEqual([
    { kind: 'stick', id: 'console-menu-stick' },
    { kind: 'button', id: 'console-menu-choose', button: 'face-right', label: 'Choose' },
    { kind: 'button', id: 'console-menu-back', button: 'face-bottom', label: 'Back' },
    { kind: 'button', id: 'unused-face-left', button: 'face-left', label: 'Square', disabled: true },
    { kind: 'button', id: 'unused-face-top', button: 'face-top', label: 'Triangle', disabled: true },
  ]);
  for (const [control, value, key] of [
    ['console-menu-pad', 'up', 'ArrowUp'], ['console-menu-pad', 'down', 'ArrowDown'],
    ['console-menu-pad', 'left', 'ArrowLeft'], ['console-menu-pad', 'right', 'ArrowRight'],
    ['console-menu-choose', true, 'Enter'], ['console-menu-back', true, 'Escape'],
  ] as const) expect(menuKey({ control, value, phase: 'press', revision: 0 })).toBe(key);
  if (stick) expect(menuKey({ control: 'console-menu-stick', value: { x: 1, y: 0 }, phase: 'change', revision: 0 })).toBe('ArrowRight');
});

it.each([false, true])('PLAT-022 RZ-032 scoreboard route preserves both audience headings (teams=%s)', teams => {
  for (const leader of [true, false]) {
    const view = {...phoneView('lobby'),connected:true,seat:leader ? 1 : 2,leader,phase:'playing',
      picker:{v:1,t:'picker-state',revision:1,screen:'starting',game:{id:'rabakz',name:'Rabakz',blurb:'Trivia',min:2,max:8},leaderName:'Leader',reason:null,failed:false},
      gamePrivateView:{revision:1,blocks:[],...(teams ? {headerBadge:{text:'Red team',colour:'seat-1'}} : {})},
      gameLayout:{revision:1,controls:leader ? [{kind:'options',id:'continue',audience:'leader',options:[{id:'next',label:'Continue'}]}] : [{kind:'text',id:'header-heading',audience:'not-leader',text:'Watch the TV'}]},
    } as Parameters<typeof GameController>[0]['view'];
    const tree = nodes(GameController({view,controller:{seat:leader ? 1 : 2,name:'Fern',link:'connected',theme:'rabakz'},send:vi.fn()}));
    const shell = tree.find(node => (node.type as unknown) === ControllerShell);
    expect(leader ? (shell?.props.heading as VNode<Parameters<typeof PhoneMenuHeading>[0]>).props.status : shell?.props.heading).toBe('Watch the TV');
    expect(shell?.props.badge).toEqual(teams ? {text:'Red team',colour:'seat-1'} : undefined);
  }
});

it.each(['lobby', 'paused', 'playing', 'results'] as const)('CTRL-004 D-454 only public menu remotes opt into portrait (%s)', phase => {
  const view = { ...phoneView('lobby', { seat: 1, leader: true, phase }) };
  const tree = nodes(GameController({ view, controller: { seat: 1, name: 'Fern', link: 'connected', theme: 'console' }, send: vi.fn() }));
  expect(tree.find(node => (node.type as unknown) === ControllerShell)?.props.selectionRemote).toBe(phase === 'lobby' || phase === 'paused');
});

it('PLAT-006 keeps lobby title and detail individually addressable after reload', () => {
  const view = { ...phoneView('lobby', { seat: 1, leader: true, phase: 'lobby' }), picker: { screen: 'lobby' as const } };
  const tree = nodes(GameController({ view: view as Parameters<typeof GameController>[0]['view'], controller: { seat: 1, name: 'Fern', link: 'connected', theme: 'console' }, send: vi.fn() }));
  const sentences = tree.filter(node => node.type === 'span').map(node => node.props.children);
  expect(sentences).toContain(view.title);
  expect(sentences).toContain('Pick a game when everyone’s in.');
});
