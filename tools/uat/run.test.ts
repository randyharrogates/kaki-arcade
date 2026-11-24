import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

test('launcher guards both script and real cwd before importing the runner, and logs the slice', () => {
  const temp = mkdtempSync(path.join(tmpdir(), 'x22-launcher-'));
  const main = path.join(temp, 'main');
  const worktree = path.join(temp, 'kaki-arcade-wt', 'C-07');
  try {
    for (const root of [main, worktree]) {
      mkdirSync(path.join(root, 'tools/uat'), { recursive: true });
      mkdirSync(path.join(root, 'uat'));
      for (const file of ['run.mjs', 'branch-guard.mjs']) copyFileSync(path.resolve('tools/uat', file), path.join(root, 'tools/uat', file));
      writeFileSync(path.join(root, 'tools/uat/register.mjs'), 'throw new Error("runner import sentinel");');
    }
    for (const [scriptRoot, cwd] of [[main, worktree], [worktree, main]] as const) {
      const result = spawnSync(process.execPath, [path.join(scriptRoot, 'tools/uat/run.mjs'), 'C-07'], { cwd, encoding: 'utf8' });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('UAT on an issue worktree is off');
      expect(result.stderr).not.toContain('runner import sentinel');
    }
    const allowed = spawnSync(process.execPath, [path.join(main, 'tools/uat/run.mjs'), '--phones', '8', 'C-07', '--branch-ok', 'diagnosis'], { cwd: worktree, encoding: 'utf8' });
    expect(allowed.stderr).toContain('runner import sentinel');
    const entry = JSON.parse(readFileSync(path.join(worktree, 'uat/branch-runs.log'), 'utf8')) as { slice: string; worktree: string; reason: string };
    expect(entry).toMatchObject({ slice: 'C-07', worktree: 'C-07', reason: 'diagnosis' });
    const unguardedMain = spawnSync(process.execPath, [path.join(main, 'tools/uat/run.mjs'), 'C-07'], { cwd: main, encoding: 'utf8' });
    expect(unguardedMain.stderr).toContain('runner import sentinel');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});
