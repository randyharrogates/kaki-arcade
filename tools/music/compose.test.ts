import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('PLAT-036 validates PCM seams, loudness, determinism and scores', () => {
  const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/music'], { encoding: 'utf8', timeout: 55_000 });
  expect(result.status, `${String(result.error)}\n${result.stderr}`).toBe(0);
  expect(result.stderr).toContain('OK');
}, 60_000);
