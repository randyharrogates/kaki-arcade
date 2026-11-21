/** TR-050: execute the catalogue, never parse or duplicate its recipe logic. */
import { registerHooks } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier === '@kaki/platform') return nextResolve(new URL('../../packages/platform/src/game/types.ts', import.meta.url).href, context);
  if (specifier.startsWith('.') && context.parentURL) {
    const url = new URL(specifier + '.ts', context.parentURL);
    if (existsSync(url)) return nextResolve(url.href, context);
  }
  return nextResolve(specifier, context);
} });
const { LEVELS, FULL_KITCHEN, ARENAS } = await import('../../games/tabao-rush/src/levels/catalogue');
const { TUTORIAL_LEVEL } = await import('../../games/tabao-rush/src/rules/tutorial');
const { TEAM_THEMES } = await import('../../packages/ui/src/colour');
const out = new URL('../../assets/src/tabao-rush/levels/', import.meta.url);
const check = process.argv.includes('--check');
if (!check) mkdirSync(out, { recursive: true });
for (const level of [...LEVELS, FULL_KITCHEN, ...ARENAS]) {
  const { id, venue, width, height, collision, stations, spawns } = level;
  const value = { id, venue, width, height, collision, stations, spawns,
    ...(ARENAS.includes(level) ? { kitchens: level.kitchens, twists: level.twists,
      teamColours: { 'team-0': TEAM_THEMES.red.colour, 'team-1': TEAM_THEMES.blue.colour } } : {}) };
  const path = fileURLToPath(new URL(id + '.json', out));
  const text = JSON.stringify(value, null, 2) + '\n';
  if (check) {
    if (readFileSync(path, 'utf8') !== text) throw new Error(`${id}: generated source differs; run node tools/assets/export_levels.mjs`);
  } else writeFileSync(path, text);
}

// TR-055/TR-041: derive the practice kitchen from the actual runtime tiles.
const firstLevel = LEVELS[0];
if (!firstLevel) throw new Error('Tutorial bake needs the first kopitiam venue');
const tutorial = {
  id: TUTORIAL_LEVEL.id, venue: firstLevel.venue,
  width: TUTORIAL_LEVEL.width, height: TUTORIAL_LEVEL.height,
  collision: TUTORIAL_LEVEL.tiles.map(tile => tile.kind === 'station' ? 'counter' : tile.kind),
  stations: TUTORIAL_LEVEL.tiles.flatMap((tile, index) => tile.kind === 'station' ? [{
    id: tile.stationId, tile: index, kind: tile.ingredient ? 'crate' : tile.stationType,
    facing: tile.facing ?? 2, ...(tile.ingredient ? { ingredient: tile.ingredient } : {}),
  }] : []),
  spawns: TUTORIAL_LEVEL.spawns.map((spawn, seat) => ({
    id: `spawn-${String(seat)}`, tile: Math.floor(spawn.y) * TUTORIAL_LEVEL.width + Math.floor(spawn.x), facing: spawn.facing ?? 2,
  })),
};
const tutorialPath = fileURLToPath(new URL(tutorial.id + '.json', out));
const tutorialText = JSON.stringify(tutorial, null, 2) + '\n';
if (check) {
  if (readFileSync(tutorialPath, 'utf8') !== tutorialText) throw new Error('tutorial: generated source differs; run node tools/assets/export_levels.mjs');
} else writeFileSync(tutorialPath, tutorialText);
