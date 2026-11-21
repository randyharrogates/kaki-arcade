import { expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import type { Sound } from '@kaki/platform';
import { PausePanel } from './pause-panel';
import { dispatchMenuKey } from './menu-controller';
import { hostKeyboard } from './host-keyboard';

vi.mock('preact/hooks', () => ({
  useRef: () => ({ current: null }),
  useState: (initial: unknown) => [typeof initial === 'function' ? (initial as () => unknown)() : initial, vi.fn()],
  useEffect: vi.fn(), useLayoutEffect: vi.fn(),
}));
type Props = Record<string, unknown> & { children?: unknown; onClick?: () => void; onKeyDown?: (event: KeyboardEvent) => void };
function nodes(value: unknown): VNode<Props>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (!value || typeof value !== 'object' || !('props' in value)) return [];
  const node = value as VNode<Props>;
  return [node, ...nodes(node.props.children)];
}
it('PLAT-023 real PausePanel attributes protect Quit and permit non-leader volume, focus and Resume through route dispatch', () => {
  const levels = { effects: 75, music: 50 };
  const resume = vi.fn(); const quit = vi.fn();
  const sound = { getLevel: (channel: keyof typeof levels) => levels[channel], setLevel: (channel: keyof typeof levels, level: number) => { levels[channel] = level; }, play: vi.fn() } as unknown as Sound;
  const tree = nodes(PausePanel({ paused: true, resume, quit, sound }));
  const controls = tree.filter(node => Boolean(node.props['data-resume']) || node.props.role === 'slider' || Boolean(node.props['data-leader-only']));
  let active = 0;
  const elements = controls.map((node, index) => ({
    textContent: String(index), focus: () => { active = index; },
    click: () => { node.props.onClick?.(); },
    getAttribute: (name: string) => typeof node.props[name] === 'string' ? node.props[name] : null,
  }));
  const keyboard = hostKeyboard({ state: () => ({ phase: 'paused', teams: false }), controls: () => elements as unknown as HTMLElement[], active: () => elements[active] as unknown as Element, join: vi.fn(), leave: vi.fn(), command: resume });
  const press = (key: string, leader = false, waiting = false) => dispatchMenuKey(key, leader, true, waiting, elements[active] ?? null, () => {
    let prevented = false;
    const event = { key, code: key, repeat: false, get defaultPrevented() { return prevented; }, preventDefault() { prevented = true; }, stopPropagation: vi.fn() } as unknown as KeyboardEvent;
    controls[active]?.props.onKeyDown?.(event);
    keyboard.key(event);
  });
  press('ArrowDown'); expect(active).toBe(1);
  press('ArrowRight'); expect(levels.effects).toBe(85);
  press('ArrowDown'); press('ArrowLeft'); expect(levels.music).toBe(40);
  press('ArrowDown'); expect(active).toBe(3);
  expect(press('Enter')).toBe(false); expect(quit).not.toHaveBeenCalled();
  press('Enter', true); expect(quit).toHaveBeenCalledOnce();
  elements[0]?.focus(); press('Enter'); expect(resume).toHaveBeenCalledOnce();
  expect(press('Enter', false, true)).toBe(false);
  expect(press('Escape', false, true)).toBe(false);
});
