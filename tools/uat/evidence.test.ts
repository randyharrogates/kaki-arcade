import { mkdtemp, writeFile, rm, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { assertEvidence } from './evidence.mjs';

it('NFR-TEST rejects missing reports, zero steps, zero screenshots, missing images and stale evidence', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-evidence-'));
  try {
    await expect(assertEvidence(folder)).rejects.toThrow('no evidence captured');
    await writeFile(join(folder, 'REPORT.md'), 'Automated report');
    for (const run of [{ steps: [], screenshots: ['shot.png'] }, { steps: [{}], screenshots: [] }, { steps: [{}], screenshots: ['shot.png'] }]) {
      await writeFile(join(folder, 'run.json'), JSON.stringify(run));
      await expect(assertEvidence(folder)).rejects.toThrow('no evidence captured');
    }
    await writeFile(join(folder, 'shot.png'), 'screenshot');
    await expect(assertEvidence(folder)).resolves.toBeUndefined();
    await utimes(join(folder, 'REPORT.md'), new Date(0), new Date(0));
    await expect(assertEvidence(folder, Date.now() - 1000)).rejects.toThrow('no evidence captured');
    // Passing runs save JPEG stills (run.json lists e.g. 01-host-r4-scoreboard-tv.jpg).
    await writeFile(join(folder, 'REPORT.md'), 'Automated report');
    await writeFile(join(folder, 'run.json'), JSON.stringify({ steps: [{}], screenshots: ['01-host-tv.jpg'] }));
    await writeFile(join(folder, '01-host-tv.jpg'), 'jpeg');
    await expect(assertEvidence(folder)).resolves.toBeUndefined();
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('NFR-PERF accepts measured perf evidence and requires any scenario screenshots', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'perf-evidence-'));
  const options = { kind: 'perf' as const, screenshots: ['lobby.jpg'] };
  try {
    await writeFile(join(folder, 'PERF.md'), 'Performance report');
    await writeFile(join(folder, 'perf.json'), JSON.stringify({ measurements: [{ framesMs: { count: 600 } }] }));
    await expect(assertEvidence(folder, 0, options)).rejects.toThrow('no evidence captured');
    await writeFile(join(folder, 'lobby.jpg'), 'jpeg');
    await expect(assertEvidence(folder, 0, options)).resolves.toBeUndefined();
    // Perf evidence cannot substitute for an ordinary UAT slice report.
    await expect(assertEvidence(folder)).rejects.toThrow('requires steps, REPORT.md');
    await expect(assertEvidence(folder, 0, { kind: 'perf', screenshots: [] })).resolves.toBeUndefined();
    await writeFile(join(folder, 'lobby.jpg'), '');
    await expect(assertEvidence(folder, 0, options)).rejects.toThrow('no evidence captured');
    await writeFile(join(folder, 'lobby.jpg'), 'jpeg');
    await utimes(join(folder, 'lobby.jpg'), new Date(0), new Date(0));
    await expect(assertEvidence(folder, Date.now() - 1000, options)).rejects.toThrow('no evidence captured');
    await writeFile(join(folder, 'PERF.md'), '');
    await expect(assertEvidence(folder, 0, { kind: 'perf', screenshots: [] })).rejects.toThrow('no evidence captured');
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('NFR-PERF rejects missing, empty, malformed or measurement-free perf.json', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'perf-evidence-'));
  const options = { kind: 'perf' as const, screenshots: [] };
  try {
    await writeFile(join(folder, 'PERF.md'), 'Performance report');
    await expect(assertEvidence(folder, 0, options)).rejects.toThrow('no evidence captured');
    for (const contents of ['', '{', 'null', '{}', '{"measurements":[]}', '{"measurements":[null]}', '{"measurements":[{}]}']) {
      await writeFile(join(folder, 'perf.json'), contents);
      await expect(assertEvidence(folder, 0, options)).rejects.toThrow('no evidence captured');
    }
    await writeFile(join(folder, 'perf.json'), JSON.stringify({ measurements: [{ framesMs: { count: 600 } }] }));
    await rm(join(folder, 'PERF.md'));
    await expect(assertEvidence(folder, 0, options)).rejects.toThrow('no evidence captured');
  } finally { await rm(folder, { recursive: true, force: true }); }
});
