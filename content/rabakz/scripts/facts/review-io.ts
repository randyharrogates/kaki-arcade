import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SLUG_PATTERN } from '../../src/schema';
import { loadGraph } from './load';
import { markdown, sample, upperBound } from './sampling';
import type { ReviewSheet } from './sampling';

export function batchId(batch: string): string {
  if (!SLUG_PATTERN.test(batch)) throw new Error('Invalid batch id');
  return batch;
}
export function writeSample(bank: string, batch: string, n: number, seed: string): ReviewSheet {
  batchId(batch);
  const sheet = sample(loadGraph(bank), batch, n, seed);
  const path = join(bank, 'review', `${batch}.sample`);
  if (existsSync(path + '.json') || existsSync(path + '.md')) throw new Error('Sample already exists; preserve the review evidence');
  mkdirSync(join(bank, 'review'), { recursive: true });
  writeFileSync(path + '.json', JSON.stringify(sheet, null, 2) + '\n'); writeFileSync(path + '.md', markdown(sheet));
  return sheet;
}
export function recordReview(bank: string, file: string, reviewer: string, at: string): number {
  reviewer = reviewer.trim();
  if (!/^[A-Za-z][A-Za-z .'-]{0,40}$/.test(reviewer)) throw new Error('Reviewer must be a plain name');
  const sheet = JSON.parse(readFileSync(file, 'utf8')) as ReviewSheet;
  batchId(sheet.batch);
  if (!Array.isArray(sheet.rows) || !sheet.rows.length) throw new Error('Review sheet is empty');
  const graph = loadGraph(bank); const ids = new Set<string>();
  const expected = sample(graph, sheet.batch, sheet.requested, sheet.seed);
  if (sheet.accepted !== expected.accepted) throw new Error('Accepted count changed');
  const evidence = (row: ReviewSheet['rows'][number]) => ({ question: row.question, fact: row.fact, sources: row.sources, verdicts: row.verdicts });
  if (sheet.rows.length !== expected.rows.length || sheet.rows.some((r, i) => {
    const original = expected.rows[i];
    return !original || JSON.stringify(evidence(r)) !== JSON.stringify(evidence(original));
  })) throw new Error('Unknown, duplicate or changed sample evidence');
  const rows = sheet.rows.map((r) => {
    const q = graph.questions.find((q) => q.id === r.question.id && q.authoring?.batch === sheet.batch);
    if (!q || ids.has(q.id)) throw new Error('Unknown or duplicate sampled question');
    ids.add(q.id);
    if (!['correct', 'wrong'].includes(r.mark) || typeof r.note !== 'string') throw new Error(`Unmarked or invalid row ${q.id}`);
    return { question: q.authoring?.candidateId ?? q.id, check: 'human-review', model: reviewer, verdict: r.mark === 'correct' ? 'pass' : 'fail', reason: r.note.trim() || r.mark, at, sampleQuestion: q.id };
  });
  const path = join(bank, 'facts/verdicts', `${sheet.batch}.jsonl`);
  const old = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const prior = old.split(/\r?\n/).filter(Boolean).map((s) => JSON.parse(s) as { sampleQuestion?: string });
  if (rows.some((r) => prior.some((p) => p.sampleQuestion === r.sampleQuestion))) throw new Error('Human review already recorded; refusing duplicate sample counts');
  if (graph.questions.some((q) => q.authoring?.batch === sheet.batch && q.authoring.writer.trim() === reviewer) || (graph.verdictBatches?.[sheet.batch] ?? []).some((v) => v.check !== 'human-review' && v.model === reviewer)) throw new Error('Reviewer must differ from the writer and batch models');
  mkdirSync(join(bank, 'facts/verdicts'), { recursive: true });
  appendFileSync(path, (old && !old.endsWith('\n') ? '\n' : '') + rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  return rows.length;
}
export function bound(bank: string, batch: string) {
  batchId(batch);
  const graph = loadGraph(bank);
  const accepted = graph.questions.filter((q) => q.authoring?.batch === batch);
  if (!accepted.length) throw new Error('No accepted questions');
  const sheet = JSON.parse(readFileSync(join(bank, 'review', `${batch}.sample.json`), 'utf8')) as ReviewSheet;
  if (accepted.length !== sheet.accepted) throw new Error('Accepted count changed');
  const expected = sample(graph, batch, sheet.requested, sheet.seed);
  if (sheet.batch !== batch || JSON.stringify(sheet.rows.map((r) => r.question)) !== JSON.stringify(expected.rows.map((r) => r.question))) throw new Error('Changed sample evidence');
  let wrong = 0;
  for (const row of sheet.rows) {
    const records = (graph.verdictBatches?.[batch] ?? []).filter((v) => v.check === 'human-review' && v.sampleQuestion === row.question.id);
    if (records.length !== 1 || !['pass', 'fail', 'unsure'].includes(String(records[0]?.verdict))) throw new Error('Expected exactly one recorded human review per sheet row');
    if (records[0]?.verdict !== 'pass') wrong++;
  }
  const sampled = sheet.rows.length;
  const census = sampled === accepted.length && sampled < 30;
  const upper = census && !wrong ? null : upperBound(sampled, wrong);
  const result = { batch, sampled, wrong, upper95: upper, rule: 'At least 30 sampled or a census; any wrong (including unsure) means the whole batch goes back.', outcome: wrong ? 'whole batch goes back' : census ? `census: all ${String(sampled)} read, none wrong` : sampled < 30 ? 'insufficient sample' : 'passes sampling rule' };
  mkdirSync(join(bank, 'review'), { recursive: true }); writeFileSync(join(bank, 'review', `${batch}.bound.json`), JSON.stringify(result, null, 2) + '\n');
  return result;
}
