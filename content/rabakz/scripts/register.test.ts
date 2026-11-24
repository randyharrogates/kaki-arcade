import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
it('resolves authoring TypeScript without rewriting dependency CommonJS imports', () => {
  const dir = mkdtempSync(join(tmpdir(), 'r25-hook-'));
  try {
    writeFileSync(join(dir, 'value.ts'), 'export const value = 42;');
    writeFileSync(join(dir, 'entry.ts'), "import { value } from './value'; import cjs from './dependency.cjs'; process.stdout.write(String(value + cjs));");
    writeFileSync(join(dir, 'dependency.cjs'), "module.exports = require('./sibling');");
    writeFileSync(join(dir, 'sibling.js'), 'module.exports = 1;');
    const result = spawnSync(process.execPath, ['--import', new URL('./register.ts', import.meta.url).pathname, join(dir, 'entry.ts')], { encoding: 'utf8' });
    expect(result.status).toBe(0); expect(result.stderr).toBe(''); expect(result.stdout).toBe('43');
  } finally { rmSync(dir, { recursive: true }); }
});
