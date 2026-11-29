import { RUDE_WORDS } from '../apps/signal/src/core/codes';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { classifiedBundleSizes, enforceClassifiedBudgets, controllerBundleSize, withinControllerBudget, deployBundleSize, hostBundleSize, withinHostBudget } from './check_budgets.mjs';

describe('PERF-022 host budget', () => {
  it('counts HTML, CSS, assets and transitive chunks once, ignoring unrelated output', () => {
    const output = mkdtempSync(join(tmpdir(), 'kaki-host-budget-'));
    try {
      mkdirSync(join(output, 'assets'));
      const files = ['index.html', 'assets/entry.js', 'assets/style.css', 'assets/shared.js', 'assets/icon.svg'];
      for (const file of [...files, 'unrelated.js']) writeFileSync(join(output, file), file);
      const size = hostBundleSize(output, {
        'index.html': { file: 'assets/entry.js', css: ['assets/style.css'], imports: ['shared'], dynamicImports: ['shared'] },
        shared: { file: 'assets/shared.js', assets: ['assets/icon.svg'], imports: ['index.html'] },
      });
      expect(size.files.sort()).toEqual(files.sort());
      expect(size.raw).toBe(files.reduce((sum, file) => sum + Buffer.byteLength(file), 0));
      expect(size.gzip).toBe(files.reduce((sum, file) => sum + gzipSync(file).length, 0));
      expect(() => hostBundleSize(output, {})).toThrow('Missing host');
      expect(() => hostBundleSize(output, { 'index.html': { file: '../private' } })).toThrow('outside output');
    } finally { rmSync(output, { recursive: true, force: true }); }
  });
  it('accepts the exact budget and rejects one byte over it', () => {
    expect(withinHostBudget(1_500_000)).toBe(true);
    expect(withinHostBudget(1_500_001)).toBe(false);
  });
});

it('counts a large incompressible public asset absent from the manifest (PERF-022)', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-public-budget-'));
  try {
    writeFileSync(join(output, 'index.html'), '<link href="style.css">');
    writeFileSync(join(output, 'entry.js'), '');
    writeFileSync(join(output, 'style.css'), 'body { background: url(/large.bin) }');
    writeFileSync(join(output, 'large.bin'), randomBytes(2_000_000));
    const manifest = { 'index.html': { file: 'entry.js', css: ['style.css'] } };
    expect(withinHostBudget(hostBundleSize(output, manifest).gzip)).toBe(true);
    expect(withinHostBudget(deployBundleSize(output).gzip)).toBe(false);
    writeFileSync(join(output, 'entry.js.map'), '{}');
    expect(() => deployBundleSize(output)).toThrow('Non-deployable');
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each(['entry.js.map', 'lib.tsbuildinfo', 'fixture.js'])('rejects non-deployable output %s', file => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-clean-deploy-'));
  try {
    writeFileSync(join(output, file), file === 'fixture.js' ? 'Cloud Noodle' : '{}');
    expect(() => deployBundleSize(output)).toThrow();
  } finally { rmSync(output, { recursive: true, force: true }); }
});

 it('PERF-020 measures the shared controller graph separately and enforces 300 KB', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-controller-budget-'));
  try {
    writeFileSync(join(output, 'index.html'), 'controller');
    writeFileSync(join(output, 'entry.js'), randomBytes(301000));
    const manifest = { 'index.html': { file: 'entry.js' } };
    const size = controllerBundleSize(output, manifest);
    expect(size.files.sort()).toEqual(['entry.js', 'index.html']);
    expect(withinHostBudget(size.gzip)).toBe(true);
    expect(withinControllerBudget(size.gzip)).toBe(false);
    expect(withinControllerBudget(300000)).toBe(true);
    expect(withinControllerBudget(300001)).toBe(false);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it('counts CSS referenced public files against the 300 KB controller budget', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-controller-public-'));
  try {
    writeFileSync(join(output, 'index.html'), ''); writeFileSync(join(output, 'entry.js'), '');
    writeFileSync(join(output, 'public.bin'), randomBytes(301000));
    writeFileSync(join(output, 'style.css'), 'body{background:url(/public.bin)}');
    expect(withinControllerBudget(controllerBundleSize(output, { 'index.html': { file: 'entry.js', css: ['style.css'] } }).gzip)).toBe(false);
  } finally { rmSync(output, { recursive: true, force: true }); }
});
it.each(['overscroll-behaviour', 'background-colour', 'text-centre'])('rejects unknown built CSS property %s', property => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-css-'));
  try {
    writeFileSync(join(output, 'style.css'), `body{${property}:none}`);
    expect(() => deployBundleSize(output)).toThrow('Unknown CSS property');
  } finally { rmSync(output, { recursive: true, force: true }); }
});
it.each(['Ah Boy', 'Ah Boyz', 'H7KQ9MXR'])('rejects phone demo marker %s', marker => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-demo-'));
  try { writeFileSync(join(output, 'entry.js'), marker); expect(() => deployBundleSize(output)).toThrow('Demo fixture'); }
  finally { rmSync(output, { recursive: true, force: true }); }
});

