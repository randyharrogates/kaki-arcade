// RZ-029: deterministic sampling and exact one-sided binomial confidence bound.
import { explain } from './graph';
import type { Graph } from './graph';

function blankMark(): '' | 'correct' | 'wrong' { return ''; }
export function sample(graph: Graph, batch: string, n: number, seed: string) {
  if (!Number.isSafeInteger(n) || n < 1) throw new Error('n must be a positive integer');
  let state = 2166136261;
  for (const c of seed) state = Math.imul(state ^ c.charCodeAt(0), 16777619) >>> 0;
  const random = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const accepted = graph.questions.filter((q) => q.authoring?.batch === batch).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  if (!accepted.length) throw new Error(`No accepted questions for batch ${batch}`);
  for (let i = accepted.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); const a = accepted[i]; const b = accepted[j]; if (a && b) { accepted[i] = b; accepted[j] = a; } }
  return { batch, seed, requested: n, accepted: accepted.length, all: n >= accepted.length, rows: accepted.slice(0, n).map((q) => {
    const evidence = explain(graph, q.id);
    const detail = { question: evidence.question, fact: evidence.fact, sources: evidence.sources, verdicts: evidence.verdicts };
    if (!detail.fact) throw new Error(`Missing fact for ${q.id}`);
    const label = (id: string) => graph.registry.entities.find((e) => e.id === id)?.label ?? id;
    return { ...detail, verdicts: detail.verdicts.filter((v) => v.check !== 'human-review'), labels: { s: label(detail.fact.s), p: detail.fact.p, o: 'entity' in detail.fact.o ? label(detail.fact.o.entity) : detail.fact.o.value }, mark: blankMark(), note: '' };
  }) };
}
export type ReviewSheet = ReturnType<typeof sample>;
export function markdown(sheet: ReviewSheet): string {
  return `# Sample: ${sheet.batch}\n\nSeed: ${sheet.seed}; requested ${String(sheet.requested)}; accepted ${String(sheet.accepted)}; sampled ${String(sheet.rows.length)}.${sheet.all ? ' All accepted questions taken.' : ''}\n\n` + sheet.rows.map((r) => `## ${r.question.id}\n\n${r.question.prompt}\n\n${r.question.options.map((o) => `- ${o}`).join('\n')}\n\nKeyed answer: ${r.question.answer}\n\nFact: ${r.fact?.s ?? ''} (${r.labels.s}) / ${r.labels.p} / ${JSON.stringify(r.fact?.o)} (${r.labels.o})\n\n${r.sources.map((s) => `${s.url}\n> ${s.quote.replace(/\r?\n/g, '\n> ')}`).join('\n\n')}\n\nVerdicts:\n${r.verdicts.map((v) => `- ${String(v.check)} | ${String(v.model)} | ${String(v.verdict)} | ${String(v.reason).replace(/\r?\n/g, ' ')}`).join('\n')}\n\nMark: \n\nNote: \n`).join('\n');
}
/** Solve P[X <= wrong | p] = .05 using log-sum-exp binomial CDF. */
export function upperBound(n: number, wrong: number): number {
  if (!Number.isSafeInteger(n) || n < 1 || !Number.isSafeInteger(wrong) || wrong < 0 || wrong > n) throw new Error('Invalid sample counts');
  if (wrong === n) return 1;
  if (!wrong) return -Math.expm1(Math.log(0.05) / n);
  const cdf = (p: number) => {
    let term = n * Math.log1p(-p); let sum = term;
    for (let k = 1; k <= wrong; k++) { term += Math.log(n - k + 1) - Math.log(k) + Math.log(p) - Math.log1p(-p); const max = Math.max(sum, term); sum = max + Math.log(Math.exp(sum - max) + Math.exp(term - max)); }
    return Math.exp(sum);
  };
  let lo = 0; let hi = 1;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (cdf(mid) > 0.05) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
