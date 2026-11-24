// Thin filesystem/network orchestration. No source files are rewritten: only append splices.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildBank } from '../../src/build';
import type { SourceFile, SourceQuestion } from '../../src/schema';
import { fetchSourcePage } from './source-page';
import { approvedSource, effectiveFactId } from '../../src/facts';
import type { FactQuestion } from '../../src/facts';
import { duplicateJsonKey } from '../../src/text';
import { readInput, packagePaths } from '../io';
import { loadGraph } from './load';
import type { Graph } from './graph';
import { bankVectors, similar } from './embeddings';
import type { Embedder } from './embeddings';
import { USER_AGENT, politeFetch } from './resolve';
import type { Fetch, RateLimit } from './resolve';
import { candidateShape, canEvaluate, canonicalCandidate, evaluate, extractText, parseVerdicts, report } from './intake';
import type { Candidate, Result, Observation } from './intake';

export const hash = (s: string): string => createHash('sha256').update(s).digest('hex');
export interface IntakeOptions { readonly bank: string; readonly batch: string; readonly today: string; readonly dryRun: boolean; readonly fixtures?: string; readonly verdicts?: string }
export interface IntakeDependencies { readonly embedder?: Embedder; readonly fetch?: Fetch; readonly rate?: RateLimit; readonly afterFactsWrite?: () => void }
/** Fixture routing is explicit; an unrecorded URL fails closed and never goes to the network. */
export function fixtureFetch(dir: string): Fetch {
  const routes = JSON.parse(readFileSync(join(dir, 'intake-routes.json'), 'utf8')) as Record<string, { status: number; file: string }>;
  return (url) => {
    const route = routes[url];
    if (!route) return Promise.reject(new Error(`No HTTP fixture for ${url}`));
    const body = readFileSync(join(dir, route.file), 'utf8');
    return Promise.resolve({ ok: route.status >= 200 && route.status < 300, json: () => Promise.resolve(body) });
  };
}

