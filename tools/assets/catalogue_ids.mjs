/** TR-050: execute the catalogue, never parse or duplicate its recipe logic. */
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier === '@kaki/platform') return nextResolve(new URL('../../packages/platform/src/game/types.ts', import.meta.url).href, context);
  if (specifier.startsWith('.') && context.parentURL) {
    const url = new URL(specifier + '.ts', context.parentURL);
    if (existsSync(url)) return nextResolve(url.href, context);
  }
  return nextResolve(specifier, context);
} });
const { LEVELS, FULL_KITCHEN } = await import('../../games/tabao-rush/src/levels/catalogue');
process.stdout.write(JSON.stringify({ selectable: LEVELS.map(level => level.id), authored: [...LEVELS, FULL_KITCHEN].map(level => level.id) }));
