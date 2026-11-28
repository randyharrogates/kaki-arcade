import { describe, expect, it } from 'vitest';
import { layoutFor, phoneLayout } from '@kaki/platform/layout';
import { placeController } from '../../../../packages/controller-kit/src/private-panel';
import { textHeight, optionLabelStep, optionColumns } from '@kaki/platform/private-placement';
import { twin } from '../../../../packages/platform/src/session/testing.fixture';
import { QUESTION_DATA, questionData, rabakz } from '../index';
import type { Question, State } from '../index';
import { controllerLayout, privateView } from './views';

const bank: Question[] = Array.from({ length: 10 }, (_, i) => ({
  id: String(i), prompt: 'Which option?', options: ['Right', 'Wrong one', 'Wrong two', 'Wrong three'],
  correct: 0, category: 'General', difficulty: 'easy', type: 'multiple-choice', region: 'general',
}));
const options = { game: rabakz, seed: 42, settings: { length: 10, difficulty: 'mixed' } as const,
  context: { data: { 'categories.json': { budgetBytes: 0, categories: [{ id: 'general', title: 'General', region: 'general', plain: { easy: 50, medium: 50, hard: 50 }, pictures: { easy: 0, medium: 0, hard: 0 }, bytes: 0, largestPicture: 0 }] }, [QUESTION_DATA]: questionData(bank) } } };
