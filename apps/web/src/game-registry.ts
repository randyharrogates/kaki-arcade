import { roomHasFestival } from './festival-costumes';
import type * as TabaoModule from '../../../games/tabao-rush/src/index';
import { THEMES } from '@kaki/ui';
import { createRng, nextFloat } from '@kaki/sim-core';
import { defaultSettings, settingsSchema, validateSettings } from '@kaki/platform';
import type { GameModule, GameMeta, JsonValue, InitContext, SoundCue } from '@kaki/platform';
// The registry is the sole app-level knowledge of installed modules (PLAT-020).
import { meta as tabaoRush } from '../../../games/tabao-rush/src/meta';
import { wokSettings } from '../../../games/tabao-rush/src/settings';
import { meta as peekPoker } from '../../../games/peek-poker/src/meta';
// Metadata has no package subpath yet; retain the existing metadata-only picker import.
import { meta as rabakz } from '../../../games/rabakz/src/meta';
import { meta as lift } from './games/lift-lobby/src/meta';
import { meta as terrain } from './games/turing-terrain/src/meta';
import { RABAKZ_CONTINUE } from './menu-continue';
import type { HostScreen, LoadedGame } from './session-adapter';
const loadKitchenScreen = async () => (await import('./kitchen-screen')).KitchenScreen;
export const consoleE2eEnabled = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).get('fixture') === 'console-e2e';
export const gameMetas: readonly GameMeta[] = consoleE2eEnabled ? [{ id: 'console-e2e', name: 'Console test', blurb: 'Development console integration fixture.', players: { min: 1, max: 8 }, teams: 'none' as const, coop: true, solo: true, localSeat: 'play' as const, midGameJoin: false }] : [tabaoRush, peekPoker, rabakz, terrain, lift];
export { loadControllerImages } from './controller-image-declarations';
let tabaoModule: typeof TabaoModule | undefined;
let lastTabaoLevel: string | undefined;
const selectionChecks = new Map<string, (id: string, settings: JsonValue) => boolean>();
function withRoomCooks(game: ReturnType<typeof TabaoModule.createRound>) {
  return { ...game, sampleHostData(state: TabaoModule.TabaoState) {
    return state.phase === 'pick' && !state.festivalUnlocked && roomHasFestival() ? 'festival-unlocked' : undefined;
  } };
}
/** Called only by the host start adapter; phones and the picker import metadata alone. */
export async function loadGame(id: string) {
  switch (id) {
    case 'console-e2e': if (consoleE2eEnabled) return register((await import('./console-e2e.fixture')).consoleE2e); throw new Error('Fixture disabled');
    case 'tabao-rush': {
      const module = await import('../../../games/tabao-rush/src/index');
      tabaoModule = module;
      const levelId = import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('level') : null;
      return withRoomCooks(levelId ? module.createRound({ levelId }) : module.createLevelSelect(lastTabaoLevel));
    }
    case 'peek-poker': return register((await import('../../../games/peek-poker/src/index')).peekPoker);
    case 'lift-lobby': return register((await import('./games/lift-lobby/src/index')).liftLobby);
    case 'turing-terrain': return register((await import('./games/turing-terrain/src/index')).createTuringTerrain());
    case 'rabakz': {
      const module = await import('@kaki/game-rabakz');
      return register(module.rabakz);
    }
    default: throw new Error('Unknown game');
  }
}
function register<State, Settings extends object, View>(game: GameModule<State, Settings, View>) {
  selectionChecks.set(game.meta.id, selectionCheck(game));
  return game;
}

function selectionCheck<State, Settings extends object, View>(game: GameModule<State, Settings, View>) {
  return (id: string, settings: JsonValue): boolean => {
    if (id !== game.meta.id) return false;
    try { return validateSettings(settingsSchema(game, { firstInRoom: false, data: {}, saved: null, teams: false }), settings).ok; }
    catch { return false; }
  };
}
export function validGameSelection(id: string, settings: JsonValue): boolean {
  // A cold host reads its snapshot before loading the Wok simulation. Old selections held {}.
  if (id === tabaoRush.id) {
    if (settings === null || typeof settings !== 'object' || Array.isArray(settings)) return false;
    return validateSettings(wokSettings, { ...defaultSettings(wokSettings), ...settings }).ok;
  }
  return selectionChecks.get(id)?.(id, settings) ?? false;
}

