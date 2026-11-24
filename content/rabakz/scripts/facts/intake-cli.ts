import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { intake, readCandidates } from './intake-io';
import type { IntakeDependencies } from './intake-io';
import { SLUG_PATTERN } from '../../src/schema';

export async function runIntake(args: readonly string[], dependencies: IntakeDependencies = {}): Promise<{ code: number; text: string }> {
  try {
    const values = args.filter((a) => a !== '--'); const file = values.shift();
    const flags = new Map<string, string>(); let dryRun = false;
    for (let i = 0; i < values.length; i++) {
      const key = values[i] ?? '';
      if (key === '--dry-run' && !dryRun) { dryRun = true; continue; }
      const value = values[++i];
      if (!['--batch', '--bank', '--today', '--http-fixtures', '--verdicts'].includes(key) || flags.has(key) || !value || value.startsWith('--')) return { code: 2, text: `Invalid option ${key}\n` };
      flags.set(key, value);
    }
    const batch = flags.get('--batch'); const today = flags.get('--today') ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    if (!file || file.startsWith('--') || !batch || !SLUG_PATTERN.test(batch) || !/^\d{4}-\d\d-\d\d$/.test(today) || !Number.isFinite(Date.parse(today)) || new Date(today).toISOString().slice(0, 10) !== today) return { code: 2, text: 'Usage: facts:intake candidates.json --batch ID [--dry-run] [--bank DIR] [--today YYYY-MM-DD]\n' };
    if (flags.has('--verdicts') && !flags.has('--http-fixtures')) return { code: 2, text: '--verdicts requires --http-fixtures\n' };
    const fixtures = flags.get('--http-fixtures'); const verdictFile = flags.get('--verdicts');
    const result = await intake(readCandidates(file), { bank: resolve(flags.get('--bank') ?? resolve(import.meta.dirname, '../..')), batch, today, dryRun, ...(fixtures ? { fixtures } : {}), ...(verdictFile ? { verdicts: verdictFile } : {}) },
      dependencies);
    return { code: result.errors.length ? 1 : 0, text: JSON.stringify(result, null, 2) + '\n' };
  } catch (e) { return { code: 1, text: `${e instanceof Error ? e.message : String(e)}\n` }; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await runIntake(process.argv.slice(2)); process.stdout.write(result.text); process.exitCode = result.code;
}