function own(state: State, pick: number | null): State {
  return { ...state, wrong: pick !== null && pick !== state.questions[state.round]?.correct ? [pick] : [], players: state.players.map((p, i) => i ? p : { ...p, pick, answers: pick === null ? [] : [pick] }) };
}
describe.each([1, 2, 8])('RZ-003 / RZ-005 phones, %i players', count => {
  it('shows shapes and option text, own lock-out, waiting, reveal and leader-only skip', () => {
    const t = twin({ ...options, players: count, teams: false });
    const state = t.match.state, id = t.players[0]?.id ?? '';
    const answer = controllerLayout(state, id).controls.find(c => c.id === 'answer');
    expect(answer?.kind).toBe('options');
    if (answer?.kind !== 'options') throw new Error('Missing answers');
    expect(answer.options.map(o => o.face)).toEqual(['face-bottom', 'face-right', 'face-left', 'face-top']);
    expect(answer.options.map(o => o.label)).toEqual(state.questions[0]?.options);
    expect(layoutFor(controllerLayout(state, id), true).controls.map(c => c.id)).toContain('skip');
    expect(layoutFor(controllerLayout(state, id), false).controls.map(c => c.id)).not.toContain('skip');
    const wrong = ((state.questions[0]?.correct ?? 0) + 1) % 4;
    const locked = own(state, wrong);
    expect(JSON.stringify(privateView(locked, id))).toContain('Locked out');
    expect(JSON.stringify(privateView(locked, id))).toContain('Wait until everyone');
    expect(JSON.stringify(privateView(locked, id))).not.toContain('Watch the TV for the reveal');
    const otherPhone = controllerLayout({ ...state, wrong: [wrong] }, id).controls.find(c => c.id === 'answer');
    expect(otherPhone?.kind === 'options' && otherPhone.options[wrong]?.state).toBe('disabled');
    const ownOptions = controllerLayout(locked, id).controls.find(c => c.id === 'answer');
    expect(ownOptions?.kind === 'options' && ownOptions.options.filter(o => o.confirmed).map(o => o.id)).toEqual([String(wrong)]);
    for (const other of t.players.slice(1)) {
      const otherOptions = controllerLayout(locked, other.id).controls.find(c => c.id === 'answer');
      expect(otherOptions?.kind === 'options' && otherOptions.options.some(o => o.confirmed)).toBe(false);
    }
    expect(JSON.stringify(controllerLayout(locked, id))).toContain('disabled');
    expect(controllerLayout(own(locked, null), id)).toEqual(controllerLayout(state, id));
    const correct = own(state, state.questions[0]?.correct ?? 0);
    expect(JSON.stringify(privateView(correct, id))).toContain('Locked in');
    for (const phase of ['final', 'reveal', 'scoreboard', 'over'] as const) {
      const view = privateView({ ...correct, phase }, id);
      expect(view).not.toBeNull();
      if (phase === 'reveal') {
        expect(JSON.stringify(view)).toContain('Right');
        expect(JSON.stringify(view)).toContain('Points');
        expect(view?.blocks[0]).toMatchObject({text:'Right',tone:'title'});
        expect(view?.blocks[1]).toMatchObject({label:'Points'});
        expect(view?.blocks[2]?.kind === 'text' && view.blocks[2].text).toContain('Streak');
        expect(view?.blocks[3]?.kind === 'text' && view.blocks[3].text).toContain('Score');
      }
      expect(controllerLayout({ ...correct, phase }, id).controls.some(c => c.id === 'answer')).toBe(false);
    }
    expect(JSON.stringify(privateView({ ...locked, phase: 'reveal' }, id))).toContain('Wrong');
    expect(JSON.stringify(privateView({ ...state, players: state.players.map(p => ({ ...p, eligible: false })) }, id))).toContain('You join at the next question');
  });
  it('does not disclose other players’ choices in any phase', () => {
    const t = twin({ ...options, players: count, teams: count >= 5 });
    const state = t.match.state, id = t.players[0]?.id ?? '';
    for (const phase of ['question', 'final', 'reveal', 'scoreboard', 'over'] as const) {
      const original = { ...state, phase };
      const changed = { ...original, players: original.players.map((p, i) => i ? { ...p, pick: 2, answers: [2] } : p) };
      expect(controllerLayout(changed, id)).toEqual(controllerLayout(original, id));
      expect(privateView(changed, id)).toEqual(privateView(original, id));
    }
  });
  it('sends one layout per phone while stable and resynchronises on control events', () => {
    const t = twin({ ...options, players: count, teams: count >= 5 });
    const settle = () => { for (let i = 0; i < 30; i++) t.step(); };
    settle();
    expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(count);
    t.session.pause('seat-1');
    expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(2 * count);
    t.session.advance(20000);
    t.session.resume('seat-1');
    expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(3 * count);
    const before = t.transport.sent.filter(s => s.type === 'layout').length;
    settle();
    expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(before);
    const right = t.match.state.questions[0]?.correct ?? 0;
    t.tap(t.players[0]?.id ?? '', 'answer', String((right + 1) % 4)); t.step();
    const locked = t.transport.sent.filter(s => s.type === 'layout').length;
    expect(locked).toBe(before + count);
    if (count > 1) {
      settle(); expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(locked);
      for (const p of t.players.slice(1)) t.tap(p.id, 'answer', String((right + 2) % 4));
      t.step(); settle();
      const unlocked = t.transport.sent.filter(s => s.type === 'layout').length;
      expect(unlocked).toBe(locked + count);
      settle(); expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(unlocked);
      t.tap(t.players[0]?.id ?? '', 'answer', String(right)); t.step();
    }
    settle();
    const revealed = t.transport.sent.filter(s => s.type === 'layout').length;
    settle(); expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(revealed);
    for (let i = 0; i < 1500 && t.session.state?.round === 0; i++) t.step();
    expect(t.session.state?.round).toBe(1);
    const nextQuestion = t.transport.sent.filter(s => s.type === 'layout').length;
    settle();
    expect(t.transport.sent.filter(s => s.type === 'layout')).toHaveLength(nextQuestion);
    for (const p of t.players) {
      const latest = t.transport.lastLayout.get(`c${String(p.seat)}`);
      expect(latest?.controls.find(c => c.kind === 'timer')).toMatchObject({ remainingMs: 20000 });
      const layouts = t.transport.sent.filter(s => s.type === 'layout' && s.connection === `c${String(p.seat)}`);
      for (let i = 1; i < layouts.length; i++) expect(layouts[i]?.value).not.toEqual(layouts[i - 1]?.value);
    }
  });
});
const longOptions = [
  'Another long reply with forty characters',
  'These words fill the last lengthy option',
  'A lovely hot bowl of noodles with prawns',
  'The top place to meet friends for dinner',
];
for (const [width, height] of [[667,375], [844,390], [390,844]] as const) for (const leader of [true,false]) {
  it(`RZ-003 four 40-character options fit real ${String(width)} ${leader ? 'leader' : 'guest'} placement`, () => {
    const t = twin({ ...options, players: 2 });
    const state = { ...t.match.state, questions: t.match.state.questions.map(q => ({ ...q, options: longOptions })) };
    const id = t.players[0]?.id ?? '';
    // Shipped play area (667 × 307 is the smaller supported content box).
    const area = { width, height: height - 68 };
    const placed = placeController(controllerLayout(state,id),privateView(state,id),area,leader,{}, {width,height});
    expect(placed.fits).toBe(true);
    const answer = placed.parts.find(p => p.control.id === 'answer');
    if (!answer) throw new Error('Missing answer placement');
    const answerOptions = answer.control.kind === 'options' ? answer.control.options : [];
    const columns = optionColumns(answerOptions,answer.width,answer.height,placed.gap);
    const rows = Math.ceil(answerOptions.length / columns);
    const box = {width:(answer.width-(columns-1)*placed.gap)/columns,height:(answer.height-(rows-1)*placed.gap)/rows};
    expect(placed.required.width).toBeLessThanOrEqual(area.width);
    expect(placed.required.height).toBeLessThanOrEqual(area.height);
    expect(box.width).toBeGreaterThanOrEqual(89);
    expect(box.height).toBeGreaterThanOrEqual(68);
    expect(optionLabelStep('Short',box.width,box.height,true)).toBeGreaterThanOrEqual(21);
    for (const label of longOptions) {
      expect(label.length).toBeGreaterThanOrEqual(38);
      expect(label.length).toBeLessThanOrEqual(40);
      expect(optionLabelStep(label,box.width,box.height,true)).not.toBeNull();
      expect(textHeight(label,21,box.width-12-34,true)).toBeLessThanOrEqual(Math.ceil(3*21*1.3));
    }
    expect(placed.parts.some(p => p.control.id === 'skip')).toBe(leader);
    const skip = placed.parts.find(p => p.control.id === 'skip');
    if (skip && width > height) {
      expect(skip.left-answer.left-answer.width).toBeGreaterThanOrEqual(13);
      expect(skip.left+skip.width).toBe(width-placed.margin);
      expect(skip.width).toBeGreaterThanOrEqual(89);
      expect(skip.height).toBeGreaterThanOrEqual(68);
    }
  });
}
it('RZ-005 leader tie-window layout and private view reveal no firstCorrect or winners', () => {
  const t = twin({ ...options, players: 2 });
  const state = t.match.state, id = t.players[0]?.id ?? '';
  const changed = {...state, firstCorrect: state.tick, winners: state.players.slice(1)};
  expect(layoutFor(controllerLayout(changed,id),true)).toEqual(layoutFor(controllerLayout(state,id),true));
  expect(privateView(changed,id)).toEqual(privateView(state,id));
});
it('RZ-005 skipped reveal has no invented pick; scoreboard and end show shared placing and total', () => {
  const t = twin({ ...options, players: 2 });
  const state = t.match.state, id = t.players[0]?.id ?? '';
  t.tap(id, 'skip', 'skip'); t.step();
  const reveal = privateView(t.match.state,id);
  expect(reveal?.blocks[0]).toMatchObject({text:'Skipped'});
  expect(reveal?.blocks).toHaveLength(4);
  for (const phase of ['scoreboard','over'] as const) {
    const scored = {...state,phase,players:state.players.map((p,i) => ({...p,score:i ? 800 : 700}))};
    expect(privateView(scored,id)?.blocks).toEqual([{kind:'stat',label:'Place',value:'2nd'},{kind:'stat',label:'Score',value:700}]);
  }
});
it('RZ-005 status remains at least as large as every secondary line at both phone sizes', () => {
  const t = twin({ ...options, players: 2 });
  const state = t.match.state, id = t.players[0]?.id ?? '';
  for (const [width,height] of [[667,375],[844,390]] as const) {
    for (const phase of ['question','reveal'] as const) {
      const current = {...own(state,state.questions[0]?.correct ?? 0),phase};
      const placed = placeController(controllerLayout(current,id),privateView(current,id),
        {width,height:height-68},true,{}, {width,height});
      expect(placed.fits).toBe(true);
      const steps = placed.metrics?.steps ?? [];
      // The private question strip yields before the 110 px answer faces.
      expect(steps[0]).toBe(34);
      expect(steps.slice(1).every(step => step <= (steps[0] ?? 0))).toBe(true);
      if (phase === 'reveal') expect(steps.slice(0,4)).toEqual([34,34,21,21]);
    }
  }
});

