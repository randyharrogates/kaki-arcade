import { sharedHostSound } from './host-sound';
import { readSaved } from './session-storage';
export { saveSession } from './session-storage';
import { defaultSettings, settingsSchema, validateSettings, withSettingDefaults } from '@kaki/platform';
import type { InitContext, JsonValue } from '@kaki/platform';
import { loadGame, sessionRegistrations } from './game-registry';
import type { LoadedGame } from './session-adapter';

export async function loadSessionGame(id: string, loader: typeof loadGame = loadGame) {
  const [game, Screen, viewKey] = await Promise.all([loader(id), sessionRegistrations[id]?.screen?.(), sessionRegistrations[id]?.viewKey?.()]);
  // Erase simulation internals only here; registered data and screen exports remain checked.
  return { game: game as unknown as LoadedGame, finalScreen: sessionRegistrations[id]?.finalScreen ?? false, ...(Screen ? { Screen } : {}), ...(viewKey ? { viewKey } : {}) };
}
/** Resolve setup data before asking the module for its contextual schema. */
export async function prepareSetup(game: LoadedGame, teams = false, firstInRoom = false) {
  const context: InitContext = { firstInRoom, data: {}, saved: null, teams };
  await resolveData(game, context, null, 0);
  return { context, schema: settingsSchema(game, context) };
}
async function resolveData(game: LoadedGame, context: InitContext, settings: object | null, seed: number) {
  for (const item of game.preload?.(settings) ?? []) {
    const resolver = sessionRegistrations[game.meta.id]?.data[item.key];
    if (!resolver || item.kind !== 'data') throw new Error('No data loader registered');
    (context.data as Record<string, JsonValue>)[item.key] = await resolver(context, settings, seed);
  }
}
export async function prepareMatch(game: LoadedGame, seed: number, setup: { context: InitContext }, settings: object) {
  decodedImages.clear();
  const schema = settingsSchema(game, setup.context);
  const checked = validateSettings(schema, withSettingDefaults(schema, settings));
  if (!checked.ok) throw new Error(checked.errors.join('. '));
  // R-06 (see DECISIONS: game records): read this device's saved record on every Start, never from the cached setup.
  const context = { ...setup.context, data: { ...setup.context.data }, saved: await readSaved(game.meta.id) };
  await resolveData(game, context, checked.settings, seed);
  return { context, settings: checked.settings };
}
/** Compatibility for callers that have no start-screen selection. */
export async function prepareSession(game: LoadedGame, seed: number, teams = false) {
  const setup = await prepareSetup(game, teams);
  return prepareMatch(game, seed, setup, defaultSettings(setup.schema));
}
/** Retain decoded images for the session so rendering reuses the ready browser image cache. */
const decodedImages = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(key: string): Promise<HTMLImageElement> {
  const existing = decodedImages.get(key);
  if (existing) return existing;
  const image = new Image();
  image.src = key;
  const ready = image.decode().then(() => {
    if (!image.naturalWidth || !image.naturalHeight) throw new Error(`Empty image: ${key}`);
    return image;
  }).catch((error: unknown) => {
    if (decodedImages.get(key) === ready) decodedImages.delete(key); // A later Start retries failed assets through the normal failure path.
    throw error;
  });
  decodedImages.set(key, ready);
  return ready;
}
export async function loadSessionAssets(game: LoadedGame, state: unknown): Promise<void> {
  const assets = game.assets(state);
  const keep = new Set(assets.map(asset => asset.key));
  for (const key of decodedImages.keys()) if (!keep.has(key)) decodedImages.delete(key);
  // Round pictures (R-13) and round music (A-12) load together before Start; music faults never fail it.
  await Promise.all([
    ...assets.map(asset => {
      if (asset.kind !== 'image') throw new Error(`No asset resolver registered for ${asset.kind}`);
      return loadImage(asset.key);
    }),
    sharedHostSound().preloadMusic(['music-a-kopitiam', ...(game.meta.music ?? [])]),
  ]);
  await document.fonts.ready;
}
