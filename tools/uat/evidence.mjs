import { readFile, stat } from 'node:fs/promises';
import { join, basename } from 'node:path';

/** Refuse empty runs, including successful child processes that never ran a scenario.
 * @param {string} folder @param {number} [startedAt] */
export async function assertEvidence(folder, startedAt = 0) {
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
