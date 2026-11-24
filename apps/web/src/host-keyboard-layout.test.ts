import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = ['./style.css', './remove-player.css'].map(path => readFileSync(new URL(path, import.meta.url), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = readFileSync(new URL('../../../packages/ui/tokens.css', import.meta.url), 'utf8');
const token = (name: string) => Number(new RegExp(`${name}:\\s*([\\d.]+)`).exec(tokens)?.[1]);
// Read the production declarations, including later overrides, rather than copying the gaps.
function rule(selector: string) {
  const values: Record<string, string> = {};
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors?.split(',').some(item => item.trim() === selector)) continue;
    for (const declaration of body?.split(';') ?? []) {
      const [name, value] = declaration.split(':');
      if (name && value) values[name.trim()] = value.trim();
    }
  }
  return values;
}

it('PLAT-024 keeps the main copy band and heading beside the count and hints', () => {
  expect(rule('.picker-screen > header')['min-height']).toBe('var(--picker-copy-band)');
  expect(rule('.picker-screen > header > .overlap')).toMatchObject({ 'grid-column': '1', 'grid-row': '1', height: 'var(--picker-copy-band)' });
  expect(rule('.picker-screen > header .incoming')['padding-top']).toBe('var(--ka-space-21)');
  expect(rule('.picker-screen > header > .overlap').top).toBeUndefined();
  expect(rule('.picker-screen > header h1')['white-space']).toBe('nowrap');
  expect(rule('.picker-header-side')).toMatchObject({ 'grid-column': '2', 'grid-row': '1', 'justify-items': 'end' });
  expect(rule('.picker-screen .host-hints')['line-height']).toBe('var(--ka-line-body)');
  expect(rule('.lobby header')['flex-wrap']).toBe('nowrap');
  expect(rule('.team-screen footer')['align-items']).toBe('baseline');
  // Round 11 reserves another 21 px for the heading inset. D-165 addendum: 21 px between heading and subtitle so the 89 px face's descent never meets the subtitle; the stage sits 34 px lower than main.
  const band = token('--ka-type-89') * token('--ka-line-display') + token('--ka-type-34') * token('--ka-line-body') + token('--ka-space-21') * 2;
  expect(55 + band + token('--ka-space-34')).toBeCloseTo(264.2, 1);
});

it('PLAT-004 reserves at least 13 screen pixels between lobby hints and the count', () => {
  expect(rule('.lobby header').height).toBe('var(--ka-space-89)');
  expect(rule('.lobby header')['min-height']).toBeUndefined();
  expect(2 * token('--ka-type-34') * token('--ka-line-body')).toBeLessThanOrEqual(token('--ka-space-89'));
  expect(rule('.lobby-hints')).toMatchObject({ 'min-width': '0', flex: '1' });
  expect(rule('.lobby .host-hints')['flex-wrap']).toBe('wrap');
  expect(rule('.lobby header .player-count').flex).toBe('none');
  const gapToken = /^var\((--ka-space-\d+)\)$/.exec(rule('.lobby header').gap ?? '')?.[1];
  expect(gapToken).toBeDefined();
  for (const [width, height] of [[1280, 720], [1920, 1080]]) {
    const scale = Math.min((width ?? 0) / token('--ka-tv-width'), (height ?? 0) / token('--ka-tv-height'));
    expect(token(gapToken ?? '') * scale).toBeGreaterThanOrEqual(13);
  }
});

it('PLAT-004, PLAT-011 pins D-380 status tops and empty-seat space', () => {
  expect(rule('.lobby .seat-content .connection')['align-self']).toBe('start');
  expect(rule('.lobby .seat-content[data-empty="true"] .connection')['grid-row']).toBe('3 / 5');
  expect(rule('.lobby .seat-content[data-empty="true"] .leader').display).toBe('none');
  expect(rule('.lobby .seat-content:has(.remove-player) .connection')).toMatchObject({
    'min-height': 'var(--ka-space-55)', 'align-items': 'center', 'max-width': '100%', 'min-width': '0',
  });
  expect(rule('.lobby .seat-content')['grid-template-columns']).toBe('var(--ka-space-55) minmax(0,1fr)');
  expect(rule('.lobby .remove-player')['grid-area']).toBe('1 / 2');
  expect(rule('.lobby .nickname')['grid-area']).toBe('2 / 1 / 3 / -1');
  expect(rule('.lobby .seat-content:has(.remove-player) .connection > span')['overflow-wrap']).toBeUndefined();
  expect(rule('.console-menu-focus[data-inset]')['outline-offset']).toBe('calc(-1 * var(--ka-space-5))');
  expect(css).not.toContain('body:has(.lobby .remove-player > button:focus-visible)');
  expect(rule('.lobby .host-hints')).toMatchObject({ 'justify-content': 'flex-end', 'text-align': 'end' });
  expect(rule('.lobby-hints')['margin-left']).toBeUndefined();
  expect(rule('.lobby .seat-content[data-held="true"]:not(:has(.remove-player))')['padding-inline']).toBe('var(--ka-space-5)');
  expect(rule('.lobby .seat-content[data-held="true"]:not(:has(.remove-player)) .connection')['white-space']).toBe('nowrap');
});
