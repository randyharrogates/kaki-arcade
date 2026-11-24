import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { rerun } from './rerun.mjs';
import { expect, it, vi } from 'vitest';

it('NFR-TEST plans production entry points and explicit Chromium phones without launching UAT', () => {
  const lines = execFileSync(process.execPath, ['tools/uat/rerun.mjs', '--dry-run', 'C-29d-production-chip', 'P-08-production-atlas', 'K-12-fullscreen'], { encoding: 'utf8' }).trim().split('\n').map(line => JSON.parse(line) as string[]);
  expect(lines[0]?.slice(1)).toEqual(['tools/uat/run.mjs', 'C-29d-production-chip', '--production', '--phones', '3', '--frames', '--timeout-min', '20', '--max-mb', '32']);
  expect(lines[1]?.slice(1)).toEqual(['tools/uat/run.mjs', 'P-08-production-atlas', '--production', '--phones', '1', '--timeout-min', '20', '--max-mb', '32']);
  expect(lines[2]).toContain('--phone-browser'); expect(lines[2]).toContain('chromium');
});

it('NFR-TEST defaults to the C-45/C-46 rerun-first list', () => {
  const output = execFileSync(process.execPath, ['tools/uat/rerun.mjs', '--dry-run'], { encoding: 'utf8' });
  expect(output.indexOf('C-15-console-e2e')).toBeLessThan(output.indexOf('X-11-tv-selection'));
  for (const slice of ['C-25-detail-benchmark', 'P-05-scores-podium', 'T-17-one-level', 'C-24-sound-unlock']) expect(output).toContain(slice);
});


it.each(['C-29d-production-chip', 'P-08-production-atlas', 'C-14-unsupported-browser'])('NFR-TEST imports the %s production entry without launching its runner', slice => {
  expect(() => execFileSync(process.execPath, ['--input-type=module', '-e', `await import('./uat/slices/${slice}.mjs')`], { encoding: 'utf8' })).not.toThrow();
});

it('NFR-TEST restores evidence and time allowances, including generic slices', () => {
  for (const [slice, mb, minutes] of [['X-11-tv-selection','64','25'], ['X-13-wok-kaki-versus','128','50'], ['T-07-tv-renderer','48','20'], ['P-07-full-match','24','20'], ['C-24-sound-unlock','32','20']]) {
    const args = JSON.parse(execFileSync(process.execPath, ['tools/uat/rerun.mjs','--dry-run',slice ?? ''], {encoding:'utf8'})) as string[];
    expect(args[args.indexOf('--max-mb')+1]).toBe(mb);
    expect(args[args.indexOf('--timeout-min')+1]).toBe(minutes);
    if (slice?.startsWith('X-13')) expect(args).toContain('--frames');
  }
});

it('NFR-TEST refuses a zero-exit child that captures no evidence', async () => {
  const stdout = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
  const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
  const spawn = vi.fn<NonNullable<Parameters<typeof rerun>[1]>>().mockReturnValue({ status: 0 });
  try {
    expect(await rerun(['Z-99-no-evidence'], spawn)).toBe(1);
    expect(spawn).toHaveBeenCalledOnce();
    expect(stderr.mock.calls.flat().join('')).toContain('no evidence captured');
  } finally { stdout.mockRestore(); stderr.mockRestore(); }
});

it('PP-033 plans Steady mode with three phones rather than the generic eight', () => {
  const args = JSON.parse(execFileSync(process.execPath, ['tools/uat/rerun.mjs', '--dry-run', 'P-13-steady-mode'], { encoding: 'utf8' })) as string[];
  expect(args.slice(1)).toEqual(['tools/uat/run.mjs', 'P-13-steady-mode', '--phones', '3', '--timeout-min', '20', '--max-mb', '32']);
});


it.each(['R-07-pause-levels', 'R-06-solo-best', 'R-17-no-answer', 'C-27-local-seat', 'K-01-controller-shell', 'K-02-left-stick', 'K-03-buttons', 'K-05-private-panel', 'K-11-could-not-connect'])('NFR-TEST plans %s with its single-phone design', slice => {
  const args = JSON.parse(execFileSync(process.execPath, ['tools/uat/rerun.mjs', '--dry-run', slice], { encoding: 'utf8' })) as string[];
  expect(args.slice(1)).toEqual(['tools/uat/run.mjs', slice, '--phones', '1', '--timeout-min', '20', '--max-mb', '32']);
});

it('NFR-TEST manifests cover flags named by slice invocation contracts', () => {
  const manifest = JSON.parse(readFileSync('tools/uat/slice-flags.json', 'utf8')) as Record<string, { flags: string[] }>;
  for (const file of readdirSync('uat/slices').filter(file => file.endsWith('.mjs'))) {
    const source = readFileSync(`uat/slices/${file}`, 'utf8');
    const required = [...source.matchAll(/--(?:signal-var|production|max-mb|timeout-min|phones|host-browser|phone-browser)\b/g)].map(match => match[0]);
    const flags = manifest[file.slice(0, -4)]?.flags ?? [];
    for (const flag of required) expect(flags, `${file} requires ${flag}`).toContain(flag);
    for (const match of source.matchAll(/--signal-var\s+([A-Z_]+:[a-z]+)/g)) expect(flags, file).toContain(match[1]);
  }
});

it.each(['K-04-layout-engine','K-06-motion-parts'])('CTRL-003/005/007 plans %s with one legacy iPhone phone and live-session allowance', slice => {
  const args = JSON.parse(execFileSync(process.execPath, ['tools/uat/rerun.mjs', '--dry-run', slice], { encoding: 'utf8' })) as string[];
  expect(args.slice(1)).toEqual(['tools/uat/run.mjs',slice,'--phones','1','--timeout-min','30','--max-mb','64']);
});
