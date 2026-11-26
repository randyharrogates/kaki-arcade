// Node subprocess deliberately bypasses Vitest's TS resolver (RZ-027 regression).
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

it('loads the web Vite config in plain Node and returns the bank index', () => {
  const script = `
    import { createRequire } from 'node:module';
    const require = createRequire(process.cwd() + '/package.json');
    const vite = await import(require.resolve('vite'));
    const result = await vite.loadConfigFromFile({ command: 'build', mode: 'production' }, 'apps/web/vite.config.ts', process.cwd());
    const plugin = result.config.plugins.flat(Infinity).find(p => p && p.name === 'rabakz-bank');
    const source = await plugin.load('\\0virtual:rabakz-bank-index');
    const index = JSON.parse(source.slice('export default '.length));
    console.log(JSON.stringify({ total: index.totals.total, format: index.format }));
  `;
  const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], { cwd: resolve(import.meta.dirname, '../../..'), encoding: 'utf8' });
  expect(JSON.parse(output.trim())).toEqual({ total: 2734, format: 1 });
}, 30_000);