interface SessionRegistration {
  menuContinue?: string;
  selecting?: (view: unknown) => boolean;
  roundAfterSelection?: (view: unknown) => LoadedGame | null;
  backToSetup?: (view: unknown) => boolean;
  record?: () => Promise<{ version: number; validate(value: unknown): value is JsonValue; empty(): JsonValue; savedView(view: unknown, state: unknown): unknown }>;
  finalHintTheme?: typeof THEMES.console;
  finalScreen?: boolean;
  prepareResults?: (view: unknown) => boolean;
  resultsKey?: (view: unknown) => unknown;
  screen?: () => Promise<HostScreen>;
  viewKey?: () => Promise<(view: unknown) => unknown>;
  data: Record<string, (context: InitContext, settings: object | null, seed: number) => Promise<JsonValue>>;
}
/** Only the registry knows each game's host renderer and declared preload resolvers. */
export const sessionRegistrations: Record<string, SessionRegistration> = {
  ...(consoleE2eEnabled ? { 'console-e2e': { screen: async () => (await import('./console-e2e.fixture')).ConsoleE2eScreen as HostScreen, data: {} } } : {}),
  'tabao-rush': {
    prepareResults: view => {
      const value = view as { phase?: string; timer?: { remaining?: number } } | null;
      const remaining = value?.timer?.remaining;
      return value?.phase === 'play' && typeof remaining === 'number' && remaining >= 0 && remaining <= 3 * 60;
    },
    resultsKey: view => {
      const value = view as { kitchens?: { score: number; stars: number }[]; standings?: unknown; players?: unknown };
      return [value.kitchens?.map(k => [k.score, k.stars]), value.standings, value.players];
    },
    selecting: view => Boolean(view && typeof view === 'object' && 'levelSelect' in view),
    backToSetup: view => tabaoModule?.levelBackRequested(view) ?? false,
    roundAfterSelection: view => {
      const round = tabaoModule?.roundAfterSelection(view);
      if (round && view && typeof view === 'object' && 'roundLevelId' in view && typeof view.roundLevelId === 'string') lastTabaoLevel = view.roundLevelId;
      return round ? withRoomCooks(round) : null;
    },
    finalHintTheme: THEMES['tabao-rush'], data: {},
    record: async () => {
      const { validProgress, emptyProgress } = await import('../../../games/tabao-rush/src');
      return { version: 1, validate: (value: unknown): value is JsonValue => validProgress(value), empty: emptyProgress, savedView: view => view };
    },
    screen: loadKitchenScreen,
    viewKey: async () => (await import('../../../games/tabao-rush/host/view-key')).createPublicViewKey(),
  },
  'lift-lobby': {
    finalScreen: true,
    record: async () => {
      const { validCrewSave, validLiftRecord, emptyLiftRecord } = await import('./games/lift-lobby/src/index');
      return { version: 1, validate: (v: unknown): v is JsonValue => validCrewSave(v) || validLiftRecord(v), empty: emptyLiftRecord, savedView: view => view };
    },
    screen: async () => (await import('./games/lift-lobby/host')).LiftScreen,
    data: {},
  },
  'turing-terrain': {
    record: async () => {
      const { validWordHistory } = await import('./games/turing-terrain/src/rules');
      return { version: 1, validate: validWordHistory, empty: () => [], savedView: view => view };
    },
    screen: async () => {
      const table = await import('./games/turing-terrain/host');
      await table.prepareTerrainArt();
      return table.TerrainScreen as HostScreen;
    },
    viewKey: async () => (await import('./games/turing-terrain/host')).terrainViewKey,
    data: {
      'semantic-model': async () => {
        const response = await fetch('/api/turing-terrain/ready');
        if (!response.ok) throw new Error('Turing Terrain requires Gemma 3 4B on the game server. See tools/terrain/README.md.');
        const info = await response.json() as { revision: string };
        if (info.revision !== 'gemma3:4b') throw new Error('Gemma 3 4B is required.');
        return info.revision;
      },
    },
  },
  'peek-poker': {
    record: async () => {
      const { pokerRecordSchema, savedView } = await import('../../../games/peek-poker/src');
      return { version: 1, validate: (value: unknown): value is JsonValue => pokerRecordSchema.validate(value),
        empty: () => ({ bests: { rising: 0, steady: 0 } }), savedView: (view, state) => savedView(view as Parameters<typeof savedView>[0], state as Parameters<typeof savedView>[1]) };
    },
    finalHintTheme: THEMES['peek-poker'], finalScreen: true, data: {},
    screen: async () => (await import('../../../games/peek-poker/host')).ConsoleScreen,
    viewKey: async () => (await import('../../../games/peek-poker/host')).publicViewKey,
  },
  rabakz: {
    menuContinue: RABAKZ_CONTINUE,
    record: async () => {
      const { RECORD_VERSION, savedView, validRecord, emptyRecord } = await import('@kaki/game-rabakz');
      return { version: RECORD_VERSION, validate: (value: unknown): value is JsonValue => validRecord(value), empty: () => emptyRecord() as unknown as JsonValue,
        savedView: (view, state) => savedView(view as Parameters<typeof savedView>[0], state as Parameters<typeof savedView>[1]) };
    },
    finalHintTheme: THEMES.rabakz,
    finalScreen: true,
    viewKey: async () => { const { publicViewKey } = await import('@kaki/game-rabakz/host'); return view => publicViewKey(view as Parameters<typeof publicViewKey>[0]); },
    screen: async () => (await import('@kaki/game-rabakz/host')).RabakzScreen,
    data: {
      'categories.json': async () => (await import('@kaki/content-rabakz/session')).categories(),
      'selected-questions.json': async (context, settings, seed) => {
        const { rabakz, questionData } = await import('@kaki/game-rabakz');
        const checked = validateSettings(settingsSchema(rabakz, context), settings);
        if (!checked.ok) throw new Error('Invalid Rabakz settings');
        const { length, categories, difficulty } = checked.settings;
        const rng = createRng(seed);
        return questionData(await (await import('@kaki/content-rabakz/session')).questions({ count: length, categories: categories?.length ? categories : 'mixed', difficulty, region: 'mixed' }, () => nextFloat(rng), (await import('@kaki/game-rabakz')).validRecord(context.saved) ? (context.saved as unknown as { recent: string[] }).recent : []));
      },
    },
  },
};

export async function loadSoundDemo(): Promise<(cue: { kind: 'unlock' | 'correct' | 'wrong' } | { kind: 'answer'; seat: number }) => SoundCue> { return (await import('@kaki/game-rabakz/host')).scheduleCue; }
