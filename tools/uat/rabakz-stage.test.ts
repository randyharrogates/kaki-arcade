import { expect, it, vi } from 'vitest';
import { Harness } from './harness';
import { checkRabakzShot, rabakzStage } from './rabakz-stage';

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

it('records an expired card during the still and continues through all four podium stills', async () => {
  const shot = vi.fn(() => Promise.resolve({ file: 'still.jpg', unsettled: false }));
  const h: Harness = Object.assign(Object.create(Harness.prototype) as Harness, {
    activeStep: 'Rabakz', softFailures: [], screenshots: [], failureShots: vi.fn(),
    shot,
  });
  const readStage = vi.fn<() => Promise<ReturnType<typeof rabakzStage>>>()
    .mockResolvedValueOnce('final-round').mockResolvedValue('podium');
  await checkRabakzShot(h, 'final card', 'final-round', readStage);
  for (const name of ['normal 1920', 'normal 1280', 'reduced 1920', 'reduced 1280'])
    await checkRabakzShot(h, name, 'podium', readStage);
  expect(h.softFailures.map(failure => failure.label)).toEqual(['final card']);
  expect(h.softFailures[0]?.error).toContain('After final card');
  expect(shot).toHaveBeenCalledTimes(5);
});
