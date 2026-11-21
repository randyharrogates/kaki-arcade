import type { VNode } from 'preact';
import type { Sound } from '@kaki/platform';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SettingsScreen } from './settings-screen';
import { hostSettings, settingsRemote } from './host-settings';
import { MemoryStorage } from './testing.fixture';

// Render the component's VNodes with persistent hook slots, controlling the
// post-paint boundary explicitly: commands run before pending passive effects.
interface EffectSlot { deps: unknown[]; cleanup?: undefined | (() => void) }
const hooks = vi.hoisted(() => ({ slots: [] as unknown[], cursor: 0, pending: [] as (() => void)[] }));
vi.mock('preact/hooks', () => {
  const effect = (callback: () => undefined | (() => void), deps: unknown[], layout = false) => {
    const index = hooks.cursor++;
    const previous = hooks.slots[index] as EffectSlot | undefined;
    if (deps.length === previous?.deps.length && deps.every((dep, i) => Object.is(dep, previous.deps[i]))) return;
    const slot: EffectSlot = { deps };
    hooks.slots[index] = slot;
    const run = () => { previous?.cleanup?.(); slot.cleanup = callback(); };
    if (layout) run(); else hooks.pending.push(run);
  };
  return {
    useState(initial: unknown) {
      const index = hooks.cursor++;
      if (!(index in hooks.slots)) hooks.slots[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
      return [hooks.slots[index], (value: unknown) => { hooks.slots[index] = typeof value === 'function' ? (value as (old: unknown) => unknown)(hooks.slots[index]) : value; }];
    },
    useRef(initial: unknown) {
      const index = hooks.cursor++;
      hooks.slots[index] ??= { current: initial };
      return hooks.slots[index];
    },
    useEffect: effect,
    useLayoutEffect: (callback: () => undefined | (() => void), deps: unknown[]) => { effect(callback, deps, true); },
  };
});
let storage: MemoryStorage;
let remote: ReturnType<typeof settingsRemote>;
let sound: Sound;
function render(authorised: boolean, triggerVisible = true): VNode {
  hooks.cursor = 0;
  SettingsScreen({ sound, remote, authorised, triggerVisible });
  hooks.cursor = 0;
  const node = SettingsScreen({ sound, remote, authorised, triggerVisible });
  return (node ?? { props: { disabled: !authorised } }) as VNode;
}
function paint(): void { hooks.pending.splice(0).forEach(effect => { effect(); }); }
function selected(node: VNode): number {
  const rows: VNode[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === 'object' && 'props' in value) {
      const props = (value as VNode<Record<string, unknown>>).props;
      if (props['data-selected'] === true) rows.push(value as VNode);
      visit(props.children);
    }
  };
  visit(node);
  return Number(rows[0]?.key);
}
beforeEach(() => {
  hooks.slots = []; hooks.cursor = 0; hooks.pending = [];
  storage = new MemoryStorage();
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('document', { querySelector: () => null });
  vi.stubGlobal('requestAnimationFrame', () => 0);
  remote = settingsRemote();
  const levels = { music: 55, effects: 70 };
  sound = { play() { /* Silent fixture. */ }, getLevel: channel => levels[channel], setLevel: (channel, value) => { levels[channel] = value; } };
});
afterEach(() => {
  for (const slot of hooks.slots) if (slot && typeof slot === 'object' && 'cleanup' in slot) (slot as EffectSlot).cleanup?.();
  vi.unstubAllGlobals();
});
it('DATA-002/PLAT-006 opens in the same tick that the leader becomes authorised, before passive effects', () => {
  render(false); paint();
  render(true);
  remote.command('open');
  render(true); expect(remote.isOpen()).toBe(true);
});
it('DATA-002/PLAT-006 keeps one subscription and uses current open, selection and authorisation for phone commands', () => {
  const subscribe = vi.spyOn(remote, 'subscribe');
  render(true); paint();
  remote.command('open');
  render(true); expect(remote.isOpen()).toBe(true);
  remote.command('next');
  expect(selected(render(true))).toBe(1);
  remote.command('raise');
  expect(sound.getLevel('music')).toBe(60);
  remote.command('next'); remote.command('lower');
  expect(sound.getLevel('effects')).toBe(65);
  remote.command('previous'); remote.command('lower');
  expect(sound.getLevel('music')).toBe(55);
  remote.command('previous'); remote.command('raise');
  expect(hostSettings(storage).read().detailMode).toBe('full');
  remote.command('close'); remote.command('raise');
  render(true); expect(remote.isOpen()).toBe(false);
  expect(hostSettings(storage).read().detailMode).toBe('full');
  remote.command('open'); render(false);
  for (const action of ['open', 'close', 'next', 'previous', 'raise', 'lower'] as const) remote.command(action);
  expect(hostSettings(storage).read().detailMode).toBe('full');
  paint();
  render(false); expect(remote.isOpen()).toBe(false);
  expect(subscribe).toHaveBeenCalledTimes(1);
});

it('PLAT-006 resets remote on picker departure, leader loss and unmount', () => {
  render(true); remote.command('open'); render(true);
  expect(remote.isOpen()).toBe(true);
  render(true, false);
  expect(remote.isOpen()).toBe(false);
  render(true, false);
  render(true); remote.command('open'); render(true);
  render(false); expect(remote.isOpen()).toBe(false);
  render(true); remote.command('open'); render(true);
  for (const slot of hooks.slots) if (slot && typeof slot === 'object' && 'cleanup' in slot) (slot as EffectSlot).cleanup?.();
  expect(remote.isOpen()).toBe(false);
});

it('PLAT-030 forwards menu arrows through the same Settings keyboard handler', () => {
  render(true); remote.command('open');
  const find = (value: unknown): VNode<Record<string, unknown>> | undefined => {
    if (Array.isArray(value)) return value.map(find).find(Boolean);
    if (!value || typeof value !== 'object' || !('props' in value)) return;
    const node = value as VNode<Record<string, unknown>>;
    return node.type === 'main' ? node : find(node.props.children);
  };
  const key = (key: string) => {
    const main = find(render(true));
    const handler = main?.props.onKeyDown as (event: unknown) => void;
    handler({ key, repeat: false, preventDefault() { /* Fixture. */ }, stopPropagation() { /* Fixture. */ } });
  };
  key('ArrowDown'); expect(selected(render(true))).toBe(1);
  key('ArrowRight'); expect(sound.getLevel('music')).toBe(60);
  key('ArrowDown'); key('ArrowLeft'); expect(sound.getLevel('effects')).toBe(65);
  key('Escape'); render(true); expect(remote.isOpen()).toBe(false);
});
