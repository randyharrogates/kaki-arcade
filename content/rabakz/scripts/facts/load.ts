import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { FactQuestion } from '../../src/facts';
import type { SourceFile } from '../../src/schema';
import { readFacts } from '../facts-io';
import type { Graph } from './graph';

export function loadGraph(root: string): Graph {
  const questions = readdirSync(join(root, 'src/questions')).filter((f) => f.endsWith('.json')).sort().flatMap((file) => {
    const data = JSON.parse(readFileSync(join(root, 'src/questions', file), 'utf8')) as SourceFile;
    return data.questions.map((q): FactQuestion => {
      const source = q.source ?? data.defaultSource;
      if (!source) throw new Error(`${file}: missing question source for ${q.id}`);
      return { ...q, source, category: data.category, file };
    });
  });
  const verdictDir = join(root, 'facts/verdicts');
  const verdictBatches: Record<string, { question: string }[]> = {};
  const verdicts = existsSync(verdictDir) ? readdirSync(verdictDir).filter((f) => f.endsWith('.jsonl')).sort().flatMap((file) => readFileSync(join(verdictDir, file), 'utf8').split(/\r?\n/).flatMap((line, i) => {
    if (!line.trim()) return [];
    try {
      const row = JSON.parse(line) as { question: string };
      (verdictBatches[file.slice(0, -6)] ??= []).push(row);
      return [row];
    }
    catch (error) { throw new Error(`${file}:${String(i + 1)}: malformed verdict`, { cause: error }); }
  })) : [];
  return { registry: readFacts(join(root, 'facts')).registry, questions, verdicts, verdictBatches };
}
