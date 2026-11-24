import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AssetManifest } from './manifest.js';

// Existing test-runner limits, not budgets (D-259); each asset module now has its own case.
const pipelineTimeoutMs = 156_000;
// The test outlives its child by 13 s, so a child killed at its own limit is reported as killed.
const childMarginMs = 13_000;
function childFailure(result: ReturnType<typeof spawnSync>, timeoutMs: number) {
  return `Python child ${result.signal ? 'was killed' : 'exited'}: status=${String(result.status)}, signal=${String(result.signal)}, timeout=${String(timeoutMs)} ms, error=${String(result.error)}\n${String(result.stderr)}`;
}

// Match unittest discovery's module set and ordering, retaining every Python case.
const moduleCounts = new Map<string, number>();
const assetTestModules = readdirSync(new URL('./', import.meta.url)).filter(file => /^test_.*\.py$/.test(file)).sort();

describe('PERF-023/024 asset pipeline', () => {
  it('discovers the asset pipeline Python tests (PERF-023/024)', () => {
    expect(assetTestModules.length).toBeGreaterThan(0);
  });
  it.each(assetTestModules)('packs, reconstructs, downsamples, checks budgets and validates manifests: %s', module => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/assets', '-p', module], { timeout: pipelineTimeoutMs, encoding: 'utf8' });
    const count = Number(/Ran (\d+) tests?/.exec(result.stderr)?.[1]);
    moduleCounts.set(module, count);
    process.stdout.write(JSON.stringify({ assetModule: module, tests: count }) + '\n');
    expect(result.status, childFailure(result, pipelineTimeoutMs)).toBe(0);
    // unittest uses singular 'test' for one-case modules; still require a positive count.
    expect(result.stderr).toMatch(/Ran [1-9]\d* tests?\b/);
    expect(result.stderr).toMatch(/\nOK\b/);
  }, pipelineTimeoutMs + childMarginMs);
  it('matches the complete unittest discovery count (PERF-023/024)', () => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/assets'], { timeout: pipelineTimeoutMs, encoding: 'utf8' });
    expect(result.status, childFailure(result, pipelineTimeoutMs)).toBe(0);
    expect(result.stderr).toMatch(/Ran [1-9]\d* tests?\b/);
    expect(result.stderr).toMatch(/\nOK\b/);
    expect(moduleCounts.size).toBe(assetTestModules.length);
    const summed = [...moduleCounts.values()].reduce((total, count) => total + count, 0);
    const discovered = Number(/Ran (\d+) tests?/.exec(result.stderr)?.[1]);
    process.stdout.write(JSON.stringify({ assetDiscovery: true, summed, discovered }) + '\n');
    expect(summed).toBe(discovered);
  }, pipelineTimeoutMs + childMarginMs);
  it('validates cook choreography without Blender', () => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/blender', '-p', 'test_cook_poses.py'], { timeout: 60_000, encoding: 'utf8' });
    expect(result.status, childFailure(result, 60_000)).toBe(0);
    expect(result.stderr).toMatch(/Ran 19 tests/);
    expect(result.stderr).toMatch(/\nOK\b/);
  }, 90_000);
  it('validates card pixels and palette mutations', () => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/blender', '-p', 'test_card_checks.py'], { timeout: 60_000, encoding: 'utf8' });
    expect(result.status, childFailure(result, 60_000)).toBe(0);
    expect(result.stderr).toMatch(/Ran 3 tests/);
    expect(result.stderr).toContain('OK');
  }, 90_000);
  it('validates effect geometry and seamless loops without Blender', () => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/blender', '-p', 'test_effect_geometry.py'], { timeout: 60_000, encoding: 'utf8' });
    expect(result.status, childFailure(result, 60_000)).toBe(0);
    expect(result.stderr).toMatch(/Ran 4 tests/);
    expect(result.stderr).toMatch(/\nOK\b/);
  }, 90_000);
  it('validates step icon geometry and mutation gates without Blender', () => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/blender', '-p', 'test_step_icon_geometry.py'], { timeout: 60_000, encoding: 'utf8' });
    expect(result.status, childFailure(result, 60_000)).toBe(0);
    expect(result.stderr).toMatch(/Ran [1-9]\d* tests/);
    expect(result.stderr).toMatch(/\nOK\b/);
  }, 90_000);
  it('validates level projections, collision and safe margins without Blender', () => {
    const result = spawnSync('python3', ['-m', 'unittest', 'discover', '-s', 'tools/blender', '-p', 'test_levels.py'], { timeout: 60_000, encoding: 'utf8' });
    expect(result.status, childFailure(result, 60_000)).toBe(0);
    expect(result.stderr).toMatch(/Ran [1-9]\d* tests/);
    expect(result.stderr).toMatch(/\nOK\b/);
  }, 90_000);
  it('exports the runtime manifest shape without a workspace package', () => {
    const empty: AssetManifest = {
      version: 1, alphaMode: 'straight', mipmaps: false, halfRule: 'divide geometry by two', atlases: [], sets: {}, rounds: {},
      totals: { full: { bytes: 0, gpuBytes: 0 }, half: { bytes: 0, gpuBytes: 0 } },
    };
    expect(empty.version).toBe(1);
  });
});
