#!/usr/bin/env node
import { appendFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { branchGuard, refusal } from './branch-guard.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const cwd = realpathSync(process.cwd());
const guardRoot = cwd.split(path.sep).includes('kaki-arcade-wt') ? cwd : root;
const guarded = branchGuard(guardRoot, process.argv.slice(2));
if (!guarded.allowed) {
  console.error(refusal);
  process.exit(1);
}
const args = guarded.args;
if (guarded.reason) {
  const slice = args.find(arg => /^[A-Z]-\d+/.test(arg)) ?? 'unknown';
  // JSON keeps each exception on one line even if its reason contains newlines.
  appendFileSync(path.join(guardRoot, 'uat/branch-runs.log'),
    `${JSON.stringify({ time: new Date().toISOString(), slice, worktree: path.basename(guardRoot), reason: guarded.reason })}\n`);
}
await import('./register.mjs');
const entry = new URL('./runner.ts', import.meta.url).href;
/** @typedef {(h: import('./harness.ts').Harness) => Promise<void>} Scenario */
const module = /** @type {unknown} */ (await import(entry));
const loaded = /** @type {{run: (args?: string[], extension?: {production: boolean, script: string, command: string, execute: Scenario}) => Promise<void>}} */ (module);
if (args.includes('--production')) {
  const rest = args.filter(arg => arg !== '--production');
  const slice = rest.find(arg => arg !== '--');
  if (!slice || !/^[A-Z]-\d+[a-z]?-[a-z0-9-]+$/.test(slice)) throw new Error('Invalid production slice');
  const script = new URL(`../../uat/slices/${slice}.mjs`, import.meta.url);
  const imported = /** @type {unknown} */ (await import(script.href));
  const scenario = /** @type {{productionChecks?: Scenario, default: Scenario}} */ (imported);
  await loaded.run(rest, { production: true, script: script.pathname,
    command: ['node tools/uat/run.mjs', ...args].join(' '), execute: scenario.productionChecks ?? scenario.default });
} else await loaded.run(args);