it('RZ-005 keeps long-option locked statuses in a fitting private strip', () => {
  const t = twin({ ...options, players: 2 });
  for (const lastOption of ['The top place to meet friends for dinner', 'Cretaceous-Paleogene']) {
  const state = { ...t.match.state, questions: t.match.state.questions.map(q => ({ ...q, options: [
    'Musical Interface of Digital Instruments',
    'Another long reply with forty characters',
    'A lovely hot bowl of noodles with prawns',
    lastOption,
  ] })) };
  const id = t.players[0]?.id ?? '';
  for (const [width,height] of [[667,375],[740,360],[812,375],[844,390],[932,430]] as const) {
    const correct = state.questions[0]?.correct ?? 0;
    for (const [phase,pick,label] of [
      ['question',correct,'Locked in'], ['question',(correct+1)%4,'Locked out'],
      ['reveal',correct,'Right'], ['reveal',(correct+1)%4,'Wrong'], ['reveal',null,'No answer'],
    ] as const) {
      const current = {...own(state,pick),phase};
      const view = privateView(current,id);
      const placed = placeController(controllerLayout(current,id),view,
        {width,height:height-68},true,{}, {width,height});
      expect(view?.blocks[0]).toMatchObject({kind:'text',tone:'title',text:label});
      expect(placed.fits, `${lastOption}: ${String(width)} x ${String(height)} ${label}`).toBe(true);
      expect(placed.panel).not.toBeNull();
      if (width === 667 && phase === 'question') expect(placed.metrics?.widths).toHaveLength(3);
      expect(placed.metrics?.steps[0]).toBeGreaterThanOrEqual(21);
      if (placed.metrics?.widths) {
        expect(placed.panel.height).toBe((width === 740 || width === 812) && phase === 'question' ? 34 : 55);
        expect(placed.metrics.widths.reduce((sum,w) => sum+w,0)+2*placed.gap).toBeCloseTo(width-2*placed.margin);
        expect(placed.metrics.heights).toEqual(Array.from({length:3},() => placed.panel.height));
      }
    }
  }
  }
});

