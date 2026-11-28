import type { TeamId } from '@kaki/platform';
import { isValidElement, toChildArray } from 'preact';
import type { ComponentChildren } from 'preact';
import { nextQuestionTimerDelay, applyClockCorrection, QuestionFrame, inlineStyle, revealTransition, animateBlockWipe, needsBlockWipe, blockMasks, layoutIdentity, successFrames, loadScreenFonts } from './Screen';
import * as ts from 'typescript';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { motionGeometry, blend, GHOST_OPACITY, contrastRatio, COLOUR_TOKENS, PLAYER_COLOURS, SEAT_NUMERAL, THEMES, tvType, space, lineHeight } from '@kaki/ui';
import { rabakz } from '../src/index';
import { advance, answer, LONG_OPTION, LONG_PROMPT, scenario, SCENARIOS } from './scenarios';
import { questionFit, SCREEN, revealOutcome, screenModel, screenScale, viewportStyle, textLines, fallbackMeasure, createFitCache } from './view-model';

function model(name: typeof SCENARIOS[number]) {
  const result = screenModel(rabakz.publicView(scenario(name)));
  if (!result) throw new Error('Expected question/reveal');
  return result;
}

describe('R-03 public screen model', () => {
  for (const name of SCENARIOS.filter(name => !name.startsWith('scoreboard') && !name.startsWith('podium'))) it(`RZ-003 RZ-031 ${name} uses a stepped real rule state`, () => {
    const m = model(name);
    expect(m.heading).toBe(name.startsWith('reveal-teams') ? 'Question 10 of 10' : (name === 'next-question' || name === 'perf-next-question') ? 'Question 2 of 10' : 'Question 1 of 10');
    expect(m.options.map(o => o.shape)).toEqual(['cross', 'circle', 'square', 'triangle']);
    expect(m.options).toHaveLength(4);
    expect(JSON.stringify(m)).not.toMatch(/firstCorrect|firstWorth|elapsed|fastest/iu);
    expect(m.players).toHaveLength(name === 'one-player' ? 1 : ['departed-winner', 'departed-during-reveal'].includes(name) ? 7 : 8);
    expect(m.fit.fits).toBe(true);
  });
  it('RZ-005 RZ-031 wrong options and lock-out have explicit symbols and words', () => {
    const m = model('wrong-marked');
    expect(m.options.filter(o => o.wrong)).toHaveLength(1);
    expect(m.players[0]?.status).toBe('Locked out');
    expect(m.players[0]?.lockedOut).toBe(true);
    expect(m.options.every(o => o.chosenBy.length === 0)).toBe(true);
    expect(model('some-answered').players[0]?.status).toBe('Thinking');
    let s = scenario('open');
    const wrong = ((s.questions[0]?.correct ?? 0) + 1) % 4;
    s = advance(s, s.players.map((_, i) => answer(s, i, wrong)));
    expect(screenModel(rabakz.publicView(s))?.players.every(p => p.status === 'Thinking')).toBe(true);
  });
  it.each(['open', 'one-player', 'question-teams-5-3'] as const)('RZ-005 counts participants and keeps the private tie window quiet in %s', name => {
    let state = scenario(name);
    const denominator = state.players.length;
    const count = () => screenModel(rabakz.publicView(state))?.answerCount;
    expect(count()).toBe(`0 / ${String(denominator)} answered`);
    const correct = state.questions[state.round]?.correct ?? 0;
    state = advance(state, [answer(state, 0, correct)]);
    expect(count()).toBe(`0 / ${String(denominator)} answered`);
    while (state.phase === 'question') state = advance(state);
    expect(count()).toBe(`${name === 'question-teams-5-3' ? '2' : '1'} / ${String(denominator)} answered`);
  });
  it('RZ-005 retries reopen the tally and waiting joiners sit out', () => {
    let state = scenario('open');
    const wrong = ((state.questions[0]?.correct ?? 0) + 1) % 4;
    state = advance(state, state.players.map((_, i) => answer(state, i, wrong)));
    expect(state.players.every(p => p.pick === null)).toBe(true);
    expect(screenModel(rabakz.publicView(state))?.answerCount).toBe('0 / 8 answered');
    state = rabakz.leave(state, state.players[1]?.info.id ?? '');
    state = rabakz.join(state, { id: 'new', name: 'New', seat: 2, colour: 'seat-2' });
    expect(screenModel(rabakz.publicView(state))?.answerCount).toBe('0 / 7 answered');
    state = advance(state, [answer(state, 0, (wrong + 1) % 4)]);
    expect(screenModel(rabakz.publicView(state))?.answerCount).toBe('1 / 7 answered');
  });
  it('RZ-006 names equals, one winner and nobody', () => {
    expect(model('reveal-one-winner').outcome).toBe('Mei got it');
    expect(model('reveal-tie').outcome).toBe('Mei and Ravi both got it');
    expect(model('reveal-tie').players.slice(0, 2).map(p => p.gained)).toEqual([100, 100]);
    expect(model('reveal-nobody').outcome).toBe('Nobody got it right');
    expect(model('reveal-nobody').options.filter(o => o.correct)).toHaveLength(1);
    expect(model('reveal-one-winner').options.find(o => o.correct)?.chosenBy.map(p => p.seat)).toEqual([1]);
  });
  it('RZ-006 a departed winner remains named; waiting joiners are separate', () => {
    let s = scenario('some-answered');
    s = rabakz.leave(s, s.players[0]?.info.id ?? '');
    while (s.phase === 'question') s = advance(s);
    expect(screenModel(rabakz.publicView(s))?.outcome).toBe('Mei got it');
    s = rabakz.join(scenario('some-answered'), { id: 'new', name: 'New', seat: 8, colour: 'seat-8' });
    expect(screenModel(rabakz.publicView(s))?.players.at(-1)?.status).toBe('Next question');
  });
  it('RZ-030 NFR-A11Y schema maxima fit all target sizes, including wide capitals', () => {
    const schema = readFileSync('content/rabakz/src/schema.ts', 'utf8');
    expect(schema).toContain('prompt: 120'); expect(schema).toContain('option: 40');
    expect(LONG_PROMPT).toHaveLength(120); expect(LONG_OPTION).toHaveLength(40);
    for (const teams of [false, true]) for (const picture of [false, true]) {
      for (const reveal of [false, true]) {
        const fit = questionFit(LONG_PROMPT, Array.from({ length: 4 }, () => LONG_OPTION), picture, reveal, fallbackMeasure, teams);
        expect(fit.fits).toBe(true);
        expect(fit.options.every(o => o.size === tvType.body)).toBe(true);
        for (const [width, height] of [[720, 405], [1280, 720], [1920, 1080], [3840, 2160]] as const) {
          const scale = screenScale(width, height);
          expect(fit.needed * scale).toBeLessThanOrEqual(fit.available * scale);
          expect(SCREEN.width * scale).toBeLessThanOrEqual(width);
          expect(SCREEN.height * scale).toBeLessThanOrEqual(height);
        }
      }
    }
    expect(model('open').options.every(o => o.size === tvType.title)).toBe(true);
  });
  it('RZ-003 two-option legacy content is refused, and other issue phases belong to their owners', () => {
    const view = rabakz.publicView(scenario('open'));
    if (!view.question) throw new Error('Missing question');
    expect(screenModel({ ...view, question: { ...view.question, options: ['True', 'False'] } })).toBeNull();
    for (const phase of ['over', 'scoreboard', 'final'] as const) expect(screenModel({ ...view, phase })).toBeNull();
  });
  it('RZ-005 RZ-006 public additions reveal no picks, answer or winners before reveal', () => {
    for (const name of ['open', 'some-answered', 'wrong-marked', 'locked-out'] as const) {
      const s = scenario(name);
      const v = rabakz.publicView(s);
      expect(v.correct).toBeNull(); expect(v.winners).toEqual([]);
      expect(v.players.every(p => p.pick === null && p.answers === null)).toBe(true);
      for (let salt = 0; salt < 8; salt++) {
        const scrambled = rabakz.scrambleSecrets?.(s, null, salt);
        if (!scrambled) throw new Error('Missing secrets hook');
        expect(rabakz.publicView(scrambled)).toEqual(v);
        expect(screenModel(rabakz.publicView(scrambled))).toEqual(screenModel(v));
      }
    }
  });
  it('RZ-003 has no runtime rules-state dependency or HTML sink', () => {
    const component = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
    const vm = readFileSync('games/rabakz/host/view-model.ts', 'utf8');
    expect(vm).toContain("import type { publicView }");
    expect(component).not.toMatch(/from ['"].*rules\/(?!signed)|innerHTML|dangerouslySetInnerHTML/iu);
    expect(vm).not.toMatch(/\bState\b|\.questions\b|\.elapsed\b|\.tick\b|\.firstCorrect\b/u);
    expect(component).toContain('clipPath'); expect(component).toContain('GHOST_OPACITY');
  });
});

it('NFR-A11Y every text/shape/seat pair clears large-text and graphical contrast', () => {
  const theme = THEMES.rabakz;
  for (const paint of [theme.background.colour, ...theme.background.treatment.paints]) {
    for (const ink of [theme.background.ink, theme.background.secondary]) expect(contrastRatio(ink, paint)).toBeGreaterThanOrEqual(3);
  }
  for (const paint of theme.panel.treatment.paints.flatMap(paint => [paint, blend(theme.panel.ink, GHOST_OPACITY, paint)])) {
    expect(contrastRatio(theme.panel.ink, paint)).toBeGreaterThanOrEqual(3);

  }
  for (const paint of theme.panel.treatment.paints.flatMap(paint => [paint, blend(theme.panel.ink, GHOST_OPACITY, paint)])) {
    for (const shape of model('reveal-nobody').options) expect(contrastRatio(shape.dimColour, paint)).toBeGreaterThanOrEqual(3);
  }
  for (const paint of theme.panel.treatment.paints) {
    for (const option of model('open').options) expect(contrastRatio(option.symbol.colour, paint)).toBeGreaterThanOrEqual(3);
  }
  for (const seat of PLAYER_COLOURS) {
    expect(contrastRatio(SEAT_NUMERAL, seat.colour)).toBeGreaterThanOrEqual(3);
    expect(COLOUR_TOKENS[seat.token]).toBe(seat.colour);
  }
});

it('RZ-030 CSS length boundary always supplies units to Preact', () => {
  for (const [width, height] of [[720, 405], [1280, 720], [1920, 1080], [3840, 2160]] as const) {
    for (const value of Object.values(viewportStyle(width, height))) expect(value).toMatch(/^\d+px$/u);
  }
  for (const name of SCENARIOS.filter(name => !name.startsWith('scoreboard') && !name.startsWith('podium'))) {
    const m = model(name);
    for (const value of [m.fit.fontSize, m.fit.promptHeight, ...m.options.map(o => o.fontSize)]) expect(value).toMatch(/^[\d.]+px$/u);
  }
  const component = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(component).not.toMatch(/(?:width|height|fontSize):\s*(?:\d|width\b|height\b|.*\.size\b)/u);
  expect(component).toContain('style={viewportStyle(width, height)}');
  expect(component).toContain('Record<string, string>');
  expect(component).not.toContain('style={{');
  expect(component).toContain('loadScreenFonts(document.fonts');
});
it('RZ-030 measurements decide stepping; CSS receives unbroken text', () => {
  const measured = (text: string, size: number) => text.length * size * 0.4;
  expect(textLines('Which shape has three sides?', 1810, 89, measured)).toHaveLength(1);
  expect(questionFit('Short prompt', ['Tokyo', 'Seoul', 'Hanoi', 'Bangkok'], false, false, measured).size).toBe(89);
  for (const picture of [false, true]) {
    const open = questionFit(LONG_PROMPT, [LONG_OPTION], picture, false);
    const reveal = questionFit(LONG_PROMPT, [LONG_OPTION], picture, true);
    expect(open.fontSize).toBe(reveal.fontSize);
    expect(open.promptHeight).toBe(reveal.promptHeight);
  }
  const component = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(component).toContain('{m.prompt}');
  expect(component).toContain('{option.text}');
  expect(component).toContain('⊘ Wrong');
});


it('RZ-030 picture boxes retain a readable golden media panel at every output size', () => {
  for (const teams of [false, true]) for (const name of ['picture', 'longest-text'] as const) {
    const view = rabakz.publicView(scenario(name));
    if (!view.question) throw new Error('Missing question');
    const fit = questionFit(view.question.prompt, view.question.options, true, false, fallbackMeasure, teams);
    const media = fit.boxes.media;
    expect(media.height).toBeGreaterThanOrEqual(name === 'picture' ? 377 : 144);
    expect(media.width / media.height).toBeCloseTo(1.618, 3);

    for (const [width, height] of [[720, 405], [1280, 720], [1920, 1080], [3840, 2160]] as const) {
      const scale = screenScale(width, height);
      expect(media.height * scale).toBeGreaterThanOrEqual((name === 'picture' ? 377 : 144) * scale);
      expect((media.x + media.width) * scale).toBeLessThan(width);
      expect(fit.boxes.options.y + fit.boxes.options.height).toBeLessThanOrEqual(fit.boxes.awards.y - 13);
      expect(fit.fits).toBe(true);
    }
  }
});
it('RZ-006 reveal boxes ignore winner count and preceding question state', () => {
  const reference = model('reveal-one-winner').fit.boxes;
  for (const name of ['reveal-tie', 'reveal-nobody'] as const) {
    expect(model(name).fit.boxes.options).toEqual(reference.options);
    expect(model(name).fit.boxes.awards).toEqual(reference.awards);
  }
  let state = scenario('wrong-marked');
  state = advance(state, [answer(state, 1, state.questions[0]?.correct ?? 0)]);
  while (state.phase === 'question') state = advance(state);
  expect(screenModel(rabakz.publicView(state))?.fit.boxes).toEqual(reference);
});
it('RZ-006 only positive question awards get a won label, preserving seat order and totals', () => {
  for (const name of ['reveal-one-winner', 'reveal-tie', 'reveal-nobody'] as const) {
    const players = model(name).players;
    expect(players.map(p => p.seat)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    for (const player of players) expect(player.wonLabel).toBe(player.gained > 0 ? `+${String(player.gained)}` : null);
    expect(players.every(p => typeof p.score === 'number')).toBe(true);
  }
});

it('RZ-006 a non-winner retains points earned in an earlier question without a zero award', () => {
  let state = scenario('reveal-one-winner');
  while (state.phase === 'reveal' || state.phase === 'final') state = advance(state);
  state = advance(state, [{ player: state.players[0]?.info.id ?? '', control: 'skip', revision: 0 }]);
  const player = screenModel(rabakz.publicView(state))?.players[0];
  expect(player?.score).toBe(100);
  expect(player?.gained).toBe(0);
  expect(player?.wonLabel).toBeNull();
});

it('RZ-005 answerer identity does not depend on the secret correct index', () => {
  const state = scenario('some-answered');
  const original = rabakz.publicView(state);
  const alternate = rabakz.scrambleSecrets?.(state, null, 2);
  if (!alternate) throw new Error('Missing secrets hook');
  expect(rabakz.publicView(alternate).players).toEqual(original.players);
  expect(screenModel(original)?.players[0]?.status).toBe('Thinking');
  expect(screenModel(rabakz.publicView(alternate))?.players[0]?.status).toBe('Thinking');
});
it('RZ-006 persistent option and seat render keys survive reveal', () => {
  let state = scenario('open');
  const before = screenModel(rabakz.publicView(state));
  state = advance(state, [answer(state, 0, state.questions[0]?.correct ?? 0)]);
  while (state.phase === 'question') state = advance(state);
  const after = screenModel(rabakz.publicView(state));
  expect(after?.options.map(o => o.index)).toEqual(before?.options.map(o => o.index));
  expect(after?.players.map(p => p.id)).toEqual(before?.players.map(p => p.id));
  expect(after?.fit.boxes).toEqual(before?.fit.boxes);
});
it('RZ-030 picture wrong/reveal reserve marks and retain their media box', () => {
  const before = model('picture');
  for (const name of ['picture-wrong', 'picture-reveal'] as const) {
    const m = model(name);
    expect(m.fit.boxes).toEqual(before.fit.boxes);
    expect(m.fit.marksHeight).toBe(before.fit.marksHeight);
    expect(m.fit.marksHeight).toBeGreaterThanOrEqual(2 * 34 * 1.3 + 8);
    expect(m.fit.optionHeight).toBeGreaterThan(55 + 34 * 1.3 + 8 + 16);
    expect(m.fit.fits).toBe(true);
  }
});
it('RZ-030 wide names, long outcome and departed winners fit the reserved strip', () => {
  for (const name of ['wide-names', 'longest-reveal', 'three-winners', 'departed-winner'] as const) {
    const m = model(name);
    const seatWidth = (SCREEN.innerWidth - 3 * 13) / 4 - 55 - 8;
    const row = Math.max(...m.players.map(p => textLines(p.name, seatWidth, 34).length * 34 * 1.3 + 34 * 1.3));
    const needed = 89 + 8 + row * 2 + 13;
    expect(needed).toBeLessThanOrEqual(m.fit.boxes.awards.height);
    expect(textLines(m.outcome, SCREEN.innerWidth, 34).length * 34 * 1.3).toBeLessThanOrEqual(89);
    expect(m.fit.fits).toBe(true);
  }
});

it('RZ-030 fallback measures CJK and emoji as full-width glyphs', () => {
  expect(fallbackMeasure('麗'.repeat(12), 34, 'body')).toBe(408);
  expect(fallbackMeasure('😀'.repeat(12), 34, 'body')).toBe(408);
});

it('RZ-030 every inline property rejects bare numeric lengths at compile time', () => {
  // @ts-expect-error Every property requires a CSS string, including grid rows.
  inlineStyle({ gridAutoRows: 34 });
  // @ts-expect-error Offsets have the same boundary as width and font size.
  inlineStyle({ marginLeft: 34 });
  // @ts-expect-error Gap cannot silently become a unitless value.
  inlineStyle({ gap: 13 });
  expect(inlineStyle({ gridAutoRows: '34px', marginLeft: '34px', gap: '13px' }).gap).toBe('13px');
});

it('RZ-030 picture maximum copy, eight wide names and three winners fit beside media at every viewport', () => {
  const before = model('longest-reveal');
  const fit = before.fit;
  expect(fit.boxes.media.height).toBe(144);
  expect(fit.size).toBeGreaterThanOrEqual(34);
  expect(fit.options.every(o => o.size === 34)).toBe(true);
  const open = screenModel({ ...rabakz.publicView(scenario('longest-reveal')), phase: 'question' });
  expect(open?.fit.boxes).toEqual(fit.boxes);
  expect(open?.fit.options).toEqual(fit.options);
  for (const [width, height] of [[720, 405], [1280, 720], [1920, 1080], [3840, 2160]] as const) {
    const scale = screenScale(width, height);
    expect(fit.boxes.media.height * scale).toBe(144 * scale);
    expect(fit.boxes.media.x + fit.boxes.media.width).toBeLessThan(fit.boxes.prompt.x);
    expect(fit.boxes.options.x).toBe(SCREEN.safe);
    expect(fit.boxes.prompt.y + fit.boxes.prompt.height).toBeLessThanOrEqual(fit.boxes.options.y);
    for (const box of Object.values(fit.boxes)) {
      expect((box.x + box.width) * scale).toBeLessThanOrEqual(width);
      expect((box.y + box.height) * scale).toBeLessThanOrEqual(height - 55 * scale);
    }
    for (const option of fit.options) {
      expect(option.lines.length * option.size * 1.3 + 55 + 5 + 2 * SCREEN.padding).toBeLessThanOrEqual(fit.optionHeight);
    }
    expect(fit.boxes.options.y + fit.boxes.options.height).toBeLessThan(fit.boxes.awards.y);
  }
});
it('RZ-030 preferred media uses a secondary-to-primary golden split and stays above 377px', () => {
  const fit = model('picture').fit;
  expect(fit.width / fit.boxes.media.width).toBeCloseTo(1.618, 3);
  expect(fit.boxes.options.y + fit.boxes.options.height + 13).toBe(fit.boxes.awards.y);
  expect(fit.boxes.media.height).toBeGreaterThanOrEqual(377);
  expect(fit.boxes.media.width / fit.boxes.media.height).toBeCloseTo(1.618, 3);
});
it('RZ-030 D-102 answers use the largest fitting step within one step of the prompt', () => {
  const before = model('open').fit;
  const after = model('reveal-one-winner').fit;
  expect(before.options.every(o => o.size === 55)).toBe(true);
  expect(before.boxes).toEqual(after.boxes);
  expect(before.options).toEqual(after.options);
  expect(before.optionHeight).toBeGreaterThan(55 * 1.3 + 55 + 24);
  expect(before.boxes.options.y + before.boxes.options.height + 13).toBe(before.boxes.awards.y);
  expect(model('longest-reveal').fit.options.every(o => o.size === 34)).toBe(true);
});
it('RZ-005 locked-out copy has one visible and accessible status', () => {
  expect(model('locked-out').players[0]?.status).toBe('Locked out');
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(source).not.toContain('Answered, locked out');
  expect(source).not.toContain("' ⊘ Locked out'");
  const teamPath = source.slice(source.indexOf('class="rz-team-player-status"'), source.indexOf('</section>)}</div>'));
  expect(teamPath).toContain('<Copy identity=');
  expect(teamPath).toContain("p.status === 'Locked out' ? '⊘ ' : p.status === 'Thinking' ? '••• ' : '→ '");
  expect(source).toContain("p.status === 'Locked out' ? '⊘ '");
});

it('RZ-005 every public field and visible seat field hides a correct answer until reveal', () => {
  const before = rabakz.publicView(scenario('open'));
  for (let seat = 0; seat < 8; seat++) {
    const state = scenario('open');
    const after = rabakz.publicView(advance(state, [answer(state, seat, state.questions[0]?.correct ?? 0)]));
    expect(after).toEqual(before);
    expect(screenModel(after)).toEqual(screenModel(before));
  }
  expect(screenModel(before)?.teams).toEqual([]); // The split Answered row is team-only (D-216).
});
it('RZ-030 fit cache measures once per question, measure and font epoch, independent of viewport', () => {
  const fit = createFitCache();
  const q = rabakz.publicView(scenario('open')).question;
  if (!q) throw new Error('Missing question');
  let calls = 0;
  const measure = (...args: Parameters<typeof fallbackMeasure>) => { calls++; return fallbackMeasure(...args); };
  const first = fit(q, 1920, 1080, measure, 0);
  const count = calls;
  expect(fit(q, 1280, 720, measure, 0)).toBe(first);
  expect(fit({ ...q }, 1920, 1080, measure, 0)).toBe(first);
  expect(calls).toBe(count);
  const alternateMeasure = (...args: Parameters<typeof fallbackMeasure>) => measure(...args);
  fit(q, 1920, 1080, alternateMeasure, 0);
  expect(calls).toBeGreaterThan(count);

  for (const [question, width, epoch] of [[q, 1280, 1], [{ ...q, id: 'another' }, 1280, 1]] as const) {
    const previous = calls;
    fit(question, width, 1080, measure, epoch);
    expect(calls).toBeGreaterThan(previous);
  }
});
it('RZ-006 departed winners retain numbered chooser markers before and during reveal', () => {
  for (const name of ['departed-winner', 'departed-during-reveal'] as const) {
    const m = model(name);
    expect(m.players.map(p => p.seat)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(m.options.find(o => o.correct)?.chosenBy.map(p => p.seat)).toEqual([1]);
  }
  expect(model('reveal-nobody').options.every(o => !o.success)).toBe(true);
});

it('RZ-030 layout demo fixtures change question identity and retain open question phases', () => {
  const plain = model('non-picture-question');
  const picture = model('picture-question');
  expect(plain.reveal).toBe(false);
  expect(picture.reveal).toBe(false);
  expect(plain.picture).toBe(false);
  expect(picture.picture).toBe(true);
  expect(plain.identity).not.toBe(picture.identity);
  expect(model('open').identity).not.toBe(model('longest-text').identity);
  expect(plain.fit.boxes).not.toEqual(picture.fit.boxes);
});

it('RZ-030 final-geometry animation keyframes never animate layout properties', () => {
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  const ast = ts.createSourceFile('Screen.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let arrays = 0;
  const visit = (node: ts.Node) => {
    if (ts.isArrayLiteralExpression(node)) {
      for (const frame of node.elements) if (ts.isObjectLiteralExpression(frame)) {
        arrays++;
        for (const property of frame.properties) if (ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property)) {
          expect(property.name.getText(ast).replace(/^['"]|['"]$/gu, '')).not.toMatch(/^(?:width|height|top|left|grid.*)$/iu);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  expect(arrays).toBeGreaterThan(10);
  expect(source).not.toMatch(/gridTemplateRows/u);
});
it('RZ-030 D-102 typical picture uses equally sized 55px prompt and answers', () => {
  const fit = model('picture').fit;
  expect(fit.size).toBe(55);
  expect(fit.options.every(option => option.size === 55)).toBe(true);
});

it('RZ-031 reveal and mid-question wrong marks change mask identity', () => {
  expect(model('open').identity).not.toBe(model('reveal-one-winner').identity);
  expect(model('open').identity).not.toBe(model('wrong-marked').identity);
  for (const field of ['heading', 'category', 'prompt'] as const) {
    expect(model('open')[field]).toBe(model('wrong-marked')[field]);
    expect(model('open')[field]).toBe(model('reveal-one-winner')[field]);
  }
});

it('RZ-030 rejected font loads preserve the current fit without an unhandled rejection', async () => {
  let refreshed = false;
  await expect(loadScreenFonts({ ready: Promise.resolve(), load: () => Promise.reject(new Error('Face unavailable')) }, { display: 'Display', body: 'Body' }, () => { refreshed = true; })).resolves.toBeUndefined();
  expect(refreshed).toBe(false);
  const loaded: string[] = [];
  await loadScreenFonts({ ready: Promise.resolve(), load: name => { loaded.push(name); return Promise.resolve(); } }, { display: 'Display', body: 'Body' }, () => { refreshed = true; });
  expect(loaded).toEqual(['89px Display', '700 55px Body']);
  expect(refreshed).toBe(true);
});

it('RZ-030 refits after the remaining fonts settle when one face rejects', async () => {
  let finishBody!: () => void;
  const body = new Promise<void>(resolve => { finishBody = resolve; });
  const loaded: string[] = [];
  const refreshed = vi.fn();
  const pending = loadScreenFonts({
    ready: Promise.resolve(),
    load: name => {
      loaded.push(name);
      return name.includes('Display') ? Promise.reject(new Error('Face unavailable')) : body;
    },
  }, { display: 'Display', body: 'Body' }, refreshed);
  await Promise.resolve();
  expect(loaded).toEqual(['89px Display', '700 55px Body']);
  expect(refreshed).not.toHaveBeenCalled();
  finishBody();
  await pending;
  expect(refreshed).toHaveBeenCalledOnce();
});

it('RZ-031 D-105 success edge is invisible at rest and after its pulse, absent with reduced motion', () => {
  const css = readFileSync('games/rabakz/host/screen.css', 'utf8');
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(css).toMatch(/\.rz-pulse-ring \{[^}]*inset: 0; opacity: 0; border-radius: inherit; box-shadow: inset/u);
  expect(source).toContain('correct && !reduced && <div class="rz-pulse-ring"');
  expect(successFrames().map(frame => frame.opacity)).toEqual([0, 1, 0]);
  expect(source).toContain("duration: duration.slow, delay: duration.slow - STAGGER_MS");
});

it('RZ-030 D-105 layout changes have one outgoing and one incoming shared boundary, with no translations', () => {
  for (const [from, to] of [['picture-question', 'non-picture-question'], ['non-picture-question', 'picture-question'], ['open', 'longest-text']] as const) {
    expect(layoutIdentity(model(from))).not.toBe(layoutIdentity(model(to)));
  }
  expect(layoutIdentity(model('open'))).toBe(layoutIdentity(model('reveal-one-winner')));
  const masks = blockMasks();
  expect(Object.keys(masks)).toEqual(['incoming', 'outgoing']);
  expect(masks.incoming).toEqual([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }]);
  expect(masks.outgoing).toEqual([{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 0 100%)' }]);
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  const block = source.slice(source.indexOf('function QuestionBlock'), source.indexOf('function OptionGrid'));
  expect(source.slice(source.indexOf('export function animateBlockWipe'), source.indexOf('function QuestionBlock')).match(/\.animate\(/gu)).toHaveLength(2);
  expect(source).toContain('animate(frames.incoming, options)');
  expect(source).toContain('animate(frames.outgoing, options)');
  expect(block).toContain('if (!old || reduced) return');
  expect(source.slice(0, source.indexOf('export function RabakzScreen'))).not.toMatch(/transform:.*translate\(/u);
});

it('RZ-006 D-105 winner tick follows the final name character in a nonbreaking tail', () => {
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(source).toContain('{Array.from(p.name).at(-1)}<span class="rz-winner">');
  expect(readFileSync('games/rabakz/host/screen.css', 'utf8')).toContain('.rz-name-tail { white-space: nowrap; }');
  expect(readFileSync('games/rabakz/host/demo.tsx', 'utf8')).toContain("document.documentElement.dataset.rzReady = '1'");
});

it('RZ-030 D-106 only changed questions with changed geometry wipe', () => {
  const before = model('open');
  const relayout = { ...model('picture-question'), questionId: before.questionId };
  expect(needsBlockWipe(before, relayout)).toBe(false);
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(source).toContain('identity={m.prompt}');
  expect(source).toContain('identity={option.text}');
  expect(source).not.toContain('key={identity}');
  expect(needsBlockWipe(before, { ...before, questionId: 'new-question' })).toBe(false);
  expect(needsBlockWipe(before, model('picture-question'))).toBe(true);
});
it('RZ-031 D-106 pulse uses shape colour, token width and peak', () => {
  expect(successFrames()).toEqual([{ opacity: 0 }, { opacity: 1, offset: motionGeometry.pulsePeak }, { opacity: 0 }]);
  expect(readFileSync('games/rabakz/host/Screen.tsx', 'utf8')).toContain("'--rz-success-colour': option.symbol.colour");
  expect(readFileSync('games/rabakz/host/screen.css', 'utf8')).toContain('var(--ka-space-8) var(--rz-success-colour)');
});
it('RZ-030 reduced-motion cleanup discards the outgoing block and reveal resumes after the wipe', () => {
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  let clears = 0, cancels = 0;
  const animation = { onfinish: null, cancel: () => { cancels++; } };
  const element = { animate: () => animation as unknown as Animation };
  const cleanup = animateBlockWipe(element, element, 1, () => { clears++; });
  cleanup();
  expect(cancels).toBe(2);
  expect(clears).toBe(1);
  expect(source).toContain('if (blocked) return null;');
  expect(source).toContain('[active, reduced, slow, blocked, questionId]');
  expect(source).toContain('[option.correct, option.success, reduced, slow, blocked, questionId]');
});
it('RZ-030 a second question during a wipe keeps its own snapshot when the first wipe is cancelled', () => {
  let clears = 0;
  const animation = { onfinish: null, cancel: () => undefined };
  const element = { animate: () => animation as unknown as Animation };
  animateBlockWipe(element, element, 1, () => { clears++; }, () => false)();
  expect(clears).toBe(0);
  animateBlockWipe(element, element, 1, () => { clears++; }, () => true)();
  expect(clears).toBe(1);
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(source).toContain('() => reducedNow.current !== reduced');
});
it('RZ-030 D-105 a copy inside a wiping block changes with the block, not by its own mask', () => {
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  const copy = source.slice(source.indexOf('function Copy('), source.indexOf('export function loadScreenFonts'));
  expect(copy).toContain('useContext(BlockMotion)');
  expect(copy).toContain("!reduced && !blocked");
});
it('RZ-006 D-106 tick always reserves its trailing width and token margin', () => {
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(source).toContain('}>✓</span>');
  expect(source).not.toContain('> ✓</span>');
  expect(readFileSync('games/rabakz/host/screen.css', 'utf8')).toContain('.rz-winner { margin-left: var(--ka-space-5); }');
});

it('RZ-030 perf next question changes question identity with identical geometry', () => {
  expect(model('perf-next-question').questionId).not.toBe(model('open').questionId);
  expect(layoutIdentity(model('perf-next-question'))).toBe(layoutIdentity(model('open')));
});

it('RZ-031 early reveal runs once after its question wipe, including consecutive correct options', () => {
  const previous = { questionId: 'old', active: true };
  expect(revealTransition(previous, 'new', false, true)).toBeNull();
  expect(revealTransition(previous, 'new', true, true)).toBeNull();
  expect(revealTransition(previous, 'new', true, false)).toEqual({ was: false });
  expect(revealTransition(previous, 'new', true, false)).toBeNull();
});

it('RZ-032 fallback mono fitting waits for fonts.ready without a bundled font', async () => {
  let ready!: () => void;
  let refreshed = false;
  const loaded: string[] = [];
  const pending = loadScreenFonts({ ready: new Promise<void>(resolve => { ready = resolve; }),
    load: name => { loaded.push(name); return Promise.resolve([]); } },
  { display: 'serif', body: 'sans-serif', mono: 'monospace' }, () => { refreshed = true; });
  expect(loaded).toEqual([]);
  ready();
  await pending;
  expect(loaded).toContain('34px monospace');
  expect(refreshed).toBe(true);
  const css = readFileSync('games/rabakz/host/screen.css', 'utf8');
  expect(css).not.toContain('@font-face');
  expect(css).toContain('font-family: var(--ka-font-mono); font-variant-numeric: tabular-nums');

});

it('RZ-032 results boundary animations match the shared crossfade helper', async () => {
  const { crossfade } = await import('@kaki/ui');
  const { animateResultsCrossfade } = await import('./Screen');
  const incoming = { closest: () => null, animate: vi.fn() };
  const outgoing = { closest: () => null, animate: vi.fn() };
  animateResultsCrossfade(incoming as unknown as HTMLElement, outgoing as unknown as HTMLElement, false, 2);
  const shared = crossfade({ reduced: false });
  expect(incoming.animate).toHaveBeenCalledWith(shared.incoming.keyframes, { ...shared.incoming.options, duration: shared.incoming.options.duration * 2 });
  expect(outgoing.animate).toHaveBeenCalledWith(shared.outgoing.keyframes, { ...shared.outgoing.options, duration: shared.outgoing.options.duration * 2 });
  incoming.animate.mockClear(); outgoing.animate.mockClear();
  animateResultsCrossfade(incoming as unknown as HTMLElement, outgoing as unknown as HTMLElement, true, 1);
  expect(incoming.animate).not.toHaveBeenCalled();
  expect(outgoing.animate).not.toHaveBeenCalled();
});


it('RZ-030 RZ-031 question and reveal reserve header clearance and report failed copy honestly', () => {
  for (const state of SCENARIOS.filter(name => !name.startsWith('scoreboard') && !name.startsWith('podium'))) {
    const m = model(state);
    for (const [width, height] of [[720, 405], [1280, 720], [1920, 1080], [3840, 2160]] as const) {
      const scale = screenScale(width, height);
      expect(Number.parseFloat(m.fit.promptHeadroom)).toBeGreaterThanOrEqual(m.fit.size * 10 / 55);
      const descenders = Number.parseFloat(m.fit.promptDescenders);
      expect(descenders).toBe(m.fit.size === tvType.display ? space[21] : m.fit.size === tvType.title ? space[13] : space[8]);
      expect(m.fit.boxes.prompt.height).toBe(m.fit.lines.length * m.fit.size * lineHeight.display + Number.parseFloat(m.fit.promptHeadroom) + descenders);
      expect(m.fit.boxes.prompt.y * scale).toBeCloseTo((SCREEN.safe + SCREEN.header + SCREEN.headerGap) * scale);
      expect(m.fit.boxes.options.y + m.fit.boxes.options.height).toBeLessThanOrEqual(m.fit.boxes.awards.y - SCREEN.sectionGap + 0.001);
      expect(m.fit.boxes.awards.y + m.fit.boxes.awards.height).toBe(SCREEN.height - SCREEN.safe);
      expect(m.fit.fits).toBe(true);
    }
  }
  expect(questionFit('Impossible prompt '.repeat(1000), ['Answer'], true).fits).toBe(false);
  expect(readFileSync('games/rabakz/host/Screen.tsx', 'utf8')).toContain("data-fit={model.fit.fits ? 'fits' : 'failed'}");
});

it('RZ-030 round 22 prompt heights include both font edges', () => {
  const heights = Object.fromEntries(['jack-u', 'non-picture-question', 'picture-question', 'picture', 'longest-text', 'longest-reveal'].map(name => {
    const fit = model(name as typeof SCENARIOS[number]).fit;
    return [name, { size: fit.size, lines: fit.lines.length, height: fit.boxes.prompt.height, descenders: Number.parseFloat(fit.promptDescenders), optionsBottom: fit.boxes.options.y + fit.boxes.options.height }];
  }));
  expect(heights).toMatchInlineSnapshot(`
    {
      "jack-u": {
        "descenders": 13,
        "height": 136,
        "lines": 2,
        "optionsBottom": 635,
        "size": 55,
      },
      "longest-reveal": {
        "descenders": 8,
        "height": 152,
        "lines": 4,
        "optionsBottom": 635,
        "size": 34,
      },
      "longest-text": {
        "descenders": 8,
        "height": 152,
        "lines": 4,
        "optionsBottom": 635,
        "size": 34,
      },
      "non-picture-question": {
        "descenders": 21,
        "height": 131,
        "lines": 1,
        "optionsBottom": 635,
        "size": 89,
      },
      "picture": {
        "descenders": 13,
        "height": 81,
        "lines": 1,
        "optionsBottom": 635,
        "size": 55,
      },
      "picture-question": {
        "descenders": 13,
        "height": 81,
        "lines": 1,
        "optionsBottom": 635,
        "size": 55,
      },
    }
  `);
  expect(readFileSync('games/rabakz/host/screen.css', 'utf8')).toContain('.rz-question h1 > .rz-copy > div { padding-top: var(--rz-prompt-headroom); padding-bottom: var(--rz-prompt-descenders); }');
});


it('RZ-030 RZ-032 round 26 pads header ink inside its layout and prompt ink inside its mask', () => {
  const css = readFileSync('games/rabakz/host/screen.css', 'utf8');
  expect(css).toContain('.rz-header > :first-child .rz-copy > div { padding-top: 0; padding-bottom: var(--ka-space-13); }');
  expect(css).toContain('.rz-question h1 > .rz-copy > div { padding-inline: var(--ka-space-5); }');
  // Incoming and .rz-old are both direct div children; their clearance matches.
  expect(css).toContain('.rz-header > :last-child .rz-copy > div { padding-bottom: var(--ka-space-13); }');
  expect(34 + 0 + 13 + 8).toBe(SCREEN.header + SCREEN.headerGap);
  const source = readFileSync('games/rabakz/host/Screen.tsx', 'utf8');
  expect(source).toContain('x: m.fit.boxes.prompt.x - space[5], width: m.fit.boxes.prompt.width + 2 * space[5]');
});


describe('R-18 RZ-008 outcome streak', () => {
  for (const count of [1, 4, 8]) for (const teams of [false, true]) for (const streak of [0, 1, 2, 3, 4]) {
    it(`shows one winner at ${String(streak)} with ${String(count)} players, teams ${String(teams)}`, () => {
      const state = scenario('reveal-one-winner', count);
      const view = rabakz.publicView({ ...state, teams, players: state.players.map(p => ({ ...p, streak })) });
      expect(screenModel(view)?.outcome).toBe('Mei got it' + (streak < 2 ? '' : ` · Streak ${String(streak)}` + (streak >= 3 ? ' · +50 bonus' : '')));
    });
  }
  for (const name of ['reveal-tie', 'reveal-teams', 'reveal-nobody'] as const) it(`omits streak for ${name}`, () => {
    const state = scenario(name);
    const view = rabakz.publicView({ ...state, players: state.players.map(p => ({ ...p, streak: 4 })) });
    // Team/tie outcomes with several winners remain unchanged.
    if (name === 'reveal-teams') view.winners = view.players.slice(0, 2);
    expect(screenModel(view)?.outcome).not.toContain('Streak');
  });
  it('names the doubled bonus in a final-round question (RZ-009)', () => {
    const state = scenario('reveal-one-winner');
    const view = { ...rabakz.publicView({ ...state, players: state.players.map(p => ({ ...p, streak: 3 })) }), finalRound: true };
    expect(screenModel(view)?.outcome).toBe('Mei got it · Streak 3 · +100 bonus');
    view.winners = view.winners.map(p => ({ ...p, name: 'W'.repeat(12) }));
    expect(screenModel(view)?.outcome).toBe(`${'W'.repeat(12)} got it · Streak 3 · +100 bonus`);
  });
  it('keeps twelve wide glyph names whole with the full suffix in the design-unit outcome line', () => {
    for (const name of ['W'.repeat(12), '麗'.repeat(12), '😀'.repeat(12)]) {
      const state = scenario('reveal-one-winner');
      const view = rabakz.publicView({ ...state, players: state.players.map(p => ({ ...p, streak: 4 })) });
      view.winners = view.winners.map(p => ({ ...p, name }));
      const m = screenModel(view); expect(m).not.toBeNull();
      for (const [w, h] of [[1920, 1080], [1280, 720]] as const) {
        const scale = screenScale(w, h);
        expect(m?.outcome).toBe(`${name} got it · Streak 4 · +50 bonus`);
        expect(fallbackMeasure(m?.outcome ?? '', tvType.body, 'body') * scale).toBeLessThanOrEqual(SCREEN.innerWidth * scale);
        expect(m?.fit.fits).toBe(true);
      }
    }
  });
  it('measures full copy then drops bonus, then streak, preserving the base even if it cannot fit', () => {
    const state = scenario('reveal-one-winner');
    const view = rabakz.publicView({ ...state, players: state.players.map(p => ({ ...p, streak: 4 })) });
    const measure = vi.fn((text: string) => text.length);
    const base = 'Mei got it', short = base + ' · Streak 4', full = short + ' · +50 bonus';
    for (const [width, expected] of [[full.length, full], [short.length, short], [base.length, base], [0, base]] as const) {
      expect(revealOutcome(view, width, measure)).toBe(expected);
    }
    expect(measure).toHaveBeenCalledWith(full, tvType.body, 'body');
    expect(measure).toHaveBeenCalledWith(short, tvType.body, 'body');
    expect(revealOutcome({ ...view, phase: 'question' }, 100, measure)).toBe('');
  });
  it('retains at least 4.5:1 contrast on the existing outcome surface', () => {
    for (const paint of [THEMES.rabakz.background.colour, ...THEMES.rabakz.background.treatment.paints]) {
      expect(contrastRatio(THEMES.rabakz.background.ink, paint)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it('RZ-009 final card copy and golden panel fit both TV sizes', async () => {
  const { finalCardModel } = await import('./view-model');
  for (const [length, line] of [[10, 'The last question scores double'], [30, 'The last 3 questions score double'], [50, 'The last 5 questions score double']] as const) {
    const card = finalCardModel({ ...rabakz.publicView(scenario('open')), length });
    expect(card.title).toBe('Final round');
    expect(card.line).toBe(line);
    expect(card.badge).toBe('×2');
    expect(card.width / card.height).toBeCloseTo(1.618, 3);
    expect(fallbackMeasure(card.title, tvType.hero, 'display')).toBeLessThan(card.width - 2 * space[55]);
    expect(fallbackMeasure(card.line, tvType.title, 'body')).toBeLessThan(card.width - 2 * space[55]);
    for (const [width, height] of [[1920,1080],[1280,720]]) {
      const scale = screenScale(width ?? 0, height ?? 0);
      expect((card.width + 2 * SCREEN.safe) * scale).toBeLessThanOrEqual(width ?? 0);
      expect((card.height + 2 * SCREEN.safe) * scale).toBeLessThanOrEqual(height ?? 0);
    }
  }
});

it('RZ-009 Double points chip stays on final questions and reveals', () => {
  const view = rabakz.publicView(scenario('open'));
  for (const finalRound of [false, true]) for (const phase of ['question', 'reveal'] as const) {
    const model = screenModel({ ...view, phase, finalRound });
    expect(model?.doublePoints).toBe(finalRound);
    if (!model) throw new Error('Missing question model');
    const chips: ComponentChildren[] = [];
    const visit = (children: ComponentChildren): void => {
      for (const child of toChildArray(children)) if (isValidElement(child)) {
        if ('class' in child.props && child.props.class === 'rz-double-chip') chips.push(child.props.children);
        visit(child.props.children);
      }
    };
    visit(QuestionFrame({ model, reduced: true }));
    expect(chips).toEqual(finalRound ? ['Double points'] : []);
  }
});

it.each(['question → final', 'final → question'])('RZ-009 %s uses the paired slow crossfade', async () => {
  const { animateResultsCrossfade } = await import('./Screen');
  const { crossfade } = await import('@kaki/ui');
  for (const reduced of [false, true]) {
    const incoming = { closest: () => null, animate: vi.fn() };
    const outgoing = { closest: () => null, animate: vi.fn() };
    animateResultsCrossfade(incoming as unknown as HTMLElement, outgoing as unknown as HTMLElement, reduced, 1);
    if (reduced) {
      expect(incoming.animate).not.toHaveBeenCalled();
      expect(outgoing.animate).not.toHaveBeenCalled();
    } else {
      expect(incoming.animate).toHaveBeenCalledTimes(1);
      expect(outgoing.animate).toHaveBeenCalledTimes(1);
      const paired = crossfade({ reduced });
      expect(incoming.animate.mock.calls[0]).toEqual([paired.incoming.keyframes, { ...paired.incoming.options, delay: paired.incoming.options.delay }]);
      expect(outgoing.animate.mock.calls[0]).toEqual([paired.outgoing.keyframes, { ...paired.outgoing.options, delay: paired.outgoing.options.delay }]);
    }
  }
});

it('RZ-005 RZ-012 team public fields and screen hide each correct press until reveal', () => {
  const open = scenario('open');
  const state = { ...open, teams: true, players: open.players.map((p, i) => ({ ...p, info: { ...p.info, team: (i % 2) as TeamId } })) };
  const before = rabakz.publicView(state);
  for (let seat = 0; seat < 8; seat++) {
    const after = rabakz.publicView(advance(state, [answer(state, seat, state.questions[0]?.correct ?? 0)]));
    expect(after).toEqual(before);
    expect(after.teamAwards ?? [0, 0]).toEqual([0, 0]);
    expect(screenModel(after)).toEqual(screenModel(before));
  }
});

it('RZ-007 carries worth and signed losses to the TV reveal model', () => {
  const view = rabakz.publicView(scenario('reveal-tie'));
  const display = screenModel({ ...view, worth: 30,
    players: view.players.map((p, index) => index === 0 ? { ...p, gained: -50 } : p) });
  expect(display?.worth).toBe(30);
  expect(display?.players[0]?.wonLabel).toBe('−50');
});

it('RZ-007 metadata fits at the 34px floor with category elision', async () => {
  const { headerFit } = await import('./view-model');
  {
    const fit = headerFit('Question 50 of 50', 'Games, comics and anime', true, 99999);
    expect(fit.fits).toBe(true);
    expect(fit.size).toBeGreaterThanOrEqual(34);
    expect(fit.width).toBeLessThanOrEqual(fit.available);
    const long = headerFit('Question 50 of 50', 'Category '.repeat(30), true, 99999);
    expect(long.category).toContain('…');
    expect(long.fits).toBe(true);
  }
});

it('RZ-006 Red reveal header counts from the total before its net −50 change', () => {
  const view = rabakz.publicView(scenario('reveal-teams'));
  const display = screenModel({...view,teamScores:[50,100],teamChanges:[-50,0]});
  expect(display?.teams[0]).toMatchObject({total:50,gained:-50});
  expect((display?.teams[0]?.total ?? 0)-(display?.teams[0]?.gained ?? 0)).toBe(100);
});


it('PERF-001 display key is stable across question, reveal, scoreboard and final intro steps', async () => {
  const { publicViewKey } = await import('./index');
  let state = scenario('open');
  const first = publicViewKey(rabakz.publicView(state));
  for (let i = 0; i < 120; i++) {
    state = advance(state, []);
    expect(publicViewKey(rabakz.publicView(state))).toBe(first);
  }
  const scoreboard = scenario('scoreboard');
  let final = scenario('open');
  for (let i = 0; i < 20000 && final.phase !== 'final'; i++) {
    final = advance(final, final.phase === 'question' ? [answer(final, 0, final.questions[final.round]?.correct ?? 0)] : []);
  }
  expect(final.phase).toBe('final');
  for (const initial of [scenario('reveal-one-winner'), scoreboard, final]) {
    let current = initial;
    const key = publicViewKey(rabakz.publicView(current));
    for (let i = 0; i < 120; i++) {
      current = advance(current, []);
      expect(current.phase).toBe(initial.phase);
      expect(publicViewKey(rabakz.publicView(current))).toBe(key);
    }
  }
  const paused = rabakz.pause?.(state) ?? state;
  expect(publicViewKey(rabakz.publicView(paused))).not.toBe(first);
  const resumed = rabakz.resume?.(paused) ?? paused;
  expect(rabakz.publicView(resumed)).toEqual(rabakz.publicView(state));
});

it('RZ-007 header failure contributes to the TV fit result and clock reserves 34px', () => {
  const display = screenModel(rabakz.publicView(scenario('open')), () => 10000);
  expect(display?.header.size).toBeGreaterThanOrEqual(tvType.body);
  expect(display?.header.fits).toBe(false);
  expect(display?.fit.fits).toBe(false);
  expect(display?.fit.boxes.timer.height).toBeGreaterThanOrEqual(tvType.body);
});


it('RZ-013 resumes the question clock across a fractional second boundary', () => {
  const resumedAt = 60_000;
  const remaining = 20_000 - 31 * 1000 / 60;
  const firstWake = resumedAt + remaining % 1000;
  const atBoundary = remaining - (firstWake - resumedAt);
  // At this 60 Hz offset the old positive delay rounds back to the same clock tick.
  expect(atBoundary % 1000).toBeGreaterThan(0);
  expect(firstWake + atBoundary % 1000).toBe(firstWake);
  expect(nextQuestionTimerDelay(atBoundary)).toBe(1);
  expect(nextQuestionTimerDelay(remaining)).toBe(484);
  expect(nextQuestionTimerDelay(19_000)).toBe(1000);
});

it('RZ-004 corrections cannot remove more wall time than a leaf counted', () => {
  const clock = { offset: 0, sequence: 0 };
  applyClockCorrection(clock, { droppedMs: 8000, sequence: 1 }, false, 200);
  expect(clock).toEqual({ offset: -12, sequence: 1 });
  applyClockCorrection(clock, { droppedMs: 8000, sequence: 1 }, false, 400);
  expect(clock.offset).toBe(-12);
});

it('RZ-031 question and results header sizes retain their CSS scope', () => {
  const css = readFileSync('games/rabakz/host/screen.css', 'utf8');
  expect(css).toMatch(/\.rz-frame:not\(\.rz-results\) \.rz-header > :first-child\s*\{[^}]*font-size: var\(--ka-type-34\)/u);
  expect(css).toMatch(/\.rz-results \.rz-header h1\s*\{[^}]*font-size: var\(--ka-type-55\)/u);
});


it('RZ-004 records paused corrections without applying them', () => {
  const clock = { offset: 0, sequence: 0 };
  applyClockCorrection(clock, { droppedMs: 700, sequence: 1 }, true, 800);
  expect(clock).toEqual({ offset: 0, sequence: 1 });
  applyClockCorrection(clock, { droppedMs: 700, sequence: 2 }, false, 800);
  expect(clock).toEqual({ offset: -42, sequence: 2 });
});


it('PLAT-034 invalidates the real bounds layout effect for width and height, including result phases', () => {
  const source = ts.createSourceFile('Screen.tsx', readFileSync(new URL('./Screen.tsx', import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let dependencies: string[] | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.expression.getText(source) === 'useLayoutEffect' && node.arguments[0]?.getText(source).includes('measureContentBounds(viewport.current')) {
      const deps = node.arguments[1];
      if (deps && ts.isArrayLiteralExpression(deps)) dependencies = deps.elements.map(element => element.getText(source));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  expect(dependencies).toContain('width'); expect(dependencies).toContain('height');
  // Preact compares dependencies with Object.is: unchanged ticks do not rerun this effect.
  const deps = (width: number, height: number) => dependencies?.map(key => key === 'width' ? width : key === 'height' ? height : key);
  expect(deps(1920,1080)).not.toEqual(deps(1280,720));
  expect(deps(1280,720)).toEqual(deps(1280,720));
});
