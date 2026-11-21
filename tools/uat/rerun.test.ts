import { execFileSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('NFR-TEST plans production entry points and explicit Chromium phones without launching UAT', () => {
  const lines = execFileSync(process.execPath, ['tools/uat/rerun.mjs', '--dry-run', 'C-29d-production-chip', 'P-08-production-atlas', 'K-12-fullscreen'], { encoding: 'utf8' }).trim().split('\n').map(line => JSON.parse(line) as string[]);
  expect(lines[0]?.slice(1)).toEqual(['uat/slices/C-29d-production-chip.mjs', '--phones', '3', '--frames', '--timeout-min', '20', '--max-mb', '32']);
  expect(lines[1]?.slice(1)).toEqual(['uat/slices/P-08-production-atlas.mjs', '--phones', '1', '--timeout-min', '20', '--max-mb', '32']);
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