it('RZ-003 keeps the four short names at 34 in the shipped 844 guest cells', () => {
  const names = ['Christopher Walken','David Hasselhoff','Jerry Springer','Patrick Swayze'];
  const t = twin({ ...options,players:2 });
  const state = { ...t.match.state,questions:t.match.state.questions.map(q => ({ ...q,options:names })) };
  const id = t.players[0]?.id ?? '';
  const placed = placeController(controllerLayout(state,id),privateView(state,id),{ width:844,height:322 },false,{}, { width:844,height:390 });
  const answer = placed.parts.find(p => p.control.id === 'answer');
  if (!answer) throw new Error('Missing answers');
  expect(placed.fits).toBe(true);
  expect(answer).toMatchObject({ left:5,top:91,width:829,height:226 });
  expect(placed.gap).toBe(5);
  expect((answer.height-placed.gap)/2).toBeGreaterThanOrEqual(110);
  expect(names.map(label => optionLabelStep(label,(answer.width-placed.gap)/2,(answer.height-placed.gap)/2,true))).toEqual([34,34,34,34]);
});

// Exercise accepted inputs and pure rules transitions, rather than inventing reveal state.
describe('RZ-005 / RZ-007 reveal answer status', () => {
  const title = (state: State, id: string) => privateView(state, id)?.blocks[0];
  it('distinguishes a solo skip from the next question timing out', () => {
    const t = twin({ ...options, players: 1 });
    const id = t.players[0]?.id ?? '';
    t.tap(id, 'skip', 'skip'); t.step();
    expect(t.match.state.players[0]?.skipped).toBe(true);
    expect(title(t.match.state, id)).toMatchObject({ text: 'Skipped', tone: 'title' });
    for (let i = 0; i < 240; i++) t.step();
    expect(t.match.state.phase).toBe('question');
    expect(t.match.state.players[0]?.skipped).toBe(false);
    for (let i = 0; i < 1200; i++) t.step();
    expect(t.match.state.phase).toBe('reveal');
    expect(title(t.match.state, id)).toMatchObject({ text: 'No answer', tone: 'title' });
    expect(t.match.state.players[0]?.gained).toBe(0);
  });
  it('shows No answer for an idle opponent and preserves Right and Wrong', () => {
    const t = twin({ ...options, players: 3 });
    const [winner, wrong, idle] = t.players.map(p => p.id);
    if (!winner || !wrong || !idle) throw new Error('Missing players');
    const correct = t.match.state.questions[0]?.correct ?? 0;
    t.tap(wrong, 'answer', String((correct + 1) % 4));
    t.tap(winner, 'answer', String(correct)); t.step();
    for (let i = 0; i < 16; i++) t.step();
    expect(t.match.state.phase).toBe('reveal');
    expect(title(t.match.state, winner)).toMatchObject({ text: 'Right' });
    expect(title(t.match.state, wrong)).toMatchObject({ text: 'Wrong' });
    expect(title(t.match.state, idle)).toMatchObject({ text: 'No answer' });
    const choices = t.match.state.questions[0]?.options;
    if (!choices) throw Error('Missing reveal options');
    expect(privateView(t.match.state, winner)?.blocks.at(-1)).toMatchObject({ text: 'Your answer: ' + String(choices[correct]) });
    expect(privateView(t.match.state, wrong)?.blocks.at(-1)).toMatchObject({ text: 'Your answer: ' + String(choices[(correct + 1) % 4]) });
    expect(privateView(t.match.state, idle)?.blocks.some(block => block.kind === 'text' && block.text.startsWith('Your answer:'))).toBe(false);
    expect(t.match.state.players.map(p => p.gained)).toEqual([100, 0, 0]);
  });
  it('attributes a multiplayer skip only to the leader who pressed it', () => {
    const t = twin({ ...options, players: 2 });
    const [leader, guest] = t.players.map(p => p.id);
    if (!leader || !guest) throw new Error('Missing players');
    t.tap(guest, 'skip', 'skip'); t.step();
    expect(t.match.state.phase).toBe('question');
    t.tap(leader, 'skip', 'skip'); t.step();
    expect(title(t.match.state, leader)).toMatchObject({ text: 'Skipped' });
    expect(title(t.match.state, guest)).toMatchObject({ text: 'No answer' });
    expect(privateView(t.match.state, leader)?.blocks.some(block => block.kind === 'text' && block.text.startsWith('Your answer:'))).toBe(false);
    expect(privateView(t.match.state, guest)?.blocks.some(block => block.kind === 'text' && block.text.startsWith('Your answer:'))).toBe(false);
  });
});

