import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

it('PLAT-011 keeps TV cards and confirmation inside the safe margin for three and eight players', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./host-kick-layout-fixture.tsx');
  const bundle = await build({ configFile: false, plugins: [rabakzBank(), preact(), {
    name: 'host-kick-layout', resolveId: id => id === fixture ? id : undefined,
    load(id) {
      if (id !== fixture) return;
      return `import {render} from 'preact'; import {Seat} from '${source('./host-route.tsx')}'; import {MenuFocus} from '${source('./menu-focus.tsx')}';
        window.showSeats = count => render(<><MenuFocus/><main class="screen lobby"><header>Lobby</header><section class="join-panel ka-panel"><div class="join-content"><div class="qr"/></div></section><ol class="seats" data-wrap="true">{Array.from({length:8},(_,i)=><Seat index={i} seat={{number:i+1,occupied:i<count,name:i<count?['漢字漢字漢字漢字漢字漢字','😀😀😀😀😀😀😀😀😀😀😀😀','Cloud','Player Four','Player Five','Player Six','Player Seven','Player Eight'][i]:'Join',colour:'var(--ka-seat-1)',leader:i===0,held:i===2,holdSeconds:i===2?120:undefined,connection:i<count?(i===2?'Seat held':['Relayed','Weak','Good','Seat held'][i%4]):'Scan to join',icon:'good'}} localSeat={3} remove={()=>{}}/>)}</ol></main></>,document.getElementById('app')); window.showSeats(3);`;
    },
  }], build: { write: false, minify: false, lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing layout bundle');
  const script = output.output.find(item => item.type === 'chunk');
  if (!script) throw new Error('Missing layout script');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setContent('<div id="app" class="host-shell"></div>');
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    for (const path of ['../../../packages/ui/tokens.css', './style.css']) await page.addStyleTag({ content: await readFile(source(path), 'utf8') });
    await page.addScriptTag({ type: 'module', content: script.code });
    for (const count of [3, 8]) for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(({ count, width }) => {
        document.documentElement.style.setProperty('--screen-scale', String(width / 1920));
        (Reflect.get(window, 'showSeats') as (count: number) => void)(count);
      }, { count, width });
      const cards = page.locator('.seat');
      expect(await page.locator('.seat-content.ka-panel').count()).toBe(0);
      // The seat card overlaps its old and new states while it changes; count once it settles.
      await expect.poll(() => cards.count()).toBe(8);
      await expect.poll(() => page.locator('.seat-content').count()).toBe(8);
      await page.evaluate(() => document.fonts.ready);
      expect(await cards.nth(2).getByRole('button', { name: 'Remove', exact: true }).count()).toBe(0);
      for (const index of [0, 1]) expect(await cards.nth(index).locator('.name-line').count()).toBe(3);
      const iconSizes = await page.locator('.seat-content .connection .icon').evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().width / (innerWidth / 1920)));
      // D-489: connection status is required reading, with a matching body-size icon.
      for (const size of iconSizes) expect(size).toBeCloseTo(34);
      const statuses = await page.locator('.seat-content .connection').evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().top));
      expect(statuses).toHaveLength(8);
      expect(Math.max(...statuses) - Math.min(...statuses)).toBeLessThanOrEqual(1);
      // Range rectangles track the last text line, rather than a flex item's allocated width.
      const clearances = await page.locator('.seat-content').evaluateAll(nodes => nodes.map(card => {
        const status = card.querySelector('.connection');
        const label = status?.querySelector('span');
        const leader = card.querySelector('.leader');
        if (!status || !label || !leader) throw new Error('Missing seat status, label or countdown');
        const range = document.createRange();
        range.selectNodeContents(label);
        const ink = [...range.getClientRects(), ...Array.from(status.querySelectorAll('.icon'), icon => icon.getBoundingClientRect())];
        const button = card.querySelector('.remove-player > button');
        const scale = innerWidth / 1920;
        return {
          gap: button ? Math.min(...ink.map(r => { const b = button.getBoundingClientRect(); return Math.max(b.left - r.right, r.left - b.right, b.top - r.bottom, r.top - b.bottom); })) / scale : null,
          heldLocal: card.getAttribute('data-held') === 'true' && !button,
          lines: range.getClientRects().length,
          countdownGap: (leader.getBoundingClientRect().top - Math.max(...ink.map(r => r.bottom))) / scale,
        };
      }));
      for (const result of clearances) {
        if (result.gap !== null) expect(result.gap).toBeGreaterThanOrEqual(5);
        if (result.heldLocal) {
          expect(result.lines).toBe(1);
          expect(result.countdownGap).toBeGreaterThanOrEqual(5);
        }
      }
      const wordLines = await page.locator('.connection > span').evaluateAll(labels => labels.flatMap(label => {
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        const words: { word: string; lines: number }[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of (node.textContent ?? '').matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            words.push({ word: match[0], lines: new Set(Array.from(range.getClientRects(), r => Math.round(r.top * 100) / 100)).size });
          }
        }
        return words;
      }));
      for (const word of wordLines) expect(word.lines, word.word).toBe(1);
      if (count === 8) for (const word of ['Good', 'Weak', 'Relayed', 'Seat', 'held']) expect(wordLines.some(item => item.word === word)).toBe(true);
      const removes = page.locator('.seat .remove-player > button');
      expect(await removes.evaluateAll(nodes => nodes.every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
      // Establish keyboard modality before focusing each trigger directly.
      await page.keyboard.press('Tab');
      for (let index = 0; index < await removes.count(); index++) {
        const remove = removes.nth(index);
        await remove.focus();
        expect(await remove.evaluate(el => el === document.activeElement && el.matches(':focus-visible'))).toBe(true);
        await expect.poll(() => page.locator('.console-menu-focus[data-inset]:not([hidden])').count()).toBe(1);
        const focus = await remove.evaluate(button => {
          const label = button.closest('.seat-content')?.querySelector('.connection > span');
          if (!label) throw new Error('Missing focused status');
          const range = document.createRange();
          range.selectNodeContents(label);
          const follower = document.querySelector<HTMLElement>('.console-menu-focus');
          if (!follower) throw new Error('Missing focus follower');
          const style = getComputedStyle(follower);
          const scale = innerWidth / 1920;
          // The fixed follower is in screen coordinates, outside the scaled board.
          const grow = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
          return {
            // D-492: the ring (grown by its outline) and the status ink are separated on either axis.
            gap: Math.min(...Array.from(range.getClientRects(), r => { const f = follower.getBoundingClientRect(); return Math.max(f.left - grow - r.right, r.left - (f.right + grow), f.top - grow - r.bottom, r.top - (f.bottom + grow)); })) / scale,
            inward: grow <= 0,
            visible: style.outlineStyle !== 'none' && style.outlineColor !== 'transparent' && !style.outlineColor.endsWith(', 0)'),
            followerVisible: !follower.hidden && style.display !== 'none' && follower.hasAttribute('data-inset'),
            followsButton: Math.abs(follower.getBoundingClientRect().left - button.getBoundingClientRect().left) <= 1,
          };
        });
        expect(focus.inward && focus.visible && focus.followerVisible && focus.followsButton).toBe(true);
        expect(focus.gap).toBeGreaterThanOrEqual(5);
      }
      const bounds = await cards.evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().height));
      const fits = () => cards.evaluateAll(nodes => nodes.flatMap(card => {
        const r = card.getBoundingClientRect(), bottom = innerHeight - 55 * innerWidth / 1920;
        // Every box stays inside its card and the screen; the card and any clipping box must not scroll
        // (other visible-overflow text may overhang, but the leader row must fit its glyphs).
        return [card, ...card.querySelectorAll<HTMLElement>('*')].flatMap(el => {
          const b = el.getBoundingClientRect();
          if (!b.width || !b.height || getComputedStyle(el).visibility === 'hidden') return [];
          return b.left >= r.left - 1 && b.right <= r.right + 1 && b.top >= r.top - 1 && b.bottom <= r.bottom + 1 && b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= bottom + 1 && el.scrollWidth <= el.clientWidth && (el !== card && !el.classList.contains('leader') && getComputedStyle(el).overflow === 'visible' || el.scrollHeight <= el.clientHeight)
            ? [] : [el.getAttribute('class') ?? el.tagName];
        });
      }));
      expect(await fits()).toEqual([]);
      await cards.first().getByRole('button', { name: 'Remove', exact: true }).click();
      await page.getByRole('group', { name: 'Remove 漢字漢字漢字漢字漢字漢字?' }).waitFor();
      expect(await fits()).toEqual([]);
      expect(await page.locator('.remove-confirm button').evaluateAll(nodes => nodes.every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
      expect(await cards.evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().height))).toEqual(bounds);
      await page.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect.poll(() => page.getByRole('group').count()).toBe(0);
    }
  } finally { await browser.close(); }
}, 120000);
