#!/usr/bin/env node
// C-13 / DATA-002, PERF-002, PLAT-006: run by the integrator only.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const origin = process.env.KAKI_SETTINGS_ORIGIN ?? `http://localhost:${process.env.KAKI_PORT_WEB ?? '5210'}`;
const output = resolve(process.argv[2] ?? 'uat/evidence/C-13b-settings-screen/options');
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
/** @type {{layout: string, width: number, height: number, state: string, file: string}[]} */
const captures = [];
try {
  for (const layout of ['a', 'b', 'c']) for (const [width, height] of [[1920, 1080], [1280, 720]]) {
    if (width === undefined || height === undefined) throw Error('Missing viewport size');
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.goto(`${origin}/host?settingsLayout=${layout}`);
      await page.getByText('Scan to join', { exact: true }).waitFor();
      await page.keyboard.press('j');
      const trigger = page.getByRole('button', { name: 'Settings', exact: true });
      await trigger.waitFor();
      await trigger.click();
      await page.getByRole('main', { name: `Settings option ${layout.toUpperCase()}` }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      for (const state of ['default', 'changed']) {
        if (state === 'changed') {
          await page.getByLabel('Detail level', { exact: true }).selectOption('lower');
          await page.getByRole('button', { name: 'Lower music', exact: true }).click();
          await page.getByRole('button', { name: 'Lower effects', exact: true }).click();
        }
        const name = `${layout}-${String(width)}x${String(height)}-${state}.png`;
        await page.screenshot({ path: resolve(output, name) });
        captures.push({ layout, width, height, state, file: name });
      }
      await page.getByRole('button', { name: 'Back to lobby' }).click();
      await page.keyboard.press('l');
    } finally { await context.close(); }
  }
  await writeFile(resolve(output, 'index.html'), `<!doctype html><meta charset="utf-8"><title>C-13b Settings options</title><h1>Settings options · awaiting Randy’s choice</h1>${[1920, 1280].map(width => `<h2>${String(width)}px</h2>${['default', 'changed'].map(state => `<h3>${state}</h3><div style="display:flex;gap:21px">${captures.filter(c => c.width === width && c.state === state).map(c => `<figure style="margin:0;flex:1"><figcaption>Option ${c.layout.toUpperCase()}</figcaption><a href="${c.file}"><img style="width:100%" src="${c.file}" alt="Settings ${c.layout} ${state}"></a></figure>`).join('')}</div>`).join('')}`).join('')}`);
  await writeFile(resolve(output, 'captures.json'), JSON.stringify({ origin, captures, reviewed: false }, null, 2));
} finally { await browser.close(); }