it('RZ-032 PLAT-022 Continue has words and no shape', () => {
  const state = twin({ ...options, players:3 }).match.state;
  const control = controllerLayout({ ...state, phase:'scoreboard' },state.players[0]?.info.id ?? '').controls[0];
  expect(control).toMatchObject({ kind:'options',options:[{ id:'next',label:'Continue' }] });
  expect(control?.kind === 'options' && control.options[0]).not.toHaveProperty('face');
});

it('RZ-016 places teams by team totals and marks free-for-all ties', () => {
  const initial = twin({ ...options, players:3 }).match.state;
  const players = initial.players.map((p,i) => ({ ...p,score:i === 0 ? 100 : 0,info:{ ...p.info,team:i === 2 ? 1 as const : 0 as const } }));
  const state: State = { ...initial,phase:'scoreboard',players,teams:true,teamScores:[100,200] };
  const places = (s:State) => s.players.map(p => privateView(s,p.info.id)?.blocks.find(b => b.kind === 'stat' && b.label === 'Place'));
  expect(places(state)).toEqual([
    {kind:'stat',label:'Place',value:'2nd'},
    {kind:'stat',label:'Place',value:'2nd'},
    {kind:'stat',label:'Place',value:'1st'},
  ]);
  expect(privateView({...state,teamScores:[100,100]},players[0]?.info.id ?? '')?.revision).not.toBe(privateView(state,players[0]?.info.id ?? '')?.revision);
  const ffa = {...state,teams:false};
  const untied = {...ffa,players:players.map((p,i) => ({...p,score:i === 2 ? -1 : p.score}))};
  expect(privateView(ffa,players[1]?.info.id ?? '')?.revision).not.toBe(privateView(untied,players[1]?.info.id ?? '')?.revision);
  expect(places({...state,teams:false}).map(b => b?.kind === 'stat' && b.value)).toEqual(['1st','=2nd','=2nd']);
  expect(places({...state,teamScores:[100,100]}).map(b => b?.kind === 'stat' && b.value)).toEqual(['=1st','=1st','=1st']);
  for (const phase of ['scoreboard','over'] as const) {
    for (const [i,player] of players.entries()) {
      expect(privateView({...state,phase},player.info.id)?.blocks).toEqual([
        {kind:'stat',label:'Place',value:i === 2 ? '1st' : '2nd'},
        {kind:'text',tone:'body',text:i === 2 ? 'Blue team' : 'Red team'},
        {kind:'stat',label:'Team score',value:i === 2 ? 200 : 100},
        phase === 'over' ? {kind:'stat',label:'Score',value:player.score} : {kind:'text',tone:'note',text:`Your points ${String(player.score)}`},
      ]);
    }
  }
});