it('permits British spellings in custom properties and CSS values', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-css-custom-'));
  try {
    writeFileSync(join(output, 'style.css'), ':root{--ka-panel-edge-colour:red}body{color:var(--ka-panel-edge-colour)}');
    expect(deployBundleSize(output).files).toEqual(['style.css']);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each(['RUDE_WORDS', JSON.stringify(RUDE_WORDS), JSON.stringify(RUDE_WORDS.slice(0, 3))])('rejects server filter literal %s in production output', literal => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-server-filter-'));
  try { writeFileSync(join(output, 'entry.js'), literal); expect(() => deployBundleSize(output)).toThrow('Server code filter shipped'); }
  finally { rmSync(output, { recursive: true, force: true }); }
});

it('PERF-020 includes CSS, fonts and shared chunks exactly once', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-controller-assets-'));
  const files = ['index.html', 'entry.js', 'shared.js', 'style.css', 'font.woff2'];
  try {
    for (const file of files) writeFileSync(join(output, file), file);
    const size = controllerBundleSize(output, {
      'index.html': { file: 'entry.js', imports: ['shared'], css: ['style.css'], assets: ['font.woff2'] },
      shared: { file: 'shared.js', css: ['style.css'], assets: ['font.woff2'] },
    });
    expect(size.files.sort()).toEqual([...files].sort());
    expect(size.gzip).toBe(files.reduce((sum, file) => sum + gzipSync(file).length, 0));
  } finally { rmSync(output, { recursive: true, force: true }); }
});
it.each(['"69"', '"Ah Boys to Men"'])('permits legitimate single answer %s', literal => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-answer-'));
  try { writeFileSync(join(output, 'entry.js'), literal); expect(() => deployBundleSize(output)).not.toThrow(); }
  finally { rmSync(output, { recursive: true, force: true }); }
});
it('D-115 walks static cycles, lazy phone routes and CSS public URLs, excluding host dynamic imports', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-phone-closure-'));
  try {
    mkdirSync(join(output, 'assets'));
    const files = ['index.html', 'assets/entry.js', 'assets/shared.js', 'assets/phone.js', 'assets/phone-control.js', 'assets/style.css', 'assets/icon.svg', 'font.woff2'];
    for (const file of files) writeFileSync(join(output, file), file.endsWith('.css') ? '@font-face{src:url(/font.woff2)}body{background:url(./icon.svg)}' : file);
    const size = controllerBundleSize(output, {
      'index.html': { file: 'assets/entry.js', imports: ['shared'], dynamicImports: ['host', 'src/phone-route.tsx'] },
      shared: { file: 'assets/shared.js', imports: ['index.html'], css: ['assets/style.css'], assets: ['assets/icon.svg'] },
      'src/phone-route.tsx': { file: 'assets/phone.js', imports: ['shared'], dynamicImports: ['phone-control'] },
      'phone-control': { file: 'assets/phone-control.js', imports: ['shared'] },
      host: { file: 'missing-host-only.js', dynamicImports: ['bank'] },
    });
    expect(size.files.sort()).toEqual(files.sort());
    expect(size.gzip).toBe(files.reduce((sum, file) => sum + gzipSync(file.endsWith('.css') ? '@font-face{src:url(/font.woff2)}body{background:url(./icon.svg)}' : file).length, 0));
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it('rejects a deployed manifest with a missing atlas without adding atlases to the controller closure', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-atlas-budget-'));
  try {
    mkdirSync(join(output, 'assets'));
    writeFileSync(join(output, 'index.html'), ''); writeFileSync(join(output, 'entry.js'), '');
    writeFileSync(join(output, 'assets/manifest-hash.json'), JSON.stringify({ atlases: [{ full: { file: 'full.webp' }, half: { file: 'half.webp' } }] }));
    writeFileSync(join(output, 'assets/full.webp'), 'full');
    expect(() => deployBundleSize(output)).toThrow('Missing or invalid atlas');
    writeFileSync(join(output, 'assets/half.webp'), randomBytes(1_600_000));
    expect(withinHostBudget(deployBundleSize(output).gzip)).toBe(false);
    expect(withinHostBudget(deployBundleSize(output).shellGzip)).toBe(true);
    expect(deployBundleSize(output).files).toContain('assets/half.webp');
    expect(controllerBundleSize(output, { 'index.html': { file: 'entry.js' } }).files.sort()).toEqual(['entry.js', 'index.html']);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it('counts unrelated JSON atlas references against the shell budget (PERF-022)', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-unrelated-atlas-'));
  try {
    writeFileSync(join(output, 'data.json'), JSON.stringify({ atlases: [{ full: { file: 'round.webp' }, half: { file: 'round.webp' } }] }));
    writeFileSync(join(output, 'round.webp'), randomBytes(1_600_000));
    const size = deployBundleSize(output);
    expect(size.shellGzip).toBe(size.gzip);
    expect(withinHostBudget(size.shellGzip)).toBe(false);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each([null, {}, { atlases: {} }, { atlases: [null] }, { atlases: [{}] },
  { atlases: [{ full: {}, half: { file: 'half.webp' } }] },
  { atlases: [{ full: { file: 12 }, half: { file: 'half.webp' } }] },
  { atlases: [{ full: { file: '' }, half: { file: 'half.webp' } }] },
  { atlases: [{ full: { file: '../outside.webp' }, half: { file: 'half.webp' } }] },
  { atlases: [{ full: { file: 'entry.js' }, half: { file: 'half.webp' } }] },
])('rejects malformed pipeline atlas entries with a named error: %j', manifest => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-invalid-atlas-'));
  try {
    writeFileSync(join(output, 'manifest-hash.json'), JSON.stringify(manifest));
    expect(() => deployBundleSize(output)).toThrow('Missing or invalid atlas');
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it('PERF-010 rejects the development action hook in any deployed chunk', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-dev-hook-'));
  try {
    mkdirSync(join(output, 'assets'));
    writeFileSync(join(output, 'assets/lazy.js'), 'globalThis.__kakiActionTiming?.()');
    expect(() => deployBundleSize(output)).toThrow('Development action timing hook shipped: assets/lazy.js');
    writeFileSync(join(output, 'assets/lazy.js'), 'export const production = true;');
    expect(() => deployBundleSize(output)).not.toThrow();
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each(['webm', 'm4a'])('rejects a missing deployed music %s path', codec => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-music-missing-'));
  try {
    writeFileSync(join(output, 'a.webm'), 'opus');
    writeFileSync(join(output, 'a.m4a'), 'aac');
    const music = { 'music-a-kopitiam': { webm: { file: 'a.webm' }, m4a: { file: 'a.m4a' }, [codec]: { file: 'missing.' + codec } } };
    writeFileSync(join(output, 'manifest-hash.json'), JSON.stringify({ atlases: [], music }));
    expect(() => deployBundleSize(output)).toThrow('Missing or invalid music');
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each(['../outside.webm', '/outside.webm', 'a.m4a', '', 'https://example.com/a.webm'])('rejects invalid music path %s', file => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-music-invalid-'));
  try {
    writeFileSync(join(output, 'manifest-hash.json'), JSON.stringify({ atlases: [], music: {
      'music-a-kopitiam': { webm: { file }, m4a: { file: 'a.m4a' } },
    } }));
    expect(() => deployBundleSize(output)).toThrow('Missing or invalid music');
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each(['webm', 'm4a'])('PERF-022 charges A once at its larger %s encoding, retains all codecs and excludes B/C', larger => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-music-budget-'));
  try {
    mkdirSync(join(output, 'assets'));
    const music: Record<string, Record<string, { file: string }>> = {};
    let musicGzip = 0;
    let menuGzip = 0;
    for (const track of ['music-a-kopitiam', 'music-b-arcade', 'music-c-gamelan']) {
      const codecs: Record<string, { file: string }> = {};
      for (const codec of ['webm', 'm4a']) {
        const file = `${track}.${codec}`;
        const data = randomBytes(codec === larger ? 400_000 : 200_000);
        writeFileSync(join(output, 'assets', file), data);
        codecs[codec] = { file };
        musicGzip += gzipSync(data).length;
        if (track === 'music-a-kopitiam') menuGzip = Math.max(menuGzip, gzipSync(data).length);
      }
      music[track] = codecs;
    }
    const manifest = JSON.stringify({ atlases: [], music });
    writeFileSync(join(output, 'assets/manifest-hash.json'), manifest);
    let size = deployBundleSize(output);
    expect(size.files).toHaveLength(7);
    expect(size.shellGzip).toBe(gzipSync(manifest).length + menuGzip);
    expect(size.gzip - size.shellGzip).toBe(musicGzip - menuGzip);
    expect(withinHostBudget(size.shellGzip)).toBe(true);
    // The shell alone fits; adding its required menu track breaches PERF-022.
    writeFileSync(join(output, 'shell.bin'), randomBytes(1_200_000));
    size = deployBundleSize(output);
    expect(withinHostBudget(size.shellGzip - menuGzip)).toBe(true);
    expect(withinHostBudget(size.shellGzip)).toBe(false);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it('excludes only manifest-named Rabakz photographs, counting the manifest and unnamed images (RZ-020, PERF-022)', () => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-photo-budget-'));
  try {
    mkdirSync(join(output, 'assets'));
    const photo = randomBytes(1000);
    writeFileSync(join(output, 'named.jpg'), photo);
    writeFileSync(join(output, 'unnamed.png'), photo);
    const manifest = JSON.stringify({ pictures: [{ file: 'named.jpg', bytes: photo.length }] });
    writeFileSync(join(output, 'assets/rabakz-pictures.json'), manifest);
    const size = deployBundleSize(output);
    expect(size.photographs).toEqual({ files: 1, raw: photo.length, gzip: gzipSync(photo).length });
    expect(size.shellGzip).toBe(gzipSync(manifest).length + gzipSync(photo).length);
  } finally { rmSync(output, { recursive: true, force: true }); }
});

it.each(['missing.jpg', '../outside.jpg', '/outside.jpg'])('rejects missing or escaping Rabakz photograph %s', file => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-invalid-photo-'));
  try {
    mkdirSync(join(output, 'assets'));
    writeFileSync(join(output, 'assets/rabakz-pictures.json'), JSON.stringify({ pictures: [{ file, bytes: 12 }] }));
    expect(() => deployBundleSize(output)).toThrow('Missing or invalid Rabakz photograph');
  } finally { rmSync(output, { recursive: true, force: true }); }
});

// Production classification uses the same source keys as Vite, with tiny emitted trees.
describe('D-338/339 deployed transfer classification (PERF-022/023)', () => {
  function fixture(run: (output: string, manifest: Parameters<typeof classifiedBundleSizes>[1]) => void) {
    const output = mkdtempSync(join(tmpdir(), 'kaki-classified-'));
    const manifest = {
      'index.html': { file: 'entry.js', imports: ['shared'], dynamicImports: ['src/landing-route.tsx', 'src/host-route.tsx', 'src/pages/legal-route.tsx', 'src/pages/tv-help-route.tsx', '../../games/tabao-rush/src/index.ts'] },
      shared: { file: 'shared.js' },
      'src/landing-route.tsx': { file: 'landing.js', imports: ['shared'] },
      'src/host-route.tsx': { file: 'lobby.js', imports: ['shared'], css: ['lobby.css'] },
      'src/pages/legal-route.tsx': { file: 'legal.js', imports: ['shared'] },
      'src/pages/tv-help-route.tsx': { file: 'help.js' },
      '../../games/tabao-rush/src/index.ts': { file: 'game.js', imports: ['shared'], dynamicImports: ['renderer'] },
      renderer: { file: 'renderer.js' },
    };
    try {
      for (const entry of Object.values(manifest)) writeFileSync(join(output, entry.file), entry.file);
      writeFileSync(join(output, 'index.html'), '<link rel="manifest" href="/manifest.webmanifest">');
      writeFileSync(join(output, 'manifest.webmanifest'), '{}');
      writeFileSync(join(output, 'lobby.css'), '@font-face{src:url(/font.woff2)}');
      writeFileSync(join(output, 'font.woff2'), 'font');
      run(output, manifest);
    } finally { rmSync(output, { recursive: true, force: true }); }
  }
  it('includes lobby lazy/static/CSS/public closures, separates pages and game code, and pays shared code in shell', () => {
    fixture((output, manifest) => {
      const size = classifiedBundleSizes(output, manifest);
      expect(size.shell.files.sort()).toEqual(['index.html', 'entry.js', 'shared.js', 'landing.js', 'lobby.js', 'lobby.css', 'font.woff2', 'manifest.webmanifest'].sort());
      expect(size.games['tabao-rush']?.files.sort()).toEqual(['game.js', 'renderer.js']);
      expect(size.pages['/privacy']?.files).toContain('legal.js');
      expect(size.pages['/credits']?.files).toContain('landing.js');
      expect(size.pages['/tv-help']?.files).not.toContain('lobby.js');
      expect(size.shell.files).not.toContain('legal.js');
      expect(size.games['tabao-rush']?.gzip).toBe(gzipSync('game.js').length + gzipSync('renderer.js').length);
      expect(() => { enforceClassifiedBudgets(size); }).not.toThrow();
    });
  });
  it('charges the eight largest distinct stock and festival cooks together, plus the room host’s character-picker catalogue', () => {
    fixture((output, manifest) => {
      const kitchen = 'src/kitchen-screen.ts';
      manifest['index.html']?.dynamicImports?.push(kitchen);
      const stocks = Array.from({ length: 8 }, (_, i) => `stock-${String(i)}.gz`);
      manifest[kitchen] = { file: 'kitchen.js', assets: stocks };
      writeFileSync(join(output, 'kitchen.js'), 'screen');
      mkdirSync(join(output, 'festival'));
      const digests = stocks.map((_, i) => String(i).padStart(64, '0'));
      writeFileSync(join(output, 'festival/checks.json'), JSON.stringify(digests));
      writeFileSync(join(output, 'festival/catalog.bin'), 'encrypted catalogue');
      const packs = digests.map(digest => `festival/${digest}.bin`);
      for (const [i, file] of stocks.entries()) {
        manifest[`../../assets/src/models/kitchen/${file}`] = { file };
        writeFileSync(join(output, file), randomBytes(200 + i * 200));
      }
      for (const [i, file] of packs.entries()) writeFileSync(join(output, file), randomBytes(300 + i * 200));
      const audio = ['round.m4a', 'round.webm'];
      for (const file of audio) writeFileSync(join(output, file), file);
      assetManifest(output, manifest, {
        atlases: [],
        music: { theme: { m4a: { file: audio[0] }, webm: { file: audio[1] } } },
        rounds: { 'zi-char-test-kitchen': { game: 'tabao-rush', music: ['theme'] } },
      });
      const size = classifiedBundleSizes(output, manifest);
      const round = size.games['tabao-rush']?.rounds['zi-char-test-kitchen'];
      if (!round) throw new Error('Missing Wok round');
      expect(round.files.sort()).toEqual(['game.js', 'renderer.js', 'kitchen.js', 'festival/catalog.bin', 'festival/checks.json', ...audio, ...stocks.slice(4), ...packs.slice(4)].sort());
      expect(round.gzip).toBe(round.files.reduce((sum, file) => sum + gzipSync(readFileSync(join(output, file))).length, 0));
      expect(size.shell.files.filter(file => file.startsWith('festival/'))).toEqual([]);
      expect(controllerBundleSize(output, manifest).files.filter(file => file.startsWith('festival/'))).toEqual([]);
      writeFileSync(join(output, 'festival', 'f'.repeat(64) + '.bin'), 'orphan pack');
      expect(() => classifiedBundleSizes(output, manifest)).toThrow('Unclassified deployed file: festival/');
      rmSync(join(output, 'festival', '0'.repeat(64) + '.bin'));
      expect(() => classifiedBundleSizes(output, manifest)).toThrow('Missing festival model');
    });
  });
  it('excludes only the exact credits download and rejects unknown files and unknown shell lazy imports', () => {
    fixture((output, manifest) => {
      mkdirSync(join(output, 'rabakz'));
      writeFileSync(join(output, 'rabakz/questions.json'), randomBytes(100));
      const size = classifiedBundleSizes(output, manifest);
      expect(size.onDemand).toEqual(['rabakz/questions.json']);
      for (const group of [size.shell, ...Object.values(size.games), ...Object.values(size.pages)]) expect(group.files).not.toContain('rabakz/questions.json');
      writeFileSync(join(output, 'unowned.json'), '{}');
      expect(() => classifiedBundleSizes(output, manifest)).toThrow('Unclassified deployed file: unowned.json');
      rmSync(join(output, 'unowned.json'));
      const entry = manifest['index.html'];
      if (!entry) throw new Error('Missing fixture entry');
      entry.dynamicImports = ['unknown'];
      expect(() => classifiedBundleSizes(output, manifest)).toThrow('Unclassified lazy import: unknown');
    });
  });
  function assetManifest(output: string, manifest: Parameters<typeof classifiedBundleSizes>[1], data: object) {
    writeFileSync(join(output, 'manifest-test.json'), JSON.stringify(data));
    const entry = manifest['index.html'];
    if (!entry) throw new Error('Missing fixture entry');
    entry.assets = [...(entry.assets ?? []).filter(file => file !== 'manifest-test.json'), 'manifest-test.json'];
  }
  it('charges the larger menu encoding to the lobby and every standalone page', () => {
    fixture((output, manifest) => {
      writeFileSync(join(output, 'menu.webm'), randomBytes(300));
      writeFileSync(join(output, 'menu.m4a'), randomBytes(700));
      assetManifest(output, manifest, { atlases: [], music: { 'music-a-kopitiam': { webm: { file: 'menu.webm' }, m4a: { file: 'menu.m4a' } } } });
      const size = classifiedBundleSizes(output, manifest);
      expect(size.menuGzip).toBe(723);
      for (const group of [size.shell, ...Object.values(size.pages)]) {
        const base = group.files.reduce((sum, file) => sum + gzipSync(readFileSync(join(output, file))).length, 0);
        expect(group.gzip).toBe(base + 723);
      }
    });
  });
  it('charges a shared game-only chunk to both games and never the shell', () => {
    fixture((output, manifest) => {
      manifest['../../games/peek-poker/src/index.ts'] = { file: 'poker.js', imports: ['game-shared'] };
      manifest['game-shared'] = { file: 'game-shared.js' };
      manifest['../../games/tabao-rush/src/index.ts']?.imports?.push('game-shared');
      writeFileSync(join(output, 'poker.js'), 'poker');
      writeFileSync(join(output, 'game-shared.js'), 'shared round');
      const size = classifiedBundleSizes(output, manifest);
      expect(size.shell.files).not.toContain('game-shared.js');
      for (const id of ['tabao-rush', 'peek-poker']) {
        expect(size.games[id]?.files).toContain('game-shared.js');
        expect(size.games[id]?.gzip).toBe(size.games[id]?.files.reduce((sum, file) => sum + gzipSync(readFileSync(join(output, file))).length, 0));
      }
    });
  });
  it.each(['tabao-rush', 'peek-poker', 'rabakz', 'tabao-rush-level-select'])('charges both atlas resolutions and music encodings to %s', id => {
    fixture((output, manifest) => {
      for (const file of ['full.webp', 'half.webp', 'round.webm', 'round.m4a']) writeFileSync(join(output, file), file);
      assetManifest(output, manifest, { atlases: [{ id: 'art', full: { file: 'full.webp' }, half: { file: 'half.webp' } }], music: { tune: { webm: { file: 'round.webm' }, m4a: { file: 'round.m4a' } } }, rounds: { [id]: { atlases: ['art'], music: ['tune'] } } });
      const size = classifiedBundleSizes(output, manifest);
      const owner = id === 'tabao-rush-level-select' ? 'tabao-rush' : id;
      for (const file of ['full.webp', 'half.webp', 'round.webm', 'round.m4a']) {
        expect(size.games[owner]?.files).toContain(file);
        expect(size.shell.files).not.toContain(file);
        for (const other of ['tabao-rush', 'peek-poker', 'rabakz'].filter(game => game !== owner)) expect(size.games[other]?.files).not.toContain(file);
      }
    });
  });
  it('charges the bank, session, controller-images leaf and whole photograph library to their games', () => {
    fixture((output, manifest) => {
      manifest['virtual:rabakz-bank'] = { file: 'bank.js' };
      manifest['../../content/rabakz/src/session.ts'] = { file: 'session.js', dynamicImports: ['virtual:rabakz-bank'] };
      manifest['_controller-images-test.js'] = { file: 'images.js' };
      for (const file of ['bank.js', 'session.js', 'images.js', 'one.jpg', 'two.jpg']) writeFileSync(join(output, file), file);
      mkdirSync(join(output, 'assets'));
      writeFileSync(join(output, 'assets/rabakz-pictures.json'), JSON.stringify({ pictures: ['one.jpg', 'two.jpg'].map(file => ({ file, bytes: Buffer.byteLength(file) })) }));
      const size = classifiedBundleSizes(output, manifest);
      expect(size.games.rabakz?.files.sort()).toEqual(['bank.js', 'session.js', 'assets/rabakz-pictures.json', 'one.jpg', 'two.jpg'].sort());
      expect(size.games['tabao-rush']?.files).toContain('images.js');
      for (const file of ['bank.js', 'session.js', 'images.js', 'one.jpg', 'two.jpg']) expect(size.shell.files).not.toContain(file);
    });
  });
  it.each([
    [{ unknown: {} }, 'Unclassified round: unknown'],
    [{ rabakz: { atlases: ['missing'] } }, 'Missing round atlas: missing'],
    [{ rabakz: { music: ['missing'] } }, 'Missing round music: missing'],
    [{ rabakz: { files: [{ file: '../escape.json' }] } }, 'Bundle file outside output: ../escape.json'],
  ])('rejects invalid round declarations %j', (rounds, message) => {
    fixture((output, manifest) => {
      assetManifest(output, manifest, { atlases: [], rounds });
      expect(() => classifiedBundleSizes(output, manifest)).toThrow(message);
    });
  });
  it.each(['atlases', 'files', 'sets', 'totals', 'stationAnchors', 'collisionMap', 'unexpected', 'music'])('rejects non-menu content in empty round: %s', field => {
    fixture((output, manifest) => {
      assetManifest(output, manifest, { atlases: [], rounds: { empty: { [field]: ['other'] } } });
      expect(() => classifiedBundleSizes(output, manifest)).toThrow(`Invalid empty round: ${field}`);
    });
  });
  it('accepts an empty round containing only menu music', () => {
    fixture((output, manifest) => {
      assetManifest(output, manifest, { atlases: [], rounds: { empty: { atlases: [], files: [], sets: [], totals: { full: { bytes: 10, gpuBytes: 0 }, half: { bytes: 10, gpuBytes: 0 } }, music: ['music-a-kopitiam'] } } });
      expect(() => classifiedBundleSizes(output, manifest)).not.toThrow();
    });
  });
  it.each([
    ['src/host-route.tsx', '../../games/peek-poker/src/lobby-art.ts', 'Unclassified lazy import'],
    ['src/host-route.tsx', '../../games/peek-poker/src/index.ts', 'Game lazy import from shell'],
    ['src/pages/legal-route.tsx', 'virtual:rabakz-bank', 'Game lazy import from /privacy'],
    ['shared', '../../games/peek-poker/src/index.ts', 'Game lazy import from shell'],
  ])('rejects route-owned game loaders: %s -> %s', (route, root, message) => {
    fixture((output, manifest) => {
      manifest[root] = { file: 'unexpected.js' };
      writeFileSync(join(output, 'unexpected.js'), 'unexpected');
      const entry = manifest[route];
      if (!entry) throw new Error('Missing fixture entry');
      entry.dynamicImports = [root];
      expect(() => classifiedBundleSizes(output, manifest)).toThrow(message);
    });
  });
  it('rejects the near-miss on-demand path', () => {
    fixture((output, manifest) => {
      mkdirSync(join(output, 'rabakz'));
      writeFileSync(join(output, 'rabakz/other.json'), '{}');
      expect(() => classifiedBundleSizes(output, manifest)).toThrow('Unclassified deployed file: rabakz/other.json');
    });
  });
  it.each(['measures', 'oversized', 'unowned'] as const)('D-342 PERF-023 two-level round assets: %s', check => {
    fixture((output, manifest) => {
      const shared = ['full.webp', 'half.webp', 'round.webm', 'round.m4a'];
      for (const file of shared) writeFileSync(join(output, file), randomBytes(100_000));
      for (const file of ['one.webp', 'two.webp']) writeFileSync(join(output, file), randomBytes(4_000_000));
      for (const file of ['one.json', 'two.json', 'anchors.json', 'collision.json']) writeFileSync(join(output, file), file);
      assetManifest(output, manifest, {
        atlases: [
          { id: 'shared', full: { file: 'full.webp' }, half: { file: 'half.webp' } },
          ...['one', 'two'].map(id => ({ id, full: { file: `${id}.webp` }, half: { file: `${id}.webp` } })),
        ],
        music: { tune: { webm: { file: 'round.webm' }, m4a: { file: 'round.m4a' } } },
        levelBackgrounds: { one: { stationAnchors: 'anchors.json' }, two: { collisionMap: 'collision.json' } },
        rounds: Object.fromEntries(['one', 'two'].map(id => [id, { atlases: ['shared', id], music: ['tune'], files: [{ file: `${id}.json` }] }])),
      });
      if (check === 'measures') {
        const size = classifiedBundleSizes(output, manifest);
        const game = size.games['tabao-rush'];
        if (!game) throw new Error('Missing fixture game');
        // A deployed file has the same expected gzip size in the union and each round.
        const gzipSizes = new Map<string, number>();
        const sum = (files: string[]) => files.reduce((total, file) => {
          let bytes = gzipSizes.get(file);
          if (bytes === undefined) {
            bytes = gzipSync(readFileSync(join(output, file))).length;
            gzipSizes.set(file, bytes);
          }
          return total + bytes;
        }, 0);
        expect(sum(game.files)).toBeGreaterThan(8_000_000);
        expect(game.gzip).toBe(Math.max(...Object.values(game.rounds).map(round => round.gzip)));
        for (const [id, round] of Object.entries(game.rounds)) {
          expect(round.gzip).toBe(sum(round.files));
          for (const file of [...shared, 'game.js', 'renderer.js', `${id}.json`, id === 'one' ? 'anchors.json' : 'collision.json']) expect(round.files).toContain(file);
          expect(round.files).not.toContain(id === 'one' ? 'two.webp' : 'one.webp');
        }
        expect(() => { enforceClassifiedBudgets(size); }).not.toThrow();
      } else {
        writeFileSync(join(output, 'one.webp'), randomBytes(8_000_000));
        if (check === 'oversized') {
          expect(() => { enforceClassifiedBudgets(classifiedBundleSizes(output, manifest)); }).toThrow('PERF-023 tabao-rush round one');
        } else {
          writeFileSync(join(output, 'unowned.webp'), 'unowned');
          expect(() => classifiedBundleSizes(output, manifest)).toThrow('Unclassified deployed file: unowned.webp');
        }
      }
    });
  });
  it.each(['stationAnchors', 'collisionMap'])('counts deployed level %s data only when present', field => {
    fixture((output, manifest) => {
      writeFileSync(join(output, 'manifest-test.json'), JSON.stringify({ atlases: [], rounds: { level: {} }, levelBackgrounds: { level: { [field]: 'anchors.json' } } }));
      const entry = manifest['index.html'];
      if (!entry?.imports) throw new Error('Missing fixture imports');
      entry.imports.push('pipeline');
      const graph = { ...manifest, pipeline: { file: 'manifest-test.json' } };
      const absent = classifiedBundleSizes(output, graph);
      expect(absent.games['tabao-rush']?.files).not.toContain('anchors.json');
      writeFileSync(join(output, 'anchors.json'), 'round data');
      const present = classifiedBundleSizes(output, graph);
      expect(present.games['tabao-rush']?.files).toContain('anchors.json');
      expect((present.games['tabao-rush']?.gzip ?? 0) - (absent.games['tabao-rush']?.gzip ?? 0)).toBe(gzipSync('round data').length);
      expect(present.shell.gzip).toBe(absent.shell.gzip);
    });
  });
  it.each(['shell', '/privacy', '/credits', '/tv-help', 'tabao-rush', 'peek-poker', 'rabakz'])('enforces the unchanged threshold for %s', owner => {
    fixture((output, manifest) => {
      const size = classifiedBundleSizes(output, manifest);
      const group = owner === 'shell' ? size.shell : size.pages[owner] ?? size.games[owner];
      if (!group) throw new Error('Missing fixture category');
      const budget = owner === 'shell' || owner.startsWith('/') ? 1_500_000 : 8_000_000;
      group.gzip = budget;
      expect(() => { enforceClassifiedBudgets(size); }).not.toThrow();
      group.gzip++;
      expect(() => { enforceClassifiedBudgets(size); }).toThrow(owner === 'shell' ? 'PERF-022 host' : `${owner.startsWith('/') ? 'PERF-022' : 'PERF-023'} ${owner}`);
    });
  });
  it.each(['entry.js', 'legal.js', 'game.js'])('fails with actual over-threshold gzip fixture %s', file => {
    fixture((output, manifest) => {
      writeFileSync(join(output, file), randomBytes(file === 'game.js' ? 8_000_000 : 1_500_000));
      expect(() => { enforceClassifiedBudgets(classifiedBundleSizes(output, manifest)); }).toThrow(file === 'game.js' ? 'PERF-023 tabao-rush' : file === 'legal.js' ? 'PERF-022 /privacy' : 'PERF-022 host');
    });
  });
});

it.each(['__kakiSoak', 'phone-attempt', 'phone-output', 'phone-send-attempt', 'phone-sent', 'phone-receipt', 'phone-drop', 'phone-reset', 'host-forward', 'host-drop', 'gameSourceRevision', 'gameSourceReceivedMs'])('PERF-030 rejects production diagnostic %s', marker => {
  const output = mkdtempSync(join(tmpdir(), 'kaki-soak-budget-'));
  try { writeFileSync(join(output, 'entry.js'), marker); expect(() => deployBundleSize(output)).toThrow('Development soak diagnostics shipped'); }
  finally { rmSync(output, { recursive: true, force: true }); }
});