export function appendQuestions(input: string, rows: readonly SourceQuestion[]): string {
  if (!rows.length) return input;
  const parsed = JSON.parse(input) as SourceFile;
  const start = /"questions"\s*:\s*\[/.exec(input);
  if (!start) throw new Error('No questions array');
  const open = start.index + start[0].length - 1;
  let depth = 1; let quoted = false; let escape = false; let end = open + 1;
  for (; end < input.length; end++) {
    const ch = input[end];
    if (quoted) { if (escape) escape = false; else if (ch === '\\') escape = true; else if (ch === '"') quoted = false; }
    else if (ch === '"') quoted = true;
    else if (ch === '[') depth++;
    else if (ch === ']' && --depth === 0) break;
  }
  if (end === input.length) throw new Error('Unclosed questions array');
  const pretty = input.includes('\n'); const newline = input.includes('\r\n') ? '\r\n' : '\n';
  const indent = /\n([\t ]+)"category"/.exec(input)?.[1] ?? '  ';
  const serialised = rows.map((q) => pretty ? JSON.stringify(q, null, indent).split('\n').map((line) => indent + indent + line).join(newline) : JSON.stringify(q)).join(',' + (pretty ? newline : ''));
  return input.slice(0, end).trimEnd() + (parsed.questions.length ? ',' : '') + (pretty ? newline : '') + serialised + (pretty ? newline + indent : '') + input.slice(end);
}

export function nextId(questions: readonly SourceQuestion[], category: string, reserved: ReadonlySet<string> = new Set(), prefixes: Readonly<Record<string, string>> = {}): string {
  const sequences = questions.flatMap((q) => { const m = /^(.*)-(\d{4,})$/.exec(q.id); return m && !['otdb', 'pic'].includes(m[1] ?? '') ? [{ prefix: m[1] ?? category, digits: m[2] ?? '0000' }] : []; });
  const prefix = sequences[0]?.prefix ?? prefixes[category];
  if (!prefix) throw new Error(`No in-house id prefix for ${category}`);
  const matching = sequences.filter((v) => v.prefix === prefix);
  let number = Math.max(0, ...matching.map((v) => Number(v.digits))) + 1;
  let id: string;
  do { id = `${prefix}-${String(number++).padStart(matching[0]?.digits.length ?? 4, '0')}`; } while (reserved.has(id));
  return id;
}
function appendJsonl(file: string, rows: readonly unknown[]): void {
  if (!rows.length) return;
  const old = readFileSync(file, 'utf8');
  appendFileSync(file, (old && !old.endsWith('\n') ? '\n' : '') + rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
}
export async function intake(input: unknown, options: IntakeOptions, dependencies: IntakeDependencies = {}) {
  if (options.verdicts && !options.fixtures) throw new Error('--verdicts requires --http-fixtures');
  return runIntakeSteps(input, options, dependencies);
}

async function runIntakeSteps(input: unknown, options: IntakeOptions, dependencies: IntakeDependencies) {
  if (!Array.isArray(input)) throw new Error('Candidates file must contain an array');
  const graph = loadGraph(options.bank);
  const paths = packagePaths(options.bank); const buildInput = readInput(paths);
  const context = { pictures: buildInput.pictures, blocklist: buildInput.blocklist };
  const envelopeFaults = new Map<Candidate, string[]>();
  const results: Result[] = []; const candidates: Candidate[] = []; const ids = new Set<string>();
  const rawCandidates = new Map<string, unknown>();
  const idCounts = new Map<string, number>();
  for (const value of input as unknown[]) if (typeof value === 'object' && value !== null && 'candidateId' in value && typeof value.candidateId === 'string') idCounts.set(value.candidateId, (idCounts.get(value.candidateId) ?? 0) + 1);
  for (const [i, value] of (input as unknown[]).entries()) {
    const faults = candidateShape(value, options.batch);
    const candidateId = typeof value === 'object' && value !== null && 'candidateId' in value && typeof value.candidateId === 'string' ? value.candidateId : `invalid-${String(i + 1)}`;
    rawCandidates.set(candidateId, value);
    if ((idCounts.get(candidateId) ?? 0) > 1) faults.push('duplicate candidateId in batch'); ids.add(candidateId);
    // Invalid envelopes cannot safely supply missing data to dependent gates. Recoverable
    // envelope faults still run every gate, alongside all existing question validation.
    const runnable = canEvaluate(value) && !faults.some((f) => f.startsWith('fact needs') || f === 'invalid new entities');
    if (!runnable && !faults.length) faults.push('question needs string prompt, answer and options');
    if (!runnable) results.push({ candidateId, outcome: 'review', faults: faults.map((reason) => ({ check: 'structure', reason, outcome: 'review' })) });
    else { candidates.push(value); envelopeFaults.set(value, faults); }
  }
  const verdictPath = options.verdicts ?? join(paths.facts, 'verdicts', `${options.batch}.jsonl`);
  const verdictData = parseVerdicts(existsSync(verdictPath) ? readFileSync(verdictPath, 'utf8') : '', ids);
  const rawFetch: Fetch = dependencies.fetch ?? (options.fixtures ? fixtureFetch(options.fixtures) : async (url, init) => {
    const response = await fetch(url, init); return { status: response.status, headers: response.headers, ok: response.ok, json: async () => response.text() };
  });
  // Dry runs share the bank limiter; timestamps are not bank data.
  const rate = dependencies.rate;
  const cacheDir = join(options.bank, '.facts-cache');
  const client = rate ? politeFetch(rawFetch, rate.now, rate.wait, rate.dir) : politeFetch(rawFetch, undefined, undefined, join(cacheDir, 'ratelimit'));
  const pages = new Map<string, { text?: string; error?: string; finalUrl?: string }>();
  const fetchData = async (url: string): Promise<unknown> => {
    const response = await client(url, { redirect: 'manual', headers: { 'User-Agent': USER_AGENT } });
    if (!response.ok || (response.status !== undefined && response.status >= 300 && response.status < 400)) throw new Error('HTTP fetch failed (non-2xx)');
    return response.json();
  };
  for (const c of candidates) for (const source of c.sources) {
    if (pages.has(source.url) || !approvedSource(source.url, graph.registry.sources)) continue;
    try {
      const { body, ...metadata } = await fetchSourcePage(source.url, graph.registry.sources, client);
      const text = extractText(body); pages.set(source.url, { text, ...metadata });
      mkdirSync(join(cacheDir, 'pages'), { recursive: true }); writeFileSync(join(cacheDir, 'pages', hash(source.url)), body);
    } catch (e) { pages.set(source.url, { error: e instanceof Error ? e.message : String(e) }); }
  }
  const embedder = dependencies.embedder ?? await (await import('./embed-minilm')).createMiniLM();
  const bank: SourceQuestion[] = [...graph.questions];
  const vectors = await bankVectors(bank, embedder, cacheDir, options.dryRun);
  const prefixes = JSON.parse(readFileSync(join(paths.facts, 'id-prefixes.json'), 'utf8')) as Record<string, string>;
  const reserved = new Set([...graph.questions.map((q) => q.id), ...buildInput.facts.manifest.ids]);
  let working: Graph = graph;
  const fileTexts = new Map(readdirSync(paths.sources).filter((f) => f.endsWith('.json')).map((f) => [f, readFileSync(join(paths.sources, f), 'utf8')]));
  const additions = new Map<string, SourceQuestion[]>();
  let factNumber = Math.max(0, ...graph.registry.facts.map((f) => Number(/^fact-(\d+)$/.exec(f.id)?.[1] ?? 0)));
  const observations = new Map<string, Observation>();
  for (const c of candidates) {
    const file = `${c.question.category}.json`; const sourceText = fileTexts.get(file);
    const source = sourceText ? JSON.parse(sourceText) as SourceFile : { category: c.question.category, title: 'Unknown target', questions: [] };
    const newQuestions = additions.get(file) ?? [];
    const id = sourceText ? nextId([...source.questions, ...newQuestions], c.question.category, reserved, prefixes) : `invalid-${c.candidateId}`;
    const factId = `fact-${String(factNumber + 1).padStart(6, '0')}`;
    const ownId = `candidate-${c.candidateId}`;
    const others = bank.filter((q) => q.id !== ownId && !(q.authoring?.batch === options.batch && q.authoring.candidateId === c.candidateId));
    const otherVectors = vectors.filter((_, i) => { const q = bank[i]; return q && q.id !== ownId && !(q.authoring?.batch === options.batch && q.authoring.candidateId === c.candidateId); });
    const similarity = await similar(others, otherVectors, embedder, c.question.prompt, c.question.options, 5, c.question.answer);
    let claims: unknown; let claimsError: string | undefined;
    let proposed: Candidate['fact'] | undefined;
    try { proposed = canonicalCandidate(c, working).fact; } catch { /* evaluate reports entity faults */ }
    try {
      const property = proposed && working.registry.relations[proposed.p]?.wikidata;
      if (proposed && property && proposed.s.startsWith('wd:')) {
        const url = `https://www.wikidata.org/w/api.php?${new URLSearchParams({ action: 'wbgetclaims', entity: proposed.s.slice(3), property, format: 'json' }).toString()}`;
        const data = await fetchData(url); claims = typeof data === 'string' ? JSON.parse(data) as unknown : data;
      }
    } catch (e) { claimsError = String(e); }
    const priorFact = proposed && working.registry.facts.find((f) => f.verdicts === options.batch && JSON.stringify({ s: f.s, p: f.p, o: f.o }) === JSON.stringify({ s: proposed.s, p: proposed.p, o: proposed.o }) && !working.questions.some((q) => effectiveFactId(q, working.registry) === f.id));
    const evaluationGraph = priorFact ? { ...working, registry: { ...working.registry, facts: working.registry.facts.filter((f) => f !== priorFact) } } : working;
    const observation = { pages, claims, ...(claimsError ? { claimsError } : {}), similarity };
    observations.set(c.candidateId, observation);
    let result = evaluate(c, evaluationGraph, observation, verdictData.verdicts, context, options.today, id, factId, hash);
    const envelope = envelopeFaults.get(c) ?? [];
    if (envelope.length) result = { ...result, outcome: result.outcome === 'rejected' ? 'rejected' : 'review', faults: [...result.faults, ...envelope.map((reason) => ({ check: 'structure', reason, outcome: 'review' as const }))] };
    if (!sourceText && result.outcome !== 'already-accepted') result = { ...result, outcome: result.outcome === 'rejected' ? 'rejected' : 'review', faults: [...result.faults, { check: 'structure', reason: 'unknown target category', outcome: 'review' }] };
    if (verdictData.errors.length && result.outcome !== 'already-accepted') result = { ...result, outcome: result.outcome === 'rejected' ? 'rejected' : 'review', faults: [...result.faults, { check: 'verdict-file', reason: verdictData.errors.join('; '), outcome: 'review' }] };
    results.push(result);
    if (result.outcome === 'accepted' && !verdictData.errors.length && result.question && result.fact) {

      if (priorFact) result = { ...result, fact: priorFact, question: { ...result.question, factId: priorFact.id }, entities: [] };
      results[results.length - 1] = result;
      if (!result.question || !result.fact) throw new Error('Missing accepted data');
      reserved.add(id); bank.push(result.question);
      vectors.push(...await bankVectors([result.question], embedder, cacheDir, options.dryRun));
      factNumber++; newQuestions.push(result.question); additions.set(file, newQuestions);
      working = { ...working, questions: [...working.questions, { ...result.question, source: result.question.source, category: c.question.category, file } as FactQuestion],
        registry: { ...working.registry, facts: priorFact ? working.registry.facts : [...working.registry.facts, result.fact], entities: [...working.registry.entities, ...result.entities ?? []] } };
    }
  }
  const buildErrors: ReturnType<typeof buildBank>['problems'][number][] = [];
  const ownsError = (p: ReturnType<typeof buildBank>['problems'][number], r: Result): boolean =>
    (p.question !== undefined && [r.question?.id, r.candidateId, r.fact?.id].includes(p.question)) ||
    (r.fact !== undefined && p.file.split(/\s+/).includes(r.fact.id));
  for (;;) {
    const stagedFiles = buildInput.files.map((file) => ({ ...file, text: appendQuestions(file.text, additions.get(file.name) ?? []) }));
    const preflight = buildBank({ ...buildInput, files: stagedFiles, facts: { ...buildInput.facts, registry: working.registry } });
    const errors = preflight.problems.filter((p) => p.severity === 'error');
    if (!errors.length) break;
    const blamed = results.filter((r) => r.outcome === 'accepted' && errors.some((p) => ownsError(p, r)));
    if (!blamed.length) {
      buildErrors.push(...errors);
      for (let i = 0; i < results.length; i++) {
        const r = results[i]; if (r?.outcome === 'accepted') results[i] = { ...r, outcome: 'review', faults: [...r.faults, { check: 'build', reason: 'unattributed preflight error: ' + errors.map((p) => p.rule + ': ' + p.message).join('; '), outcome: 'review' }] };
      }
      additions.clear(); working = graph; break;
    }
    for (const r of blamed) {
      const own = errors.filter((p) => ownsError(p, r));
      results[results.indexOf(r)] = { ...r, outcome: 'review', faults: [...r.faults, ...own.map((p) => ({ check: 'build', reason: `${p.rule}: ${p.message}`, outcome: 'review' as const }))] };
    }
    additions.clear(); working = graph;
    for (const r of results.filter((r) => r.outcome === 'accepted')) {
      const c = candidates.find((c) => c.candidateId === r.candidateId);
      const observation = observations.get(r.candidateId);
      if (!c || !observation || !r.question || !r.fact) throw new Error('Missing staged candidate');
      const fresh = evaluate(c, working, observation, verdictData.verdicts, context, options.today, r.question.id, r.fact.id, hash);
      results[results.indexOf(r)] = fresh;
      if (fresh.outcome !== 'accepted' || !fresh.question || !fresh.fact) continue;
      if (!fresh.question.source) throw new Error('Missing staged source');
      const file = `${c.question.category}.json`;
      additions.set(file, [...additions.get(file) ?? [], fresh.question]);
      working = { ...working, questions: [...working.questions, { ...fresh.question, source: fresh.question.source, category: c.question.category, file }],
        registry: { ...working.registry, facts: [...working.registry.facts, fresh.fact], entities: [...working.registry.entities, ...fresh.entities ?? []] } };
    }
  }
  if (!options.dryRun) {
    appendJsonl(join(paths.facts, 'entities.jsonl'), working.registry.entities.slice(graph.registry.entities.length));
    appendJsonl(join(paths.facts, 'facts.jsonl'), working.registry.facts.slice(graph.registry.facts.length));
    dependencies.afterFactsWrite?.();
    for (const [file, rows] of additions) writeFileSync(join(paths.sources, file), appendQuestions(fileTexts.get(file) ?? '', rows));
    mkdirSync(join(options.bank, 'review'), { recursive: true });
    writeFileSync(join(options.bank, 'review', `${options.batch}.json`), JSON.stringify({ batch: options.batch, errors: verdictData.errors, candidates: results.filter((r) => r.outcome === 'review' || r.outcome === 'rejected').map((r) => ({ ...r, candidate: rawCandidates.get(r.candidateId) })) }, null, 2) + '\n');
  }
  return report(results, [...verdictData.errors, ...buildErrors.map((p) => `${p.rule}: ${p.message}`)]);
}
export function readCandidates(file: string): unknown {
  const input = readFileSync(resolve(file), 'utf8');
  const duplicate = duplicateJsonKey(input); if (duplicate) throw new Error(`Duplicate candidate key: ${duplicate}`);
  return JSON.parse(input) as unknown;
}