it('RZ-031 labels the locked-out number as the selected answer, not a count', () => {
  const initial = twin({ ...options, players:3 }).match.state;
  const correct = initial.questions[0]?.correct ?? 0;
  const wrong = (correct+1)%4;
  const state = own({...initial,questions:initial.questions.map(q => ({...q,options:q.options.map((label,i) => i === wrong ? '4' : label)}))},wrong);
  const blocks = privateView(state,state.players[0]?.info.id ?? '')?.blocks;
  expect(blocks).toContainEqual({kind:'text',text:'Your answer: 4',tone:'note'});
  expect(blocks).not.toContainEqual({kind:'text',text:'4',tone:'note'});
});

it('RZ-016 gives a teamless player No team and no individual place', () => {
  const initial = twin({ ...options, players:3 }).match.state;
  const players = initial.players.map(p => ({...p,joinedMidGame:true,info:{id:p.info.id,name:p.info.name,seat:p.info.seat,colour:p.info.colour}}));
  for (const phase of ['scoreboard','over'] as const) {
    expect(privateView({...initial,players,teams:true,phase},players[0]?.info.id ?? '')?.blocks).toEqual([
      {kind:'text',tone:'body',text:'No team'},
      {kind:'stat',label:'Score',value:0},
    ]);
  }
});


describe.each(['scoreboard', 'over'] as const)('RZ-016 / PLAT-022 %s score revisions', phase => {
  it('redraws team totals and own points even when placing stays the same', () => {
    const initial = twin({ ...options, players: 3 }).match.state;
    const state: State = { ...initial, phase, teams: true, teamScores: [100, 200],
      players: initial.players.map((p, i) => ({ ...p, score: i === 0 ? 100 : 0,
        info: { ...p.info, team: i === 2 ? 1 : 0 } })),
    };
    for (const player of state.players.slice(0, 2)) {
      const view = privateView(state, player.info.id);
      expect(view?.blocks).toContainEqual({ kind: 'stat', label: 'Team score', value: 100 });
      expect(view?.blocks).toContainEqual(phase === 'over' ? { kind: 'stat', label: 'Score', value: player.score } : { kind: 'text', tone: 'note', text: `Your points ${String(player.score)}` });
      const changed = privateView({ ...state, teamScores: [150, 200] }, player.info.id);
      expect(changed?.blocks[0]).toEqual(view?.blocks[0]);
      expect(changed?.revision).not.toBe(view?.revision);
      const ownPoints = { ...state, players: state.players.map(p => p === player ? { ...p, score: p.score + 50 } : p) };
      expect(privateView(ownPoints, player.info.id)?.revision).not.toBe(view?.revision);
      expect(privateView({ ...state, tick: state.tick + 1 }, player.info.id)).toEqual(view);
    }
    for (const player of state.players) {
      expect(privateView({ ...state, teamScores: [100, 100] }, player.info.id)?.blocks[0])
        .toEqual({ kind: 'stat', label: 'Place', value: '=1st' });
    }
  });
  it.each([false, true])('redraws own score for solo or No team (teams=%s)', teams => {
    const initial = twin({ ...options, players: 1 }).match.state;
    const state = { ...initial, phase, teams };
    const id = state.players[0]?.info.id ?? '';
    const view = privateView(state, id);
    expect(view?.blocks).toEqual([
      ...(teams ? [{ kind: 'text', tone: 'body', text: 'No team' }] : [{ kind: 'stat', label: 'Place', value: '1st' }]),
      { kind: 'stat', label: 'Score', value: 0 },
    ]);
    const changed = privateView({ ...state, players: state.players.map(p => ({ ...p, score: 100 })) }, id);
    expect(changed?.blocks).toContainEqual({ kind: 'stat', label: 'Score', value: 100 });
    expect(changed?.revision).not.toBe(view?.revision);
  });
});

