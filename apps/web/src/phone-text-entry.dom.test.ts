import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('TT-01 keeps edits on the phone, submits once, and discards drafts when the input turn changes', async () => {
  const local = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = local('./phone-text-entry-fixture.ts');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext',
    lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } }, plugins: [{
    name: 'private-entry-fixture', resolveId(id) { return id === entry ? id : undefined; },
    load(id) {
      if (id !== entry) return;
      return `
        import { h, render } from 'preact';
        import { LayoutEngine } from '@kaki/controller-kit';
        window.outputs = [];
        window.draw = function(epoch, revision) {
          const control = { kind: 'text-entry', id: 'guess', label: 'Your guess', submitLabel: 'Lock in', maxLength: 64 };
          render(h(LayoutEngine, { layout: { revision, inputEpoch: epoch, privatePick: true, controls: [control] },
            area: { width: 360, height: 520 }, viewport: { width: 360, height: 640 },
            privateView: { revision, blocks: [{ kind: 'text', text: 'Only you see this guess' }] },
            onOutput: output => window.outputs.push(output) }), document.body);
        };
        window.draw(1, 1);`;
    },
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  const chunk = output && 'output' in output && output.output.find(item => item.type === 'chunk');
  if (!chunk) throw Error('Missing phone text-entry bundle');

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
    for (const sheet of ['../../../packages/ui/tokens.css', '../../../packages/controller-kit/src/layout.css']) {
      await page.addStyleTag({ content: await readFile(local(sheet), 'utf8') });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    const field = page.getByRole('textbox', { name: 'Your guess' });
    const outputs = () => page.evaluate<unknown[]>('window.outputs');
    await field.fill('Harbours');
    await page.evaluate('window.draw(1, 2)');
    expect(await outputs()).toEqual([]);
    expect(await field.inputValue()).toBe('Harbours');
    await field.press('Enter');
    expect(await outputs()).toEqual([{ control: 'guess', revision: 2, phase: 'choose', value: 'Harbours' }]);
    expect(await field.inputValue()).toBe('');
    await field.fill('private draft');
    await page.evaluate('window.draw(2, 3)');
    expect(await field.inputValue()).toBe('');
    expect(await page.getByRole('button', { name: 'Lock in' }).isDisabled()).toBe(true);
    expect(await outputs()).toHaveLength(1);
  } finally { await browser.close(); }
}, 60_000);
