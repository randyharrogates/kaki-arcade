import assert from 'node:assert/strict';
import type { Harness } from './harness';

/** Production TV landmarks. Both the question-five scoreboard and the podium use rz-results. */
export function rabakzStage(nodes: Element[]) {
  const active = nodes.filter(node => !node.closest('[inert], [hidden], [data-outgoing], [data-prepared]'));
  if (active.some(node => node.matches('main[aria-label="Results"]'))) return 'shell-results';
  const frame = active.find(node => node.matches('.rz-frame'));
  const heading = frame?.querySelector('h1')?.textContent.trim();
  if (frame?.matches('.rz-results[data-final="true"]') && heading === 'Final results'
    && frame.querySelector('.rz-podium-player')) return 'podium';
  if (frame?.matches('.rz-results:not([data-final])') && heading === 'Scoreboard after question 5') return 'scoreboard';
  if (frame?.matches('.rz-final') && heading === 'Final round') return 'final-round';
  return 'other';
}

/** The live phase can change while screenshot settling is in progress. */
export async function checkRabakzShot(h: Pick<Harness, 'check' | 'shot'>, name: string,
  expected: 'scoreboard' | 'final-round' | 'podium', readStage: () => Promise<ReturnType<typeof rabakzStage>>) {
  await h.check(name, async () => {
    assert.equal(await readStage(), expected, `Before ${name}`);
    await h.shot(name);
    assert.equal(await readStage(), expected, `After ${name}`);
  });
}
