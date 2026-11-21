import { build } from '../../apps/web/node_modules/vite/dist/node/index.js';
/** PLAT-024/025: bundle renderer and hooks together, as the app's DOM fixtures do.
 * A raw /@fs package import can bypass Vite's optimised Preact used by hooks. */
export async function keyboardTeamsBundle() {
  const result = await build({ configFile: false, logLevel: 'silent',
    build: { target: 'esnext', write: false, minify: false,
      lib: { entry: new URL('./presentation/team.tsx', import.meta.url).pathname, formats: ['iife'], name: 'KeyboardTeamsFixture' },
      rolldownOptions: { output: { codeSplitting: false } } },
    esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
  });
  const outputs = Array.isArray(result) ? result : [result];
  const files = outputs.flatMap(output => 'output' in output ? output.output : []);
  const chunk = files.find(output => output.type === 'chunk');
  if (!chunk) throw new Error('Keyboard Teams fixture did not build');
  const css = files.filter(output => output.type === 'asset' && output.fileName.endsWith('.css'))
    .map(output => output.type === 'asset' ? String(output.source) : '').join('\n');
  // Build output CSS must accompany the IIFE: a fresh landing page has no team styles.
  return `(() => { const style = document.createElement('style'); style.textContent = ${JSON.stringify(css)}; document.head.appendChild(style); })();\n${chunk.code}`;
}
