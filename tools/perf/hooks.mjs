import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url);
/**
 * The file a package's exports map declares for a subpath, when it names a plain string target.
 * @param {URL} packageDir
 * @param {string} subpath
 * @returns {URL | undefined}
 */
function declaredExport(packageDir, subpath) {
  const manifest = new URL('package.json', packageDir);
  if (!existsSync(manifest)) return undefined;
  /** @type {unknown} */
  const json = JSON.parse(readFileSync(manifest, 'utf8'));
  const exports = json && typeof json === 'object' && 'exports' in json ? json.exports : undefined;
  const target = exports && typeof exports === 'object' && subpath in exports ? /** @type {Record<string, unknown>} */ (exports)[subpath] : undefined;
  return typeof target === 'string' ? new URL(target, packageDir) : undefined;
}
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@kaki/')) {
      const [name, sub] = specifier.slice(6).split('/');
      // A subpath the package declares in its exports map wins (e.g. @kaki/platform/layout → src/game/layout.ts).
      const packageDir = new URL(`packages/${name ?? ''}/`, root);
      const exported = sub ? declaredExport(packageDir, `./${sub}`) : undefined;
      const path = exported ?? new URL(`src/${sub ? sub + '/index' : 'index'}.ts`, packageDir);
      return nextResolve(path.href, context);
    }
    // Only this repository's own sources are TypeScript: leave packages in node_modules alone.
    if (specifier.startsWith('.')) {
      const path = new URL(specifier, context.parentURL ?? import.meta.url);
      if (!path.href.startsWith(root.href) || path.pathname.includes('/node_modules/')) return nextResolve(specifier, context);
      if (path.pathname.endsWith('.js') && existsSync(new URL(path.href.replace(/\.js$/, '.ts')))) return nextResolve(path.href.replace(/\.js$/, '.ts'), context);
      if (!/\.[a-z]+$/.test(path.pathname)) return nextResolve(path.href + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});
