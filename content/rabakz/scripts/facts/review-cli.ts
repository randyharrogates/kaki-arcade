import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { bound, recordReview, writeSample } from './review-io';
import { writeAudit } from './audit';

import { dateArgument, todayDefault } from './date';
export { dateArgument, todayDefault } from './date';
export async function runReview(args: readonly string[]): Promise<{ code: number; text: string }> {
  try {
    const values = args.filter((v) => v !== '--'); const command = values.shift();
    const positional = command === 'audit' ? undefined : values.shift();
    const flags = new Map<string, string>(); let refetch = false;
    const allowed = command === 'sample' ? ['--bank', '--n', '--seed'] : command === 'record-review' ? ['--bank', '--reviewer'] : command === 'bound' ? ['--bank'] : command === 'audit' ? ['--bank', '--today', '--http-fixtures'] : [];
    for (let i = 0; i < values.length; i++) {
      const key = values[i] ?? '';
      if (key === '--refetch' && command === 'audit' && !refetch) { refetch = true; continue; }
      const value = values[++i];
      if (!allowed.includes(key) || flags.has(key) || value === undefined || value.startsWith('--')) return { code: 2, text: `Invalid option ${key}\n` };
      flags.set(key, value);
    }
    const bank = resolve(flags.get('--bank') ?? resolve(import.meta.dirname, '../..'));
    let result: unknown;
    if (command === 'sample' && positional && flags.has('--n') && flags.has('--seed')) {
      const sheet = writeSample(bank, positional, Number(flags.get('--n')), flags.get('--seed') ?? '');
      result = { batch: sheet.batch, sampled: sheet.rows.length, accepted: sheet.accepted, message: sheet.all ? 'All accepted questions taken.' : 'Seeded sample written.' };
    } else if (command === 'record-review' && positional && flags.has('--reviewer')) result = { recorded: recordReview(bank, positional, flags.get('--reviewer') ?? '', new Date().toISOString()) };
    else if (command === 'bound' && positional) result = bound(bank, positional);
    else if (command === 'audit') result = await writeAudit(bank, dateArgument(flags.get('--today') ?? todayDefault()), refetch, flags.get('--http-fixtures'));
    else return { code: 2, text: 'Usage: sample BATCH --n N --seed S | record-review SHEET --reviewer NAME | bound BATCH | audit [--today DATE] [--refetch]; optional --bank DIR\n' };
    return { code: 0, text: JSON.stringify(result, null, 2) + '\n' };
  } catch (e) { return { code: 1, text: `${e instanceof Error ? e.message : String(e)}\n` }; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { const result = await runReview(process.argv.slice(2)); process.stdout.write(result.text); process.exitCode = result.code; }
