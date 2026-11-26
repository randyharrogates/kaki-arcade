import { expect, it } from 'vitest';
import { rabakzStage } from './rabakz-stage';

function frame(selector: string, title: string, outgoing = false, player = false) {
  return {
    closest: () => outgoing ? {} : null,
    matches: (value: string) => value === selector || value === '.rz-frame',
    querySelector: (value: string) => value === 'h1' ? { textContent: title } : player ? {} : null,
  } as unknown as Element;
}

it('PLAT-034 distinguishes the live question-five scoreboard, final card, podium and shell', () => {
  const board = frame('.rz-results:not([data-final])', 'Scoreboard after question 5');
  const podium = frame('.rz-results[data-final="true"]', 'Final results', false, true);
  expect(rabakzStage([frame('.rz-results[data-final="true"]', 'Final results', true, true), board])).toBe('scoreboard');
  expect(rabakzStage([frame('.rz-final', 'Final round')])).toBe('final-round');
  expect(rabakzStage([podium])).toBe('podium');
  expect(rabakzStage([frame('.rz-results[data-final="true"]', 'Scoreboard after question 5', false, true)])).toBe('other');
  expect(rabakzStage([frame('.rz-results[data-final="true"]', 'Final results')])).toBe('other');
  expect(rabakzStage([podium, frame('main[aria-label="Results"]', 'Results')])).toBe('shell-results');
});
