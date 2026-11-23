import { readFile, stat } from 'node:fs/promises';
import { join, basename } from 'node:path';

/** Refuse empty runs, including successful child processes that never ran a scenario.
 * @param {string} folder @param {number} [startedAt]
 * @param {{kind: 'perf', screenshots: readonly string[]}} [options] */
export async function assertEvidence(folder, startedAt = 0, options) {
  if (options?.kind === 'perf') return assertPerfEvidence(folder, startedAt, options.screenshots);
  try {
    const report = await stat(join(folder, 'REPORT.md'));
    const parsed = /** @type {unknown} */ (JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')));
    if (!parsed || typeof parsed !== 'object') throw new Error('empty');
    const run = /** @type {{steps?: unknown, screenshots?: unknown}} */ (parsed);
    if (!report.isFile() || report.size === 0 || report.mtimeMs < startedAt ||
        !Array.isArray(run.steps) || run.steps.length === 0 ||
        !Array.isArray(run.screenshots) || run.screenshots.length === 0) throw new Error('empty');
    let captured = false;
    for (const file of run.screenshots) {
      if (typeof file !== 'string' || basename(file) !== file || !/\.(png|jpe?g|webp)$/.test(file)) continue;
      const shot = await stat(join(folder, file));
      if (shot.isFile() && shot.size > 0 && shot.mtimeMs >= startedAt) captured = true;
    }
    if (!captured) throw new Error('empty');
  } catch {
    throw new Error(`no evidence captured: ${folder} requires steps, REPORT.md and at least one screenshot`);
  }
}

/** Perf reports have their own measurements; screenshot-free scenarios remain valid.
 * @param {string} folder @param {number} startedAt @param {readonly string[]} screenshots */
async function assertPerfEvidence(folder, startedAt, screenshots) {
  try {
    for (const file of ['PERF.md', 'perf.json']) {
      const info = await stat(join(folder, file));
      if (!info.isFile() || info.size === 0 || info.mtimeMs < startedAt) throw new Error('empty');
    }
    const value = /** @type {unknown} */ (JSON.parse(await readFile(join(folder, 'perf.json'), 'utf8')));
    if (!value || typeof value !== 'object') throw new Error('empty');
    const parsed = /** @type {{measurements?: unknown}} */ (value);
    if (!Array.isArray(parsed.measurements) || parsed.measurements.length === 0 ||
        !parsed.measurements.every((/** @type {unknown} */ value) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0)) throw new Error('empty');
    if (screenshots.length > 0) {
      let captured = false;
      for (const file of screenshots) {
        if (basename(file) !== file || !/\.(png|jpe?g|webp)$/.test(file)) continue;
        const shot = await stat(join(folder, file));
        if (shot.isFile() && shot.size > 0 && shot.mtimeMs >= startedAt) captured = true;
      }
      if (!captured) throw new Error('empty');
    }
  } catch {
    throw new Error(`no evidence captured: ${folder} requires PERF.md, perf.json with measurements and at least one screenshot when captured by the scenario`);
  }
}
