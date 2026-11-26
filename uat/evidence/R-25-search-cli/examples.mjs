import { readFileSync, writeFileSync } from 'node:fs';
import { runFacts } from '../scripts/facts.ts';
import { loadGraph } from '../scripts/facts/load.ts';
const root = new URL('..', import.meta.url).pathname;
const graph = loadGraph(root);
const fake = { model: 'r25-fake-word-hash', embed: async (texts) => texts.map((text) => {
  const vector = new Float32Array(32);
  for (const word of text.split(/\W+/)) { let hash = 0; for (const char of word) hash = (hash * 31 + char.charCodeAt(0)) >>> 0; vector[hash % 32]++; }
  return vector;
}) };
const fixture = JSON.parse(readFileSync(new URL('../fixtures/http/wikidata-canberra.json', import.meta.url), 'utf8'));
const fetch = async () => ({ ok: true, json: async () => fixture });
const examples = {};
for (const args of [
 ['coverage', '--category', graph.questions[0].category, '--entity-type', 'city', '--json'],
 ['check-fact', 'Australia', 'capital', 'Canberra', '--json'],
 ['explain', graph.questions[0].id, '--json'],
 ['distractors', 'fact-000123', '--json'],
 ['similar', 'What is the capital of Australia?', '--options', 'Canberra,Sydney,Perth,Darwin', '--k', '3', '--json'],
 ['resolve', 'Canberra', '--json']
]) examples[args[0]] = { args, ...await runFacts(args, { graph, embedder: fake, fetch, cacheDir: root + '.facts-cache' }) };
writeFileSync(new URL('examples.json', import.meta.url), JSON.stringify(examples, null, 2));
process.stdout.write(JSON.stringify(examples, null, 2) + '\n');
