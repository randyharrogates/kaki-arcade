import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
const hook = path.resolve('tools/git-hooks/commit-msg');
test.each([
  ['main', 'apps/code.ts', 'change', false, 1],
  ['main', 'apps/code.ts', 'integrator-fix: repair', false, 0],
  ['main', 'apps/code.ts', 'integrator-fix:   ', false, 1],
  ...['apps/café.ts', 'apps/q"t.ts', 'tools/a.ts', 'uat/slices/a.ts', 'content/a.ts'].map(file => ['main', file, 'change', false, 1] as const),
  ...['change\n# integrator-fix: x', 'change\n# ------------------------ >8 ------------------------\nintegrator-fix: x', 'not-integrator-fix: x'].map(message => ['main', 'apps/code.ts', message, false, 1] as const),
  ['main', 'docs/note.md', 'docs', false, 0],
  ['main', 'apps/code.ts', 'merge', true, 0],
  ['issue', 'apps/code.ts', 'change', false, 0],
] as const)('%s %s %s merge=%s', (branch, file, message, merge, expected) => {
  const cwd = mkdtempSync(path.join(tmpdir(), 'x22-hook-'));
  const git = (...args: string[]) => {
    const result = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
    expect(result.status, result.stderr).toBe(0);
  };
  try {
    git('init', '--initial-branch', branch);
    git('config', 'user.name', 'Hook test');
    git('config', 'user.email', 'hook@example.invalid');
    git('-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '-m', 'seed');
    mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    writeFileSync(path.join(cwd, file), 'test');
    git('add', file);
    if (merge) writeFileSync(path.join(cwd, '.git/MERGE_HEAD'), 'merge');
    const messagePath = path.join(cwd, 'message');
    writeFileSync(messagePath, message);
    const result = spawnSync(hook, [messagePath], { cwd, env, encoding: 'utf8' });
    expect(result.status, result.stderr).toBe(expected);
    if (expected) expect(result.stderr).toMatch(/D-475.*integrator-fix:/);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test('rename out of apps still needs a token', () => {
  const cwd = mkdtempSync(path.join(tmpdir(), 'x22-rename-'));
  const git = (...args: string[]) => {
    const result = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
    expect(result.status, result.stderr).toBe(0);
  };
  try {
    git('init', '--initial-branch', 'main');
    git('config', 'user.name', 'Hook test');
    git('config', 'user.email', 'hook@example.invalid');
    mkdirSync(path.join(cwd, 'apps'));
    mkdirSync(path.join(cwd, 'docs'));
    writeFileSync(path.join(cwd, 'apps/a.ts'), 'seed');
    git('add', '.');
    git('-c', 'commit.gpgsign=false', 'commit', '-m', 'seed');
    git('mv', 'apps/a.ts', 'docs/a.ts');
    writeFileSync(path.join(cwd, 'message'), 'move out');
    const result = spawnSync(hook, [path.join(cwd, 'message')], { cwd, env, encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('D-475');
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});

test('git invokes the installed hook for commits on an existing HEAD', () => {
  const cwd = mkdtempSync(path.join(tmpdir(), 'x22-existing-head-'));
  const git = (...args: string[]) => spawnSync('git', ['-c', 'commit.gpgsign=false', ...args], { cwd, env, encoding: 'utf8' });
  try {
    expect(git('init', '--initial-branch', 'main').status).toBe(0);
    expect(git('config', 'user.name', 'Hook test').status).toBe(0);
    expect(git('config', 'user.email', 'hook@example.invalid').status).toBe(0);
    expect(git('commit', '--allow-empty', '-m', 'seed').status).toBe(0);
    expect(git('config', 'core.hooksPath', path.dirname(hook)).status).toBe(0);
    mkdirSync(path.join(cwd, 'apps'));
    writeFileSync(path.join(cwd, 'apps/a.ts'), 'second commit');
    expect(git('add', '.').status).toBe(0);
    const accepted = git('commit', '-m', 'integrator-fix: repair');
    expect(accepted.status, accepted.stderr).toBe(0);
    writeFileSync(path.join(cwd, 'apps/a.ts'), 'third commit');
    expect(git('add', '.').status).toBe(0);
    const rejected = git('commit', '-m', 'change\n# integrator-fix: commented');
    expect(rejected.status).toBe(1);
    expect(rejected.stderr).toContain('D-475');
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});
