// RZ-027, RZ-036: audit reports only; dates are supplied by the caller.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchSourcePage } from './source-page';
import { optionKey } from '../../src/text';
import { approvedSource, validateFacts, effectiveFactId } from '../../src/facts';
import type { BaseManifest } from '../../src/facts';
import { readFacts } from '../facts-io';
import { hash, fixtureFetch } from './intake-io';
import { extractText, quoteFound } from './intake';
import { loadGraph } from './load';
import type { Graph } from './graph';
import { politeFetch } from './resolve';
import type { Fetch, RateLimit } from './resolve';

export function audit(graph: Graph, manifest: BaseManifest, today: string) {
  const diagnostics = validateFacts(graph.questions, graph.registry, manifest, hash);
  const conflicts = diagnostics.filter((p) => p.rule === 'fact-conflict');
  const conflictFacts = new Set<string>();
  const claims = new Map<string, { id: string; object: string }[]>();
  for (const f of graph.registry.facts) {
    const sides = [{ subject: f.s, relation: f.p, object: 'entity' in f.o ? `e:${f.o.entity}` : `v:${optionKey(f.o.value)}` }];
    const inverse = graph.registry.relations[f.p]?.inverse;
    if (inverse && 'entity' in f.o) sides.push({ subject: f.o.entity, relation: inverse, object: `e:${f.s}` });
    for (const side of sides) {
      if (graph.registry.relations[side.relation]?.manyValued) continue;
      const key = JSON.stringify([side.subject, side.relation]); const prior = claims.get(key) ?? [];
      for (const other of prior) if (other.id !== f.id && other.object !== side.object) { conflictFacts.add(other.id); conflictFacts.add(f.id); }
      prior.push({ id: f.id, object: side.object }); claims.set(key, prior);
    }
  }
  return { today, overdue: graph.registry.facts.filter((f) => f.recheckBy && f.recheckBy < today).map((f) => ({ fact: f.id, recheckBy: f.recheckBy })),
    conflicts, questions: graph.questions.flatMap((q) => { const fact = effectiveFactId(q, graph.registry); return fact && conflictFacts.has(fact) ? [{ question: q.id, fact }] : []; }),
    baseWarnings: diagnostics.filter((p) => p.severity === 'warning' && ['fact-repeat', 'fact-conflict'].includes(p.rule)) };
}
export async function writeAudit(bank: string, today: string, refetch: boolean, fixtures?: string, dependencies: { fetch?: Fetch; rate?: RateLimit } = {}) {
  const graph = loadGraph(bank); const { manifest } = readFacts(join(bank, 'facts'));
  const failures: { fact: string; url: string; reason: string; check?: string }[] = [];
  const fetchedSources: { url: string; finalUrl: string }[] = [];
  if (refetch) {
    const raw: Fetch = dependencies.fetch ?? (fixtures ? fixtureFetch(fixtures) : async (url, init) => { const r = await fetch(url, init); return { status: r.status, headers: r.headers, ok: r.ok, json: () => r.text() }; });
    const rate = dependencies.rate;
    const client = rate ? politeFetch(raw, rate.now, rate.wait, rate.dir) : politeFetch(raw, undefined, undefined, join(bank, '.facts-cache/ratelimit'));
    const pages = new Map<string, { text: string } | { error: string }>();
    for (const f of graph.registry.facts) for (const source of f.sources) {
      if (!approvedSource(source.url, graph.registry.sources)) { failures.push({ fact: f.id, url: source.url, check: 'source-domain', reason: 'source-domain' }); continue; }
      if (!source.quote.trim()) { failures.push({ fact: f.id, url: source.url, reason: 'no quote recorded' }); continue; }
      if (!pages.has(source.url)) {
        try {
          const { body, finalUrl } = await fetchSourcePage(source.url, graph.registry.sources, client);
          if (finalUrl) fetchedSources.push({ url: source.url, finalUrl });
          pages.set(source.url, { text: extractText(body) });
        } catch (e) { pages.set(source.url, { error: e instanceof Error ? e.message : String(e) }); }
      }
      const page = pages.get(source.url);
      if (page && ('error' in page || !quoteFound(page.text, source.quote))) failures.push({ fact: f.id, url: source.url, ...('error' in page ? { check: 'source-fetch' } : {}), reason: 'error' in page ? page.error : 'quote no longer appears' });
    }
  }
  const report = { ...audit(graph, manifest, today), refetched: refetch, sourceFailures: failures, fetchedSources };
  mkdirSync(join(bank, 'review'), { recursive: true }); writeFileSync(join(bank, 'review', `audit-${today}.json`), JSON.stringify(report, null, 2) + '\n');
  return report;
}
export function factStats(graph: Graph, manifest: BaseManifest, today: string): string {
  const base = new Set(manifest.ids); const facts = graph.registry.facts;
  const end = new Date(today + 'T00:00:00Z'); end.setUTCDate(end.getUTCDate() + 90); const until = end.toISOString().slice(0, 10);
  const tier1 = facts.filter((f) => f.sources.some((s) => approvedSource(s.url, graph.registry.sources)?.tier === 1)).length;
  const mapped = graph.questions.filter((q) => effectiveFactId(q, graph.registry)).length;
  return '\nFact registry (RZ-027, RZ-036)\n' + [...new Set(graph.questions.map((q) => q.category))].sort().map((category) => `Facts in ${category}: ${String(new Set(graph.questions.filter((q) => q.category === category && effectiveFactId(q, graph.registry)).map((q) => effectiveFactId(q, graph.registry))).size)}\n`).join('') +
    `Questions with factId: ${String(mapped)}; without factId: ${String(graph.questions.length - mapped)}\nFacts with tier-1 source: ${String(tier1)}/${String(facts.length)} (${(facts.length ? tier1 / facts.length * 100 : 0).toFixed(1)}%)\nBase questions: ${String(graph.questions.filter((q) => base.has(q.id)).length)}; post-base questions: ${String(graph.questions.filter((q) => !base.has(q.id)).length)}\nVolatile facts due in next 90 days (${today} to ${until}, inclusive): ${String(facts.filter((f) => graph.registry.relations[f.p]?.volatile && f.recheckBy && f.recheckBy >= today && f.recheckBy <= until).length)}\n`;
}
