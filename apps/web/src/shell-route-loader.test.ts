import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('PLAT-034 production host route requests its chip stylesheet independently of landing', async () => {
  const root = await mkdtemp(join(tmpdir(), 't30-route-css-'));
  try {
    await writeFile(join(root, 'host.css'), '.room-code-chip { position: absolute; }');
    await writeFile(join(root, 'landing.css'), '.landing-screen { display: grid; }');
    const result = await build({
      configFile: false, root, logLevel: 'silent',
      plugins: [{
        name: 'isolated-shell-routes', enforce: 'pre',
        resolveId(source, importer) {
          if (importer?.endsWith('/shell-route-loader.ts') && (source === './host-route' || source === './landing-route')) return `\0${source}`;
          return null;
        },
        load(id) {
          if (id === '\0./host-route') return `import ${JSON.stringify(join(root, 'host.css'))}; export const HostLobby = 'host';`;
          if (id === '\0./landing-route') return `import ${JSON.stringify(join(root, 'landing.css'))}; export const Landing = 'landing';`;
          return null;
        },
      }],
      build: { write: false, minify: true, rolldownOptions: { input: resolve('apps/web/src/shell-route-loader.ts'), preserveEntrySignatures: 'strict' } },
    });
    const bundle = Array.isArray(result) ? result[0] : result;
    if (!bundle || !('output' in bundle)) throw Error('Missing production bundle');
    const entry = bundle.output.find(item => item.type === 'chunk' && item.isEntry);
    if (entry?.type !== 'chunk') throw Error('Missing route loader');
    const hostCss = bundle.output.find(item => item.type === 'asset' && item.fileName.endsWith('.css') && String(item.source).includes('.room-code-chip'));
    const landingCss = bundle.output.find(item => item.type === 'asset' && item.fileName.endsWith('.css') && String(item.source).includes('.landing-screen'));
    if (!hostCss || !landingCss) throw Error('Missing route stylesheets');
    // Run the real minified preload helper in Node, replacing only the route
    // imports. A link becoming loaded is the only browser behaviour simulated.
    const exported = /export\{(\w+) as loadShellRoute\}/.exec(entry.code)?.[1];
    if (!exported) throw Error('Missing loadShellRoute export');
    const code = entry.code.replace(/import\([^)]+\)/g, 'Promise.resolve({HostLobby: "host", Landing: "landing"})')
      .replace(/export\{[^}]+\};?/, `globalThis.load = ${exported};`)
      .replaceAll('import.meta', '({url: "https://arcade.test/assets/entry.js"})');
    for (const host of [true, false]) {
      const links: { href?: string; rel?: string }[] = [];
      const context = {
        document: {
          getElementsByTagName: () => [], querySelector: () => null,
          createElement: () => ({ relList: { supports: () => true }, removeEventListener: () => undefined, addEventListener: (event: string, callback: (event: { type: string }) => void) => { if (event === 'load') queueMicrotask(() => { callback({ type: 'load' }); }); } }),
          head: { appendChild: (link: { href?: string; rel?: string }) => { links.push(link); } },
        },
        window: { dispatchEvent: () => true }, Event, URL,
      };
      runInNewContext(code, context);
      const load = Reflect.get(context, 'load') as (host: boolean) => Promise<string>;
      expect(await load(host)).toBe(host ? 'host' : 'landing');
      const css = links.filter(link => link.rel === 'stylesheet').map(link => link.href);
      expect(css.some(href => href?.endsWith(host ? hostCss.fileName : landingCss.fileName))).toBe(true);
      expect(css.some(href => href?.endsWith(host ? landingCss.fileName : hostCss.fileName))).toBe(false);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
