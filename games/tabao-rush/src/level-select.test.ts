import { expect, it } from 'vitest';
import { BUTTON, checkPhoneFit, createTick, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { deepFreeze } from '@kaki/sim-core';
import { createLevelSelect, levelBackRequested, moveHighlight, selectionLevels, roundAfterSelection } from './level-select';
import { placeController } from '../../../packages/controller-kit/src/private-panel';
import { controlContentFits } from '../../../packages/platform/src/game/private-placement';
import { ARENAS, LEVELS } from './levels/catalogue';
import { emptyProgress, readProgress, saveProgress } from './level-progress';
import { startRound } from './rules/tutorial';
import type { TabaoState } from './rules/state';
import { readFileSync, existsSync } from 'node:fs';
import type { AssetManifest } from '../../../tools/assets/manifest';

const game = createLevelSelect(), players = makePlayers(2, false);
const leader = players[0]?.id ?? '', other = players[1]?.id ?? '';
function init() { return game.init(808, players, {}, EMPTY_SETUP); }
function step(state: TabaoState, x = 0, y = 0, button?: number, actor = leader, currentLeader = leader) {
  return game.step(deepFreeze(state), createTick({ leader: currentLeader, frames: new Map([[actor, {
    axes: [x, y, 0, 0], held: button === undefined ? 0 : 1 << button, pressed: button === undefined ? 0 : 1 << button, released: 0, seq: 0, age: 0,
  }]]) }), STEP_MS);
}
it('TR-036 carries the later-shift hint choice through level selection and tutorial reset', () => {
  for (const stationHints of [true, false]) {
    const state = game.init(808, players, {stationHints}, {...EMPTY_SETUP, firstInRoom:true});
    const chosen = step(step(state,1),0,0,BUTTON.FACE_RIGHT);
    const view = game.publicView(startRound(chosen)) as {stationHints?:boolean};
    expect(view.stationHints ?? false).toBe(stationHints);
  }
});
it('TR-054 option A wraps exactly as the 4 × 2 board, with dominant axes and a dead zone', () => {
  expect(moveHighlight(0, -1, 0)).toBe(7); expect(moveHighlight(7, 1, 0)).toBe(0);
  expect(moveHighlight(3, 1, 0)).toBe(4); expect(moveHighlight(0, 0, -1)).toBe(4);
  expect(moveHighlight(6, 0, 1)).toBe(2); expect(moveHighlight(3, .3, -.4)).toBe(3);
  expect(moveHighlight(0, .9, .6)).toBe(1); expect(moveHighlight(0, .6, -.9)).toBe(4);
});
it('TR-054 moves once per stick deflection; holding does not race across cards', () => {
  let state = step(init(), 1); expect(state.selection?.index).toBe(1);
  for (let tick = 0; tick < 120; tick++) state = step(state, 1);
  expect(state.selection?.index).toBe(1);
  state = step(step(state), 1); expect(state.selection?.index).toBe(2);
  state = step(state, 0, 1); expect(state.selection?.index).toBe(6);
});
it.each(LEVELS)('TR-054 Circle starts $id using the selected level; Cross requests setup', level => {
  const state = init();
  if (!state.selection) throw new Error('Missing selection');
  const selected = { ...state, selection: { ...state.selection, index: LEVELS.indexOf(level) } };
  const chosen = step(selected, 0, 0, BUTTON.FACE_RIGHT);
  expect(chosen.phase).toBe('pick'); expect(chosen.roundLevelId).toBe(level.id); expect(chosen.level.id).toBe(level.id);
  expect(startRound(chosen).level.id).toBe(level.id);
  const back = step(selected, 0, 0, BUTTON.FACE_BOTTOM);
  expect(levelBackRequested(game.publicView(back))).toBe(true); expect(game.isOver(back)).toBe(false);
});
it('TR-054 either connected player can navigate and confirm, including concurrent deflections', () => {
  expect(step(init(), 1, 0, BUTTON.FACE_RIGHT, other).phase).toBe('pick');
  expect(step(init(), 1, 0, BUTTON.FACE_BOTTOM, other).phase).toBe('level-back');
  expect(step(init(), 1, 0, undefined, other).selection?.index).toBe(1);
  const frames = new Map([other, leader].map(actor => [actor, { held:0,pressed:0,released:0,axes:[1,0,0,0],age:0,seq:0 }] as const));
  const both = game.step(init(), createTick({ frames }), STEP_MS);
  expect(both.selection?.index).toBe(2);
  expect(game.step(both, createTick({frames}), STEP_MS).selection?.index).toBe(2);
  expect(game.step(init(), createTick({frames, disconnected:[other]}), STEP_MS).selection?.index).toBe(1);
  expect(step(init(), 0, 0, BUTTON.FACE_RIGHT, 'stranger').phase).toBe('level-select');
  const layout = game.controllerLayout(both, other);
  expect(layout.controls.filter(c => c.kind === 'button' || c.kind === 'stick').every(c => !c.audience || c.audience === 'everyone')).toBe(true);
  expect(game.privateView(both, other)).toBeNull();
  expect(checkPhoneFit(layout, null)).toEqual([]);
});
it('TR-054 DATA-002 saves completed best stars, never lowers them, and retains progress across tutorial reset', () => {
  const id = LEVELS[0]?.id ?? '';
  const best = { ...emptyProgress(), [id]: 3 };
  const state = { ...startRound(init()), progress: best };
  expect(saveProgress(state)).toEqual(best);
  const completed = { ...state, tick: state.endTick, kitchens: [{ id: 'coop', score: 400, thresholds: [200,400,600] }] } as unknown as TabaoState;
  expect(saveProgress(completed)).toEqual(best);
  expect(saveProgress({ ...completed, progress: emptyProgress() })).toMatchObject({ [id]: 2 });
  expect(startRound({ ...state, phase: 'tutorial', tutorial: { step: 3 } }).progress).toEqual(best);
});
it('TR-054 thumbnails are packed in the manifest for all eight levels at both details', () => {
  const manifest = JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json', import.meta.url), 'utf8')) as AssetManifest;
  for (const level of LEVELS) {
    const preview = manifest.atlases.find(a => a.id === `level-preview-${level.id}`);
    expect(preview?.full).toMatchObject({ width: 416, height: 234, gpuBytes: 416*234*4 });
    expect(preview?.half).toMatchObject({ width: 208, height: 117 });
    for (const detail of ['full','half'] as const) expect(existsSync(new URL(`../../../assets/dist/${preview?.[detail].file ?? ''}`, import.meta.url))).toBe(true);
    expect(manifest.rounds['tabao-rush-level-select']?.atlases).toContain(preview?.id);
  }
});

it('DATA-002 catalogue changes preserve known stars and initialise new levels', () => {
  const id = LEVELS[0]?.id ?? '';
  const progress = readProgress({ [id]: 3, removed: 99 });
  expect(progress[id]).toBe(3);
  expect(progress.removed).toBeUndefined();
  expect(Object.keys(progress)).toHaveLength(LEVELS.length);
  expect(progress[LEVELS[1]?.id ?? '']).toBe(0);
});


it('TR-054 leader placement fits all eight levels in both orientations without scaling', () => {
  const state = init();
  if (!state.selection) throw Error('Missing selection');
  for (const [width,height] of [[844,390],[844,369],[750,369],[667,354]] as const) for (const [index,level] of LEVELS.entries()) {
    const layout = game.controllerLayout({...state,selection:{...state.selection,index}},leader);
    expect(layout.controls.find(c => c.id === 'header-heading')).toMatchObject({text:'Choose a level'});
    expect(layout.controls.find(c => c.id === 'choose-title')).toMatchObject({tone:'title',text:`Watch the TV.\n${String(index+1)}. ${level.name}`});
    const placed = placeController(layout,null,{width,height:height-68},true,{}, {width:Math.max(844,width),height});
    for (const part of placed.parts) if (part.control.kind === 'button') expect(part.width).toBe(110);
    expect(placed.fits).toBe(true);
    expect(controlContentFits(placed.parts,placed.gap)).toBe(true);
  }
});

it.each(ARENAS)('TR-052 TR-058 TR-055 starts $id from the TV with uneven teams and no tutorial', arena => {
  const people = makePlayers(4, false).map((p, i) => ({ ...p, team: i < 3 ? 0 as const : 1 as const }));
  const selector = createLevelSelect(arena.id);
  const state = selector.init(808, people, {}, { ...EMPTY_SETUP, teams: true, firstInRoom: true });
  expect(selectionLevels(state.versus)).toEqual(ARENAS);
  expect(selector.publicView(state)).toMatchObject({ levelSelect: { teams: true, index: ARENAS.indexOf(arena) } });
  expect(selector.controllerLayout(state, people[0]?.id ?? '').controls).toContainEqual(expect.objectContaining({ id: 'choose-title', text: `Watch the TV.\n${String(ARENAS.indexOf(arena) + 1)}. ${arena.name}` }));
  const chosen = step(state, 0, 0, BUTTON.FACE_RIGHT, people[0]?.id, people[0]?.id);
  expect(chosen).toMatchObject({ phase: 'pick', versus: true, roundLevelId: arena.id });
  expect(chosen.players.map(p => p.team)).toEqual([0, 0, 0, 1]);
  expect(chosen.tutorial).toBeUndefined();
  expect(roundAfterSelection(selector.publicView(chosen))).not.toBeNull();
  expect(step(state, -1).selection?.index).toBe((ARENAS.indexOf(arena) + 2) % 3);
  expect(levelBackRequested(selector.publicView(step(state, 0, 0, BUTTON.FACE_BOTTOM)))).toBe(true);
});
it('TR-055 co-op keeps its catalogue and first-room tutorial', () => {
  const state = game.init(808, players, {}, { ...EMPTY_SETUP, firstInRoom: true });
  expect(selectionLevels(state.versus)).toEqual(LEVELS);
  const chosen = step(state, 0, 0, BUTTON.FACE_RIGHT);
  expect(chosen.versus).toBeUndefined(); expect(chosen.tutorial).toBeDefined();
});
it('TR-052 all arenas have baked background atlases and files', () => {
  const manifest = JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json', import.meta.url), 'utf8')) as AssetManifest;
  for (const arena of ARENAS) {
    const record = manifest.levelBackgrounds?.[arena.id];
    expect(record).toBeDefined();
    const atlas = manifest.atlases.find(a => a.set === record?.set);
    expect(atlas).toBeDefined();
    for (const detail of ['full', 'half'] as const) expect(existsSync(new URL(`../../../assets/dist/${atlas?.[detail].file ?? ''}`, import.meta.url))).toBe(true);
  }
});
