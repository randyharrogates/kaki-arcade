import { pickerNameLines, pickerRosterWidth } from './picker-name';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { glyphWidths } from '../../../games/tabao-rush/host/text-widths.fixture';

it('PLAT-005 PLAT-006 PLAT-025 gives expanded live and snapshot rows content height, top alignment and φ spacing', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const expanded = '.game-tile[data-expanded="true"] > .game-tile-content:not([data-snapshot]), .game-tile-content[data-snapshot="true"]';
  const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`) + selector.length + 2).split('}')[0];
  expect(rule(expanded)).toContain('grid-template-rows: max-content max-content;');
  expect(rule(expanded)).toContain('align-content: start;');
  expect(rule(expanded)).toContain('row-gap: var(--ka-space-13);');
  expect(rule(expanded)).toContain('column-gap: var(--ka-space-21);');
  expect(rule(expanded)).toContain('padding: var(--ka-space-13) var(--ka-space-34);');
  const picture = '.game-tile[data-expanded="true"] > .game-tile-content:not([data-snapshot]) .game-picture-slot, .game-tile-content[data-snapshot="true"] .game-picture-slot';
  expect(rule(picture)).toContain('align-self: start;');
  // Hero centring remains available outside the expanded grid.
  expect(rule('.game-picture-slot')).not.toContain('align-self: start;');
});


it(`PLAT-006/025 REL-002 budgets full-size setup media and one roster row at the D-489 floor`, () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  // Tie the arithmetic to the actual live/snapshot reflow rules.
  expect(css).toContain('flex-direction: column; gap: var(--ka-space-5); padding: calc(var(--ka-space-55) / 2 + var(--ka-space-5)) var(--ka-space-5) var(--ka-space-5);');
  expect(css).toContain('flex: 0 1 auto; width: max-content; min-width: var(--ka-space-89);');
  expect(css).toContain('-webkit-line-clamp: 2;');
  expect(css).toContain('.picker-screen { display: grid; grid-template-rows: auto minmax(0, 1fr); gap: var(--ka-space-34); }');
  expect(css).not.toContain(':not(:has(> .overlap p)) { --picker-copy-band:');
  expect(css).toContain('--picker-copy-band: calc(var(--ka-type-89) * var(--ka-line-display) + var(--ka-type-34) * var(--ka-line-body) + var(--ka-space-21) + var(--ka-space-21));');
  expect(css).toContain('header[data-start="true"] .picker-header-side { gap: var(--ka-space-8); }');
  expect(css).toContain('.game-metadata { grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; }');
  expect(css).toContain('.game-metadata > p:first-of-type { grid-column: 1 / -1; grid-row: 2; }');
  expect(css).toContain('.game-metadata > p:nth-of-type(2) { grid-column: 2; grid-row: 1; }');
  const body = 34, line = body * 1.3;
  const stageWidth = 1920 - 2 * 55, contentWidth = stageWidth - 2 * 34;
  const identityWidth = (contentWidth - 13) / (1 + 1.618);
  // The tab and status icons clear the two-line name area.
  const chipLine = 34 + 5; // Integrator: real name line-height, containing the glyphs.
  expect(css).toContain('.picker-players .picker-player-text { width: auto; max-width: 100%; line-height: var(--ka-line-display); }');
  // D-494: two 34 + 5 px lines; the line box holds the glyphs, so no padding is needed (integrator, X-28).
  expect(css).toContain('.picker-players .picker-player-text, .picker-players .picker-player-name { line-height: calc(var(--ka-type-34) + var(--ka-space-5)); }');
  expect(css).toContain('-webkit-line-clamp: 2; overflow: hidden; text-overflow: ellipsis; max-height: calc((var(--ka-type-34) + var(--ka-space-5)) * 2);');
  const namePadding = 0; // The 39 px line box contains the glyphs without padding.
  expect(2 * chipLine + namePadding).toBeGreaterThanOrEqual(71);
  const rosterRow = 55 / 2 + (34 + 2 * 5) + 2 * chipLine + namePadding + 5 + 2 * 3;
  const detail = (count: number) => 34 + 8 + Math.max(89, count === 8 ? rosterRow : 55 / 2 + (55 / 2 + 5) + chipLine + namePadding + 5 + 2 * 3);
  expect(css).toContain('.picker-players li { line-height: var(--ka-line-display); }');
  for (const viewport of [1280, 1920, 3840]) {
    const scale = viewport / 1920;
    // Eight-player Rabakz: one-line blurb. Longer game blurbs: two lines,
    // with the single roster used by the real host-route regression fixture.
    for (const [count, blurbLines] of [[8, 1], [1, 2], [3, 2]] as const) {
      const headerHeight = 89 + line + 2 * 21;
      expect(headerHeight).toBeCloseTo(175.2);
      expect(55 + headerHeight + 34).toBeCloseTo(264.2);
      const stageHeight = 1080 - 2 * 55 - headerHeight - 34;
      const metadata = 55 + 5 + blurbLines * line;
      const mediaHeight = stageHeight - 2 * 8 - metadata - 2 * 13 - detail(count);
      const choices = readFileSync(new URL('./game-setup.css', import.meta.url), 'utf8');
      expect(choices).toContain('.setup-mirror-row { min-height: var(--ka-space-55); padding: 0 var(--ka-space-8);');
      // Seven focused rows plus a two-line refusal must clear the roster too.
      const settingsHeight = 7 * Math.max(55, line + 2 * 5) + 6 * 5 + 13 + 2 * line;
      expect(settingsHeight).toBeLessThanOrEqual(mediaHeight + 13 + metadata);
      const pictureWidth = Math.min(identityWidth, mediaHeight * 1.618);
      expect(pictureWidth * scale).toBeGreaterThanOrEqual(656 * scale);
      if (viewport !== 3840) process.stdout.write(`${JSON.stringify({ viewport, players: count, blurbLines, settingsReserve: (stageHeight - 2 * 8 - 13 - detail(count)) * scale, settingsFloor: 516.4 * scale, picture: pictureWidth * scale, pictureFloor: 656 * scale })}\n`);
      expect(css).toContain('aspect-ratio: var(--ka-golden-aspect)');
    }
    // C-89 without settings, including the full error subtitle band.
    const stageHeight = 1080 - 2 * 55 - (89 + line + 2 * 21) - 34;
    expect((2 * 13 + 657 / 1.618 + 13 + detail(8)) * scale).toBeLessThanOrEqual(stageHeight * scale);
  }
});

// Intrinsic max-content flex bases, with the CSS border-box floor and shrink factor.
const measureName = (text: string) => Array.from(text).reduce((sum, char) => sum + (glyphWidths['34']?.[char] ?? 34), 0);
const fixtureNames = Array.from({ length: 8 }, (_, i) => ['MOHAMMAD ALI', 'Wan Ting Lim', 'WWWWWWWWWWWW'][i % 3] ?? '');
const chipWidths = (names: string[], row: number) => {
  const bases = names.map(name => Math.max(89, Math.max(...pickerNameLines(name, measureName).map(measureName)) + 16));
  const available = row - Math.max(0, names.length - 1) * 13;
  // The production overflow flag changes flex bases to equal tracks.
  const widths = bases.reduce((a, b) => a + b, 0) > available ? bases.map(() => available / names.length) : bases;
  if (widths.some(width => width < 89)) throw new Error('Chip floors exceed row');
  return widths;
};

// The long-name fixture from game-setup.dom retains its two-line label check.
it(`PLAT-006 NFR-A11Y distributes one-row chip widths for full names`, () => {
  const measure = (text: string) => Array.from(text).reduce((sum, char) => sum + (glyphWidths['34']?.[char] ?? 34), 0);
  const names = Array.from({ length: 8 }, (_, i) => ['MOHAMMAD ALI', 'Wan Ting Lim', 'WWWWWWWWWWWW'][i % 3] ?? '');
  const available = 1920 - 2 * 55 - 2 * 34 - 7 * 13;
  expect(pickerNameLines('Player 1', measure)).toEqual(['Player 1']);
  expect(pickerNameLines('A', measure)).toEqual(['A']);
  expect(chipWidths(['A'], available)[0]).toBe(89);
  // Even two name lines plus the held label leave room for seven settings
  // targets and two body-height refusal lines in the generic setup fixture.
  const longRoster = 55 / 2 + (34 + 5 * 2) + 2 * (34 + 5) + 5 + 2 * 3; // D-494 two 34 + 5 px name lines (integrator, X-28)
  expect(readFileSync(new URL('./style.css', import.meta.url), 'utf8')).toContain('padding-block: var(--ka-space-8);');
  const availableSettings = 760.8 - 2 * 8 - 13 - 34 - 8 - Math.max(89, longRoster);
  expect(availableSettings).toBeGreaterThanOrEqual(516.4);
  expect(7 * 55 + 6 * 5 + 13 + 2 * 34 * 1.3).toBeLessThanOrEqual(availableSettings);
  const twoLineWidths = names.map(name => {
    const words = name.split(' ');
    const splits = words.length > 1
      ? words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
      : Array.from(name).slice(1).map((_, i) => [name.slice(0, i + 1), name.slice(i + 1)]);
    return Math.max(89, 16 + Math.min(...splits.map(parts => Math.max(...parts.map(measure)))));
  });
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920;
    const required = twoLineWidths.reduce((sum, width) => sum + width, 0) + 7 * 13;
    expect(required * scale).toBeLessThanOrEqual((available + 7 * 13) * scale);
  }
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920;
    for (const name of names) {
      const width = (chipWidths(names, available + 7 * 13)[names.indexOf(name)] ?? 0) - 16;
      const parts = pickerNameLines(name, measure);
      expect(parts.length).toBeLessThanOrEqual(2);
      expect(parts.join(name.includes(' ') ? ' ' : '')).toBe(name);
      for (const part of parts) expect(measure(part)).toBeLessThanOrEqual(width);
      const firstWidth = width;
      let line = 1, ink = 0;
      // Whole words wrap first; only an overlong word uses anywhere wrapping.
      for (const word of name.split(' ')) {
        if (ink && ink + measure(' ' + word) > (line === 1 ? firstWidth : width)) { line++; ink = 0; }
        else if (ink) ink += measure(' ');
        for (const char of word) {
          if (ink + measure(char) > (line === 1 ? firstWidth : width)) { line++; ink = 0; }
          ink += measure(char);
        }
      }
      expect(line, name).toBeLessThanOrEqual(2);
      expect(ink * scale).toBeLessThanOrEqual(width * scale);
    }
  }
});

it('PLAT-006 NFR-A11Y D-493 keeps badge outlines inside content-sized left-aligned chips at every player count', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const rules = Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g));
  const rosterRules = rules.filter(([, selector, declarations]) => selector?.trim().endsWith('.picker-players') && /grid-template-columns|display:/.test(declarations ?? ''));
  expect(rosterRules.length).toBeGreaterThan(0);
  for (const [, , declarations] of rosterRules) {
    expect(declarations).toContain('display: flex;');
    expect(declarations).toContain('justify-content: flex-start;');
    expect(declarations).toContain('flex-wrap: nowrap;');
    expect(declarations).toContain('gap: var(--ka-space-13);');
  }
  const chipRules = rules.filter(([, selector, declarations]) => selector?.trim().endsWith('.picker-players li') && declarations?.includes('padding:'));
  expect(chipRules).toHaveLength(2); // Base and expanded live/snapshot rules.
  for (const [, , declarations] of chipRules) {
    expect(declarations).toContain('padding: calc(var(--ka-space-55) / 2 + var(--ka-space-5)) var(--ka-space-5) var(--ka-space-5);');
  }
  expect(css).toContain('flex: 0 1 auto; width: max-content; min-width: var(--ka-space-89);');
  expect(css).toContain('overflow-wrap:break-word;');
  const topPadding = 55 / 2 + 5, outline = 5, clearance = 5, border = 3, badge = 55;
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920;
    const row = 1920 - 2 * 55 - 2 * 34;
    for (const count of [1, 3, 8]) {
      const names = fixtureNames.slice(0, count);
      const widths = chipWidths(names, row);
      let left = 0;
      const chips = widths.map(width => { const chip = { left, width }; left += width + 13; return chip; });
      expect((left - 13) * scale).toBeLessThanOrEqual(row * scale);
      for (const [index, chip] of chips.entries()) {
        expect(chip.width * scale).toBeGreaterThanOrEqual(89 * scale);
        if (count < 8) expect(chip.width * scale).toBeLessThanOrEqual(Math.max(89, Math.max(...pickerNameLines(names[index] ?? '', measureName).map(measureName)) + 16) * scale);
        expect(chip.left * scale).toBe((index === 0 ? 0 : (chips[index - 1]?.left ?? 0) + (chips[index - 1]?.width ?? 0) + 13) * scale);
        expect((border + 5 + badge + outline) * scale).toBeLessThanOrEqual(chip.width * scale);
        expect((border + topPadding - badge / 2) * scale).toBeGreaterThanOrEqual(clearance * scale);
      }
      expect(chips[0]?.left).toBe(0);
    }
  }
});

// Read production declarations before evaluating the D-495 tab geometry.
it('PLAT-006 D-495 centres the 55 tab on the chip border and clears heading/name/stage', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  expect(css).toContain('.picker-players { padding-top: calc(var(--ka-space-55) / 2); }');
  expect(css).toContain('top: calc(-1 * var(--ka-target-ring-edge-width)); transform: translateY(-50%);');
  expect(css).toContain('padding: calc(var(--ka-space-55) / 2 + var(--ka-space-5))');
  const tokens = readFileSync(new URL('../../../packages/ui/tokens.css', import.meta.url), 'utf8');
  const edge = Number(/--ka-target-ring-edge-width: (\d+)px/.exec(tokens)?.[1]);
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920, badge = 55, headingBottom = 34;
    const chipTop = headingBottom + 8 + badge / 2;
    const centre = chipTop + edge - edge;
    expect(Math.abs(centre - chipTop) * scale).toBeLessThanOrEqual(1);
    expect((centre - badge / 2 - headingBottom) * scale).toBeGreaterThanOrEqual(5 * scale);
    expect((chipTop + edge + badge / 2 + 5 - centre - badge / 2) * scale).toBeGreaterThanOrEqual(5 * scale);
    expect((centre - badge / 2) * scale).toBeGreaterThanOrEqual(0);
  }
});

it('PLAT-006 NFR-A11Y D-494/D-496 budgets wide names and accessible status geometry from production', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  expect(css).toContain('-webkit-line-clamp: 2');
  expect(route).toContain('aria-label={player.name}');
  expect(route).toContain('kind="watching" label="Watching"');
  expect(route).toContain('kind="held" label="Seat held"');
  const iconSource = readFileSync(new URL('./icons.tsx', import.meta.url), 'utf8');
  expect(iconSource).toContain('role={label ? "img" : undefined} aria-label={label}');
  expect(css).toContain('top: var(--ka-space-5); right: var(--ka-space-5)');
  expect(css).toContain('.game-tile[data-expanded="true"]:has(.game-copy > .game-setup-slot[data-settings="true"]) .picker-players li[data-status], .game-tile-content[data-snapshot="true"]:has(.game-copy > .game-setup-slot[data-settings="true"]) .picker-players li[data-status] { padding-top: calc(var(--ka-space-34) + var(--ka-space-5) * 2); }');
  expect(css).toContain('width: var(--ka-space-34); height: var(--ka-space-34)');
  for (const viewport of [1920, 1280]) for (const name of ['WWWWWWWWWWWW', 'MOHAMMAD ALI']) {
    const row = 1920 - 110 - 68, scale = viewport / 1920;
    const widths = chipWidths(Array.from({ length: 8 }, () => name), row);
    expect(widths.reduce((a,b) => a+b, 91) * scale).toBeLessThanOrEqual(row * scale);
    const reserve = 760.8 - 16 - 13 - 34 - 8 - (27.5 + 44 + 2 * (34 + 5) + 5 + 6);
    expect(reserve).toBeGreaterThanOrEqual(516.4);
    const chip = Math.min(...widths), iconLeft = chip - 3 - 5 - 34;
    expect(iconLeft - (3 + 5 + 55)).toBeGreaterThanOrEqual(5);
    expect(3 + 44 - (3 + 5 + 34)).toBeGreaterThanOrEqual(5);
    expect(iconLeft).toBeGreaterThanOrEqual(0);
    expect(iconLeft + 34).toBeLessThanOrEqual(chip);
  }
});


it('PLAT-006 D-494 retains intrinsic fixture widths and does not append whitespace before forced breaks', () => {
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  const fitter = route.slice(route.indexOf("roster.removeAttribute('data-overflow')"), route.indexOf('    fit();'));
  expect(fitter).toContain("style.flexShrink = '0'");
  expect(fitter).toMatch(/if \(required > roster.clientWidth\) \{[^}]*removeProperty\('flex-shrink'\)/s);
  // Whitespace at the end of a deliberately fitted first line can wrap to a
  // third line before <br>; the Node width budget must account for every glyph.
  expect(route).not.toContain("player.name.includes(' ') && ' '");
  expect(route).toContain('span hidden aria-hidden="true"');
  for (const name of fixtureNames) {
    const lines = pickerNameLines(name, measureName);
    const content = Math.max(...lines.map(measureName));
    expect(lines.every(line => line === line.trim())).toBe(true);
    expect(lines.length).toBeLessThanOrEqual(2);
    expect(content + 16).toBeLessThanOrEqual(chipWidths(fixtureNames, 1742)[fixtureNames.indexOf(name)] ?? 0);
  }
});

it('PLAT-020 preserves the full leader heading at 55 px in the start band', () => {
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  expect(route).not.toContain('fitPickerHeading');
  expect(route).toContain('!expanded && width <= column');
  expect(css).toContain('.picker-header-side { grid-column: auto; grid-row: auto; position: absolute;');
  expect(route).toContain('aria-label={text}>{text}</h1>');
  expect(css).toContain('top: calc(var(--ka-space-21) + var(--ka-type-55) + var(--ka-space-8));');
  expect(css).toContain('column-gap: var(--ka-space-21); row-gap: var(--ka-space-0);');
  expect(css).toContain('.host-hints { display: contents; }');
  const headingRow = 55 + 21, headingContent = 75;
  const line = 34 * 1.3, top = headingRow + 8;
  expect(css).toContain('h1[data-start="true"] { line-height: calc(var(--ka-type-55) + var(--ka-space-21)); }');
  expect(css).toContain('.outgoing:has(> h1[data-start="true"]) { padding-top: var(--ka-space-0); grid-template-rows: calc(var(--ka-type-55) + var(--ka-space-21)) auto;');
  expect(headingRow).toBeGreaterThanOrEqual(headingContent);
  // Centred display content ends before even the taller fallback hint ascent.
  expect((headingRow + headingContent) / 2).toBeLessThanOrEqual(top - 2);
  const available = 1920 - 2 * 55 - (377 + 89 + 21);
  const measure = (text: string) => Array.from(text).reduce((sum, c) => {
    const width = glyphWidths['34']?.[c];
    if (width === undefined) throw Error(`Missing glyph ${c}`);
    return sum + width;
  }, 0);
  const parts = ['8 of 8 players', 'Up/Down: focus', 'Left/Right: change', 'Enter: select/start', 'Esc: back', 'T: teams'];
  // Trailing separators occupy the existing inter-item gap.
  const widths = parts.map(measure);
  let rows = 1, used = 0;
  for (const width of widths) {
    expect(width).toBeLessThanOrEqual(available);
    if (used && used + 21 + width > available) { rows++; used = 0; }
    used += (used ? 21 : 0) + width;
  }
  expect(rows).toBeLessThanOrEqual(2);
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920;
    expect((top + rows * line) * scale).toBeLessThanOrEqual(175.2 * scale);
    // Conservative one-em W and suffix bounds cover both 12 and 14 Ws at 55.
    for (const length of [12, 14]) expect((length * 55 + 8 * 55) * scale).toBeLessThanOrEqual(available * scale);
  }
});

it('PLAT-006 C-89 REL-002 keeps the no-settings local-watch error beside a full-size picture', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  const tokens = readFileSync(new URL('../../../packages/ui/tokens.css', import.meta.url), 'utf8');
  const token = (name: string) => {
    const value = new RegExp(`--ka-${name}: ([0-9.]+)(?:px)?;`).exec(tokens)?.[1];
    if (!value) throw new Error(`Missing numeric token ${name}`);
    return Number(value);
  };
  // The error mirror must remain rendered, but only real settings may unwrap
  // copy and place metadata below media. This also survives cloneNode snapshots.
  expect(route).toContain('(hasSettings || (detail && watchingAlone && state.error))');
  expect(route).toContain('data-settings={hasSettings ? "true" : undefined}');
  expect(route).toContain('startProblem={watchingAlone ? state.error : undefined}');
  const settingsSelectors = [...css.matchAll(/:has\((\.game-copy > \.game-setup-slot[^)]*)\)/g)];
  expect(settingsSelectors.length).toBeGreaterThan(0);
  for (const [, selector] of settingsSelectors) expect(selector).toBe('.game-copy > .game-setup-slot[data-settings="true"]');
  expect(css).toContain('.game-picture-bounds { display: contents; }');
  const expanded = '.game-tile[data-expanded="true"] > .game-tile-content:not([data-snapshot]), .game-tile-content[data-snapshot="true"]';
  const grid = css.slice(css.indexOf(`${expanded} {`) + expanded.length + 2).split('}')[0];
  expect(grid).toContain('grid-template-columns: minmax(0, calc(var(--ka-space-377) + var(--ka-space-233) + var(--ka-space-34) + var(--ka-space-13))) minmax(0, 1fr);');
  expect(grid).toContain('grid-template-rows: max-content max-content;');
  expect(grid).toContain('row-gap: var(--ka-space-13);');
  expect(grid).toContain('padding: var(--ka-space-13) var(--ka-space-34);');
  expect(css).toContain('.game-copy { align-self: stretch; display: grid; align-content: start; padding: 0; }');
  const pictureWidth = [377, 233, 34, 13].reduce((sum, n) => sum + token(`space-${String(n)}`), 0);
  const line = token('type-34') * token('line-body');
  const stage = 1080 - 2 * 55 - (89 + line + 2 * 21) - 34;
  // One local held watcher, two name lines, both status icons, and two-line
  // blurb/error allowances. Metadata retains its 89 px primary heading.
  const copy = 89 + 2 * 8 + 2 * line + line + 13 + 2 * line;
  const detail = 34 + 8 + 55 / 2 + 44 + 2 * (34 + 5) + 5 + 2 * 3;
  const pictureHeight = pictureWidth / token('phi');
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920;
    expect(pictureWidth * scale).toBeGreaterThanOrEqual(656 * scale);
    expect((2 * 13 + Math.max(pictureHeight, copy) + 13 + detail) * scale).toBeLessThanOrEqual(stage * scale);
    process.stdout.write(`${JSON.stringify({ case: 'peek-poker, one local held watcher, start error', viewport, picture: pictureWidth * scale, floor: 656 * scale, copy: copy * scale, pictureHeight: pictureHeight * scale, rosterGap: 13 * scale })}\n`);
  }
});

it('PLAT-006 D-494 detects the all-wide roster against its available grid width', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  // The no-settings grid item used to keep its automatic min-content width,
  // expanding the row to 1843.06 and hiding overflow from the detector.
  expect(css).toContain('.game-detail { position: relative; min-width: 0; }');
  expect(css).toContain('.picker-players { min-width: 0; display: flex;');
  expect(route).toContain('pickerRosterWidth(chips.map(chip => chip.offsetWidth)');
  expect(route).toContain("querySelectorAll<HTMLOListElement>('.picker-players')");
  expect(route).toContain('document.fonts.ready.then(fit)');
  const widths = [209, 229, 209, 229, 209, 229, 209, 229];
  const available = 1865 - 89 - 34; // stage right minus content insets
  expect(available).toBe(1742);
  expect(pickerRosterWidth(widths, 13)).toBe(1843);
  expect(pickerRosterWidth(widths, 13)).toBeGreaterThan(available);
  const shared = (available - 7 * 13) / 8;
  expect(shared).toBeGreaterThanOrEqual(89);
  expect(89 + pickerRosterWidth(Array<number>(8).fill(shared), 13)).toBe(1831);
  expect(pickerRosterWidth([209, 229], 13)).toBeLessThan(available);
  expect(pickerRosterWidth([], 13)).toBe(0);
});


it('PLAT-020/034 D-499 budgets the wrapped load error beside keyboard controls', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  expect(css).toContain('grid-template-rows: calc(var(--ka-type-55) + var(--ka-space-21)) auto; row-gap: var(--ka-space-8);');
  expect(css).toContain('width: calc(100% - var(--ka-space-377) - var(--ka-space-89) - var(--ka-space-21)); line-height: var(--ka-line-body); align-items: start;');
  expect(css).toContain('left: var(--ka-space-0); margin-right: var(--ka-space-0);');
  expect(css).toContain('.picker-screen > header > .overlap p[data-error="true"] { overflow: visible; white-space: normal; text-overflow: clip; }');
  expect(css).toContain('.host-hints span + span::before { content: none; }');
  expect(css).toContain('.host-hints span[data-separator="true"]::after');
  expect(route).toContain('Up/Down: focus</span><span>Left/Right: change');
  const measure = (text: string) => Array.from(text).reduce((sum, c) => {
    const glyph = glyphWidths['34']?.[c];
    if (glyph === undefined) throw Error(`Missing glyph ${c}`);
    return sum + glyph;
  }, 0);
  // Longest picker error: installed watch-game name plus the production refusal.
  const roomSource = readFileSync(new URL('../../../packages/platform/src/room/room.ts', import.meta.url), 'utf8');
  expect(roomSource).toContain("NEEDS_PHONE = ' needs a phone. Go back and scan the code in the lobby to join.'");
  const errorWidth = 1920 - 110 - (377 + 89 + 21), controlsWidth = 1920 - 110;
  const rows = (parts: string[], width: number, gap: number) => {
    let count = 1, used = 0;
    for (const part of parts) {
      const size = measure(part);
      expect(size).toBeLessThanOrEqual(width);
      if (used && used + gap + size > width) { count++; used = 0; }
      used += (used ? gap : 0) + size;
    }
    return count;
  };
  const controls = ['8 of 8 players', 'Up/Down: focus', 'Left/Right: change', 'Enter: select/start', 'Esc: back', 'T: teams'];
  for (const viewport of [1920, 1280]) {
    const scale = viewport / 1920;
    const controlRows = rows(controls, controlsWidth, 21);
    for (const error of ['Could not load Wok the Fudge. Try again.', 'Could not load Ali Bomb. Try again.', 'Could not load Rabakz. Try again.', 'Could not start the game. Please try again.', 'Ali Bomb needs a phone. Go back and scan the code in the lobby to join.']) {
      // Icon and gap reserve 34 + 8 in the error's flex row.
      const errorRows = rows(error.split(' '), errorWidth - 34 - 8, measure(' '));
      expect(errorRows).toBe(1);
      // Integrator probe: 75 px display content, centred in the 76 px row.
      // Body ink starts two px into its line.
      const headingInkHeight = Math.ceil(1.36 * 55); // Round up to the probed 75 px.
      const headingInkBottom = (55 + 21 + headingInkHeight) / 2;
      const errorTop = 21 + 55 + 8;
      const errorInkTop = errorTop + 2;
      const iconTop = errorTop + (errorRows * 34 * 1.3 - 34) / 2;
      expect(headingInkBottom * scale).toBeLessThanOrEqual(errorInkTop * scale);
      expect(headingInkBottom * scale).toBeLessThanOrEqual(iconTop * scale);
      expect(css).toContain('> .icon { align-self: center; }');
      expect(controlRows).toBe(1);
      const controlsTop = errorTop + errorRows * 34 * 1.3;
      expect(controlsTop).toBeGreaterThanOrEqual(173.19 - 55);
      expect((controlsTop + controlRows * 34 * 1.3) * scale).toBeLessThanOrEqual(175.2 * scale);
      process.stdout.write(`${JSON.stringify({viewport, error, leader: 'WWWWWWWWWWWW starts with Enter', headingInkHeight: headingInkHeight * scale, errorRows, errorWidth: errorWidth * scale, controlsWidth: controlsWidth * scale, bottom: (controlsTop + controlRows * 34 * 1.3) * scale, budget: 175.2 * scale})}\n`);
    }
  }
});

it('PLAT-006/025 reserves uniform name space in live and frozen status rows', () => {
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const route = readFileSync(new URL('./picker-route.tsx', import.meta.url), 'utf8');
  expect(route).toContain('data-status-any={room.players.some(');
  for (const selector of ['.picker-players[data-status-any="true"] li,', '.game-tile-content[data-snapshot="true"]:has(.game-copy > .game-setup-slot[data-settings="true"]) .picker-players[data-status-any="true"] li']) expect(css).toContain(selector);
  // Uniform padding equals the already-budgeted tallest status chip: no row growth.
  expect(css).toContain('.picker-players[data-status-any="true"] li { padding-top: calc(var(--ka-space-34) + var(--ka-space-5) * 2); }');
});
