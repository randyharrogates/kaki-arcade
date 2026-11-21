#!/usr/bin/env node
import './register.mjs';
const entry = new URL('./runner.ts', import.meta.url).href;
const loaded = /** @type {unknown} */ (await import(entry));
await /** @type {{ run: () => Promise<void> }} */ (loaded).run();