it('RZ-002 withholds attribution until the answer reveal', () => {
  const state = twin({ ...options, players: 1 }).match.state;
  const questions = state.questions.map(q => ({ ...q, type: 'picture' as const, picture: {
    file: 'view.jpg', alt: 'A tower', credit: 'Getfunky Paris', licence: 'CC BY 4.0', sourceUrl: 'https://example.org', bytes: 100,
  } }));
  expect(rabakz.publicView({ ...state, questions }).question?.picture).toEqual({ file: 'view.jpg', alt: 'A tower' });
  for (const phase of ['reveal', 'scoreboard', 'over'] as const) {
    expect(rabakz.publicView({ ...state, questions, phase }).question?.picture).toMatchObject({ credit: 'Getfunky Paris', licence: 'CC BY 4.0' });
  }
});

it.each([false, true])('RZ-012 PLAT-022 D-312 final Results supplies personal Score with the correct place (teams=%s)', teams => {
  const initial = twin({ ...options, players: 2 }).match.state;
  const state: State = { ...initial, phase: 'over', teams, teamScores: [60, 60],
    players: initial.players.map((p, i) => ({ ...p, score: 0, info: { ...p.info, team: i === 0 ? 0 : 1 } })) };
  for (const player of state.players) {
    const stats = privateView(state, player.info.id)?.blocks.flatMap(block => block.kind === 'stat' && (block.label === 'Place' || block.label === 'Score') ? [{ label: block.label, value: block.value }] : []);
    expect(stats).toEqual([{ label: 'Place', value: '=1st' }, { label: 'Score', value: 0 }]);
  }
});


it.each([
  { scores: [100, 100, 50, 0], labels: ['=1st', '=1st', '3rd', '4th'] },
  { scores: [100, 50, 50, 0], labels: ['1st', '=2nd', '=2nd', '4th'] },
  { scores: [100, 50, 25, 0], labels: ['1st', '2nd', '3rd', '4th'] },
])('RZ-016 phone final Place preserves tie formatting in both modes: $labels', ({ scores, labels }) => {
  const initial = twin({ ...options, players:4 }).match.state;
  const players = initial.players.map((p, i) => ({ ...p, score:scores[i] ?? 0, info:{ ...p.info, team:i as 0 | 1 | 2 | 3 } }));
  for (const teams of [false, true]) {
    const state: State = { ...initial, phase:'over', players, teams, teamScores:scores };
    expect(players.map(p => privateView(state,p.info.id)?.blocks.find(b => b.kind === 'stat' && b.label === 'Place'))).toEqual(
      labels.map(value => ({ kind:'stat', label:'Place', value })),
    );
  }
});

it('CTRL-001 D-454 ineligible question players retain a fitting standard controller', () => {
  const t = twin({ ...options, players: 2 });
  const state = { ...t.match.state, players: t.match.state.players.map(p => ({ ...p, eligible: false })) };
  const id = t.players[0]?.id ?? '';
  const raw = controllerLayout(state, id), view = privateView(state, id);
  expect(raw.privatePick).toBe(false);
  for (const leader of [false, true]) {
    const layout = phoneLayout(raw, { leader });
    expect(layout.controls.filter(c => c.kind === 'stick')).toHaveLength(1);
    expect(layout.controls.filter(c => c.kind === 'button')).toHaveLength(4);
    const placed = placeController(layout, view, { width: 667, height: 307 }, leader, {}, { width: 667, height: 375 });
    expect(placed.fits, JSON.stringify({ leader, placed })).toBe(true);
  }
});

it('CTRL-006 RZ-005 question feedback depends only on the visible lock state', () => {
  const t = twin({ ...options, players: 2 });
  const state = { ...own(t.match.state, 1), wrong: [] };
  const id = t.players[0]?.id ?? '';
  const changedSecret = { ...state, questions: state.questions.map(q => ({ ...q, correct: 1 })) };
  expect(controllerLayout(state, id).feedback).toBe('success');
  expect(controllerLayout(changedSecret, id).feedback).toBe('success');
  expect(controllerLayout({ ...state, wrong: [1] }, id).feedback).toBe('error');
});
