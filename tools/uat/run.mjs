#!/usr/bin/env node
import './register.mjs';
const entry = new URL('./runner.ts', import.meta.url).href;
/** @typedef {(h: import('./harness.ts').Harness) => Promise<void>} Scenario */
const module = /** @type {unknown} */ (await import(entry));
const loaded = /** @type {{run: (args?: string[], extension?: {production: boolean, script: string, command: string, execute: Scenario}) => Promise<void>}} */ (module);
const args = process.argv.slice(2);
if (args.includes('--production')) {
  const rest = args.filter(arg => arg !== '--production');
  const slice = rest.find(arg => arg !== '--');
  if (!slice || !/^[A-Z]-\d+[a-z]?-[a-z0-9-]+$/.test(slice)) throw new Error('Invalid production slice');
  const script = new URL(`../../uat/slices/${slice}.mjs`, import.meta.url);
  const imported = /** @type {unknown} */ (await import(script.href));
  const scenario = /** @type {{productionChecks?: Scenario, default: Scenario}} */ (imported);
  await loaded.run(rest, { production: true, script: script.pathname,
    command: ['node tools/uat/run.mjs', ...args].join(' '), execute: scenario.productionChecks ?? scenario.default });
} else await loaded.run();
