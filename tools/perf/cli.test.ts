import { expect, it, vi } from 'vitest';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { phasedFixture } from '../../packages/platform/src/harness/fixture';
import { main } from './cli.js';
import { main as controllerStartup } from './controller-startup.js';
vi.mock('./controller-startup.js', () => ({ main: vi.fn() }));
import type * as Headless from './headless.js';
import { measureGame } from './headless.js';
vi.mock('./memory.js', () => ({ memoryGate: () => ({ freePercent: 60, pressureLevel: 1, source: 'test' }) }));
vi.mock('./headless.js', async original => {
  const actual = await original<typeof Headless>();
  return { ...actual, installedGames: () => Promise.resolve([phasedFixture]), measureGame: vi.fn(actual.measureGame) };
});
it('fresh checkout defaults avoid reviewed evidence; ownership refusal precedes measurement (NFR-PERF)', async () => {
  const root = await mkdtemp(join(tmpdir(), 'kaki-perf-fresh-'));
  const worktree = join(root, 'kaki-arcade-wt', 'X-22');
  await mkdir(worktree, { recursive: true });
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(worktree);
  try {
    const reviewed = join(worktree, 'uat/evidence/F-08-perf-harness/first-run');
    await mkdir(reviewed, { recursive: true }); await writeFile(join(reviewed, 'perf.json'), 'reviewed');
    await main([]);
    expect(await readFile(join(worktree, 'uat/evidence/simulation/perf/.uat-run'), 'utf8')).toContain('kaki-uat-v1');
    const report = JSON.parse(await readFile(join(worktree, 'uat/evidence/simulation/perf/perf.json'), 'utf8')) as { machine: { memoryGate: object } };
    expect(report.machine.memoryGate).toEqual({ freePercent: 60, pressureLevel: 1, source: 'test' });
    expect(await readFile(join(reviewed, 'perf.json'), 'utf8')).toBe('reviewed');
    vi.mocked(measureGame).mockClear();
    await expect(main(['--slice', 'F-08-perf-harness', '--out', 'first-run'])).rejects.toThrow('unmarked');
    expect(measureGame).not.toHaveBeenCalled();
  } finally { cwd.mockRestore(); await rm(root, { recursive: true, force: true }); process.exitCode = 0; }
});

it('dispatches the blocking controller scenario and propagates refusals (PERF-020)', async () => {
  const root = await mkdtemp(join(tmpdir(), 'x22-controller-'));
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(root);
  try {
    await main(['--', 'controller']);
    expect(controllerStartup).toHaveBeenLastCalledWith({ slice: 'controller', out: 'perf-1' });
    await main(['controller', '--slice', 'K-08-controller-budget', '--out', 'perf-controller-repeat']);
    expect(controllerStartup).toHaveBeenLastCalledWith({ slice: 'K-08-controller-budget', out: 'perf-controller-repeat' });
    vi.mocked(controllerStartup).mockRejectedValueOnce(new Error('PERF-020 controller start-up budget exceeded'));
    await expect(main(['controller'])).rejects.toThrow('budget exceeded');
    await expect(main(['controller', '--headed', '--phones', '8'])).rejects.toThrow('remove --headed, --phones');
    vi.mocked(controllerStartup).mockRejectedValueOnce(new Error('Memory gate refused'));
    await expect(main(['controller'])).rejects.toThrow('Memory gate refused');
  } finally { cwd.mockRestore(); await rm(root, { recursive: true, force: true }); }
});

it('browser perf refuses a worktree and strips and logs an explicit exception (NN-8)', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'x22-perf-guard-'));
  const root = join(temp, 'kaki-arcade-wt', 'X-22');
  await mkdir(join(root, 'uat'), { recursive: true });
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(root);
  vi.mocked(controllerStartup).mockClear();
  try {
    for (const args of [['controller'], ['lobby-8'], ['controller', '--branch-ok', '--headless']]) {
      await expect(main(args)).rejects.toThrow('UAT on an issue worktree is off');
    }
    expect(controllerStartup).not.toHaveBeenCalled();
    await main(['controller', '--branch-ok', 'diagnosis']);
    expect(controllerStartup).toHaveBeenCalledWith({ slice: 'controller', out: 'perf-1' });
    expect(JSON.parse(await readFile(join(root, 'uat/branch-runs.log'), 'utf8'))).toMatchObject({ slice: 'controller', worktree: 'X-22', reason: 'diagnosis' });
  } finally { cwd.mockRestore(); await rm(temp, { recursive: true, force: true }); }
});
