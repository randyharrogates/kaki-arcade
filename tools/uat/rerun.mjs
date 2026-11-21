#!/usr/bin/env node
// NFR-TEST / X-14: serial reruns with explicit per-slice invocation contracts.
// node tools/uat/rerun.mjs [--dry-run] <slice> ...
// With no slices, run the integrator's C-45/C-46 regression list first.
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { assertEvidence } from './evidence.mjs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const data = /** @type {unknown} */ (JSON.parse(await readFile(new URL('./slice-flags.json', import.meta.url), 'utf8')));
const flags = /** @type {Record<string, {entry?: string, flags: string[], reason: string}>} */ (data);
/** @param {string[]} argv @param {(command: string, args: string[], options: import('node:child_process').SpawnSyncOptions) => Pick<import('node:child_process').SpawnSyncReturns<string | Buffer>, 'status' | 'error'>} [spawn] */
export async function rerun(argv, spawn = spawnSync) {
  const dry = argv.includes('--dry-run');
  const requested = argv.filter(arg => arg !== '--dry-run');
  const slices = requested.length ? requested : ['C-15-console-e2e', 'C-25-detail-benchmark', 'P-05-scores-podium', 'T-17-one-level', 'C-24-sound-unlock', 'X-11-tv-selection'];
  let failed = false;
  for (const slice of slices) {
    if (!/^[A-Z]-\d+[a-z]?-[a-z0-9-]+$/.test(slice)) throw new Error(`Invalid slice: ${slice}`);
    const config = flags[slice] ?? { entry: undefined, flags: ['--phones', '8'], reason: 'Generic eight-phone run' };
    for (const [flag, value] of Object.entries({ '--timeout-min': '20', '--max-mb': '32' })) if (!config.flags.includes(flag)) config.flags.push(flag, value);
    const args = config.entry ? [config.entry, ...config.flags] : ['tools/uat/run.mjs', slice, ...(config.flags.includes('--phones') ? [] : ['--phones', '8']), ...config.flags];
    process.stdout.write(`${JSON.stringify([process.execPath, ...args])}\n`);
    if (dry) continue;
    const startedAt = Date.now();
    const result = spawn(process.execPath, args, {
      stdio: 'inherit', env: { ...process.env, KAKI_PORT_WEB: process.env.KAKI_PORT_WEB ?? '6850', KAKI_PORT_SIGNAL: process.env.KAKI_PORT_SIGNAL ?? '6851', KAKI_PORT_UAT: process.env.KAKI_PORT_UAT ?? '6852', VITEST_MAX_WORKERS: '2', PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN: 'false' },
    });
    if (result.error || result.status !== 0) failed = true;
    else {
      const outIndex = config.flags.indexOf('--out');
      const folder = join(process.cwd(), 'uat/evidence', slice, outIndex < 0 ? 'auto' : (config.flags[outIndex + 1] ?? 'auto'));
      try { await assertEvidence(folder, startedAt); }
      catch (error) { process.stderr.write(`${String(error)}\n`); failed = true; }
    }
  }
  return failed ? 1 : 0;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) process.exitCode = await rerun(process.argv.slice(2));
