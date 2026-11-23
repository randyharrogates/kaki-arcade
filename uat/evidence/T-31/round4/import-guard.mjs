import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const original = readFileSync(new URL('./pre-T30-main.txt', import.meta.url), 'utf8').split('\n').find(line => line.includes("host ? import('./host-route')"));
assert.ok(original);
const lint = new ESLint({ overrideConfig: [tseslint.configs.disableTypeChecked] });
for (const source of [original, "const loading = host ? import('./host-route') : import('./landing-route');"]) {
 const [result] = await lint.lintText(source, { filePath: 'apps/web/src/main.tsx' });
 const diagnostics = result.messages.filter(message => message.ruleId === 'no-restricted-syntax');
 assert.equal(diagnostics.length, 1, JSON.stringify(result.messages));
 console.log(JSON.stringify({ source, diagnostics }));
}
