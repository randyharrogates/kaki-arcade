import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('TR-051 PERF-024 packs transparent kitchens with full-canvas trim and half alpha', () => {
  const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/assets', '-p', 'test_background_trim.py'], { encoding: 'utf8', timeout: 60_000 });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toContain('OK');
}, 65_000);
