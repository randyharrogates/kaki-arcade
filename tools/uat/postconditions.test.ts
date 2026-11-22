import { expect, it } from 'vitest';
import type { Harness } from './harness';
import { postconditions } from './postconditions';

it('NFR-TEST retains independent sync and async faults and runs the following check', async () => {
  const faults: Error[] = [], soft: unknown[] = [], steps: string[] = [];
  const harness = {
    activeStep: undefined as string | undefined,
    async check(_label: string, assertion: () => unknown) {
      try { await assertion(); } catch (error) { soft.push(error); }
    },
    async step(label: string, action: () => Promise<void>) {
      steps.push(label); this.activeStep = label;
      try { await action(); } finally { this.activeStep = undefined; }
    },
  };
  const check = postconditions(harness as unknown as Harness, faults);
  const sync = new Error('missing score'), asyncFault = new Error('clipped status');
  await check('score', () => { throw sync; });
  harness.activeStep = 'results';
  await check('status', () => Promise.reject(asyncFault));
  let reached = false;
  await check('next phone', () => { reached = true; });
  expect(reached).toBe(true);
  expect(faults.map(fault => fault.cause)).toEqual([sync, asyncFault]);
  expect(faults.map(fault => fault.message)).toEqual(['score: missing score', 'status: clipped status']);
  expect(soft).toEqual([sync, asyncFault]);
  expect(steps).toEqual(['score']);
});
