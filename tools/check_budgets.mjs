#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
/** Sum only the host entry's transitive files, counting shared files once.
 * @param {string} output
 * @param {Record<string, { file: string, css?: string[], assets?: string[], imports?: string[], dynamicImports?: string[] }>} manifest
 */
export function hostBundleSize(output, manifest) {
  const files = new Set(['index.html']);
  const visited = new Set();
  /** @param {string} key */
  function visit(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const entry = manifest[key];
    if (!entry) throw new Error(`Missing host manifest entry: ${key}`);
    for (const file of [entry.file, ...(entry.css ?? []), ...(entry.assets ?? [])]) files.add(file);
    for (const imported of [...(entry.imports ?? []), ...(entry.dynamicImports ?? [])]) visit(imported);
  }
  visit('index.html');
  let raw = 0;
  let gzip = 0;
  for (const file of files) {
    const target = resolve(output, file);
    const path = relative(resolve(output), target);
    if (path.startsWith('..') || isAbsolute(path)) throw new Error('Bundle file outside output');
    const bytes = readFileSync(target);
    raw += bytes.length; gzip += gzipSync(bytes).length;
  }
  return { raw, gzip, files: [...files] };
}
/** Every deployed file may be loaded through CSS or a public URL. @param {string} output */
export function deployBundleSize(output) {
  /** @type {string[]} */
  const files = [];
  /** @param {string} directory */
  function walk(directory) {
    for (const entry of readdirSync(resolve(output, directory), { withFileTypes: true })) {
      const file = directory ? `${directory}/${entry.name}` : entry.name;
      if (file === '.vite') continue;
      if (entry.isDirectory()) walk(file); else files.push(file);
    }
  }
  walk('');
  // Read server-only data here; none of it enters the browser dependency graph.
  const source = readFileSync(new URL('../apps/signal/src/core/codes.ts', import.meta.url), 'utf8');
  const words = [...(/RUDE_WORDS = \[([\s\S]*?)\]/.exec(source)?.[1] ?? '').matchAll(/'([^']+)'/g)].map(match => match[1] ?? '');
  /** @type {Set<string>} */
  const atlasFiles = new Set();
  /** @type {Set<string>} */
  const musicFiles = new Set();
  /** @type {Set<string>} */
  const menuFiles = new Set();
  /** @type {Set<string>} */
  const photographFiles = new Set();
  let raw = 0; let gzip = 0;
  for (const file of files) {
    if (/\.map$|\.tsbuildinfo$/.test(file)) throw new Error(`Non-deployable build output: ${file}`);
    const bytes = readFileSync(resolve(output, file));
    if (file.endsWith('.css') && /(?:^|[;{])\s*(?!--)[-a-z]*(?:behaviour|colour|centre)[-a-z]*\s*:/.test(bytes.toString())) throw new Error(`Unknown CSS property: ${file}`);
    if (/unsupportedDemo|unsupported-demo|Cloud Noodle|Pebble Puff|Mango Moon|Waffle Fern|Velvet Kite|Bumble Bean|Puddle Pip|Comet Crumb|demo-seat-|Ah Boy\b|Ah Boyz\b|H7KQ9MXR/.test(bytes.toString())) throw new Error(`Demo fixture shipped: ${file}`);
    const text = bytes.toString();
    if (file.endsWith('.js') && /__kakiSoak|gameSourceReceivedMs|gameSourceRevision|phone-(?:attempt|output|send-attempt|sent|receipt|drop|reset)|host-(?:drop|forward)/.test(text)) throw new Error(`Development soak diagnostics shipped: ${file}`);
    if (file.endsWith('.js') && text.includes('__kakiActionTiming')) throw new Error(`Development action timing hook shipped: ${file}`);
    if (/(?:^|\/)manifest-[^/]+\.json$/.test(file)) {
      const parsed = /** @type {unknown} */ (JSON.parse(text));
      if (!parsed || typeof parsed !== 'object' || !('atlases' in parsed) || !Array.isArray(parsed.atlases)) throw new Error('Missing or invalid atlas: ' + file);
      if ('music' in parsed) {
        if (!parsed.music || typeof parsed.music !== 'object' || Array.isArray(parsed.music)) throw new Error('Missing or invalid music: ' + file);
        for (const [track, codecs] of Object.entries(/** @type {Record<string, unknown>} */ (parsed.music))) {
          if (!codecs || typeof codecs !== 'object' || Array.isArray(codecs) || Object.keys(codecs).sort().join(',') !== 'm4a,webm') throw new Error('Missing or invalid music: ' + file);
          for (const [codec, detail] of Object.entries(/** @type {Record<string, unknown>} */ (codecs))) {
            if (!detail || typeof detail !== 'object' || !('file' in detail) || typeof detail.file !== 'string' || !new RegExp(`^[\\w.-]+\\.${codec}$`).test(detail.file)) throw new Error('Missing or invalid music: ' + file);
            const target = resolve(output, dirname(file), detail.file);
            const path = relative(resolve(output), target);
            if (path.startsWith('..') || isAbsolute(path) || !existsSync(target) || !files.includes(path)) throw new Error(`Missing or invalid music: ${file} -> ${detail.file}`);
            musicFiles.add(path);
            if (track === 'music-a-kopitiam') menuFiles.add(path);
          }
        }
      }
      for (const atlas of /** @type {unknown[]} */ (parsed.atlases)) {
        if (!atlas || typeof atlas !== 'object' || !('full' in atlas) || !('half' in atlas)) throw new Error('Missing or invalid atlas: ' + file);
        for (const detail of [atlas.full, atlas.half]) {
          if (!detail || typeof detail !== 'object' || !('file' in detail) || typeof detail.file !== 'string' || !/^[\w./-]+\.webp$/.test(detail.file)) throw new Error('Missing or invalid atlas: ' + file);
          const target = resolve(output, dirname(file), detail.file);
          const path = relative(resolve(output), target);
          if (path.startsWith('..') || isAbsolute(path) || !existsSync(target) || !files.includes(path)) throw new Error(`Missing or invalid atlas: ${file} -> ${detail.file}`);
          atlasFiles.add(path);
        }
      }
    }
    if (file === 'assets/rabakz-pictures.json') {
      const parsed = /** @type {unknown} */ (JSON.parse(text));
      if (!parsed || typeof parsed !== 'object' || !('pictures' in parsed) || !Array.isArray(parsed.pictures)) throw new Error('Missing or invalid Rabakz photograph manifest');
      for (const picture of /** @type {unknown[]} */ (parsed.pictures)) {
        if (!picture || typeof picture !== 'object' || !('file' in picture) || typeof picture.file !== 'string' || !/^[\w./-]+\.(?:png|jpe?g)$/.test(picture.file) || !('bytes' in picture) || !Number.isSafeInteger(picture.bytes)) throw new Error('Missing or invalid Rabakz photograph');
        const target = resolve(output, picture.file);
        const path = relative(resolve(output), target);
        if (path.startsWith('..') || isAbsolute(path) || !existsSync(target) || !files.includes(path) || readFileSync(target).length !== picture.bytes) throw new Error(`Missing or invalid Rabakz photograph: ${picture.file}`);
        photographFiles.add(path);
      }
    }
    // The filter list, not one word of it: quiz answers can match a single entry (a "69" answer did).
    const quoted = words.filter(word => ['"', "'", '`'].some(quote => text.includes(quote + word + quote)));
    if (text.includes('RUDE_WORDS') || quoted.length >= 3) throw new Error(`Server code filter shipped: ${file}`);
    raw += bytes.length; gzip += gzipSync(bytes).length;
  }
  // PERF-023/024 retain all round codecs and atlases in deployment. PERF-022 covers the shell:
  // manifest-named atlases, round music and manifest-named Rabakz photos (RZ-020) are prepared on
  // demand for a round, while one menu-A codec is charged, conservatively at the larger transfer.
  // Unrelated public assets and the manifests still count against the shell budget.
  const roundFiles = new Set([...atlasFiles, ...musicFiles]);
  const roundGzip = [...roundFiles].reduce((sum, file) => sum + gzipSync(readFileSync(resolve(output, file))).length, 0);
  const menuGzip = Math.max(0, ...[...menuFiles].map(file => gzipSync(readFileSync(resolve(output, file))).length));
  const photographs = { files: photographFiles.size, raw: 0, gzip: 0 };
  for (const file of photographFiles) {
    const bytes = readFileSync(resolve(output, file));
    photographs.raw += bytes.length; photographs.gzip += gzipSync(bytes).length;
  }
  return { raw, gzip, shellGzip: gzip - roundGzip - photographs.gzip + menuGzip, menuGzip, files, photographs };
}
/** Classify deployed transfers from the production route/registry boundaries (D-338/339).
 * deployBundleSize remains the deployment validator; its legacy shell subtotal is diagnostic only.
 * @param {string} output
 * @param {Parameters<typeof hostBundleSize>[1]} manifest
 */
export function classifiedBundleSizes(output, manifest) {
  const deployed = deployBundleSize(output);
  /** @type {Set<string>} */
  const shell = new Set();
  /** @type {Set<string>} */
  const landing = new Set();
  /** @type {Record<string, Set<string>>} */
  const games = Object.fromEntries(['tabao-rush', 'peek-poker', 'rabakz', 'turing-terrain', 'lift-lobby'].map(id => [id, new Set()]));
  /** @type {Record<string, Set<string>>} */
  const pages = Object.fromEntries(['/privacy', '/credits', '/tv-help'].map(id => [id, new Set()]));
  /** @type {Map<string, string>} */
  const lazy = new Map();
  /** @param {Record<string, Set<string>>} groups @param {string} id */
  function group(groups, id) {
    const files = groups[id];
    if (!files) throw new Error(`Unknown transfer category: ${id}`);
    return files;
  }
  /** @param {Set<string>} files @param {string} file */
  function add(files, file) {
    if (files.has(file)) return;
    const target = resolve(output, file);
    const path = relative(resolve(output), target);
    if (path.startsWith('..') || isAbsolute(path)) throw new Error(`Bundle file outside output: ${file}`);
    files.add(file);
    if (file.endsWith('.css') || file.endsWith('.html')) {
      const text = readFileSync(target, 'utf8');
      const refs = file.endsWith('.css')
        ? /url\(\s*['"]?([^'"\s)]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g
        : /(?:src|href)=["']([^"']+)["']/g;
      for (const match of text.matchAll(refs)) {
        const url = match[1] ?? match[2];
        if (!url || /^(?:data:|https?:|#|\/\/)/.test(url)) continue;
        const clean = decodeURIComponent(url.split(/[?#]/)[0] ?? '');
        add(files, clean.startsWith('/') ? clean.slice(1) : relative(resolve(output), resolve(output, dirname(file), clean)));
      }
    }
  }
  /** @param {string} key */
  function boundary(key) {
    if (['index.html', 'src/landing-route.tsx', 'src/host-route.tsx'].includes(key)) return 'shell';
    if (key === 'src/kitchen-screen.ts' || key === '../../games/tabao-rush/host/view-key.ts') return 'tabao-rush';
    if (key === 'src/pages/legal-route.tsx') return '/privacy,/credits';
    if (key === 'src/pages/tv-help-route.tsx') return '/tv-help';
    for (const id of Object.keys(games)) if ([`../../games/${id}/src/index.ts`, `../../games/${id}/host/index.ts`].includes(key)) return id;
    if (['src/games/lift-lobby/src/index.ts', 'src/games/lift-lobby/host/index.ts'].includes(key)) return 'lift-lobby';
    // The phone lazy-loads the same portrait sheet URLs that the TV picker imports.
    if (key.startsWith('_portraits-') && manifest['src/games/lift-lobby/host/index.ts']?.imports?.includes(key)) return 'lift-lobby';
    if (['src/games/turing-terrain/src/index.ts', 'src/games/turing-terrain/src/rules.ts', 'src/games/turing-terrain/host/index.ts'].includes(key)) return 'turing-terrain';
    if (key === '../../content/rabakz/src/session.ts' || key === 'virtual:rabakz-bank') return 'rabakz';
    // controller-image-declarations.ts dynamically loads this data-only Wok Kaki leaf.
    if (key.startsWith('_controller-images-') && manifest[key]?.file) return 'tabao-rush';
    return undefined;
  }
  /** Static closure never follows another route's lazy boundary.
   * Game-internal dynamic imports (Pixi renderers, bank chunks) inherit the game.
   * @param {string} root @param {Set<string>} files @param {string} owner */
  function closure(root, files, owner) {
    const visited = new Set();
    /** @param {string} key */
    function visit(key) {
      if (visited.has(key)) return;
      visited.add(key);
      const entry = manifest[key];
      if (!entry) throw new Error(`Missing host manifest entry: ${key}`);
      for (const file of [entry.file, ...(entry.css ?? []), ...(entry.assets ?? [])]) add(files, file);
      for (const imported of entry.imports ?? []) visit(imported);
      for (const imported of entry.dynamicImports ?? []) {
        const category = boundary(imported) ?? (games[owner] ? owner : undefined);
        if (!category) throw new Error(`Unclassified lazy import: ${imported}`);
        // Registry loaders are emitted in the entry. Route closures must not hide
        // their own game transfers behind the registry's round-only boundary.
        // The entry is exempt only because game-registry.ts is the sole code there that declares
        // game loaders; if lobby code ever moves into main.tsx, this exemption must be narrowed.
        if (games[category] && !games[owner] && key !== 'index.html') throw new Error(`Game lazy import from ${owner}: ${key} -> ${imported}`);
        lazy.set(imported, category);
        if (category === owner && games[owner]) visit(imported);
      }
    }
    visit(root);
  }
  add(landing, 'index.html');
  closure('index.html', landing, 'shell');
  if (manifest['src/landing-route.tsx']) closure('src/landing-route.tsx', landing, 'shell');
  for (const file of landing) shell.add(file);
  if (manifest['src/host-route.tsx']) closure('src/host-route.tsx', shell, 'shell');
  for (const [key] of Object.entries(manifest)) {
    const owner = boundary(key);
    if (owner && games[owner]) closure(key, games[owner], owner);
    if (owner?.startsWith('/')) for (const page of owner.split(',')) closure(key, group(pages, page), page);
  }
  /** @type {Record<string, Record<string, Set<string>>>} */
  const rounds = Object.fromEntries(Object.keys(games).map(id => [id, {}]));
  /** @type {Set<string>} */
  const menu = new Set();
  for (const file of deployed.files) {
    if (!/(?:^|\/)manifest-[^/]+\.json$/.test(file)) continue;
    const parsed = /** @type {unknown} */ (JSON.parse(readFileSync(resolve(output, file), 'utf8')));
    const data = /** @type {{atlases: {id: string, full: {file: string}, half: {file: string}}[], music?: Record<string, Record<string, {file: string}>>, rounds?: Record<string, {game?: string, atlases?: string[], music?: string[], files?: {file: string}[], stationAnchors?: string, collisionMap?: string}>, levelBackgrounds?: Record<string, {stationAnchors?: string, collisionMap?: string}>}} */ (parsed);
    /** @param {string} name */
    const asset = name => {
      const path = relative(resolve(output), resolve(output, dirname(file), name));
      if (path.startsWith('..') || isAbsolute(path)) throw new Error(`Bundle file outside output: ${name}`);
      return path;
    };
    for (const detail of Object.values(data.music?.['music-a-kopitiam'] ?? {})) menu.add(asset(detail.file));
    for (const [roundId, round] of Object.entries(data.rounds ?? {})) {
      // 3D Wok levels declare their game explicitly. Sprite manifests identify levels by levelBackgrounds.
      const id = Object.keys(games).find(game => roundId === game || roundId.startsWith(`${game}-`)) ?? (round.game === 'tabao-rush' || data.levelBackgrounds?.[roundId] ? 'tabao-rush' : undefined);
      if (roundId === 'empty') {
        for (const [field, value] of Object.entries(/** @type {Record<string, unknown>} */ (round))) {
          if (field === 'music' && Array.isArray(value) && value.every(track => track === 'music-a-kopitiam')) continue;
          if (['atlases', 'files', 'sets'].includes(field) && Array.isArray(value) && value.length === 0) continue;
          // Generated transfer/GPU byte totals are bookkeeping, not asset declarations.
          if (field === 'totals' && value && typeof value === 'object' && Object.entries(/** @type {Record<string, unknown>} */ (value)).every(([resolution, detail]) =>
            ['full', 'half'].includes(resolution) && detail && typeof detail === 'object' && Object.entries(/** @type {Record<string, unknown>} */ (detail)).every(([unit, bytes]) =>
              ['bytes', 'gpuBytes'].includes(unit) && typeof bytes === 'number' && Number.isSafeInteger(bytes) && bytes >= 0))) continue;
          throw new Error(`Invalid empty round: ${field}`);
        }
        continue;
      }
      if (!id) throw new Error(`Unclassified round: ${roundId}`);
      const gameRounds = rounds[id];
      if (!gameRounds) throw new Error(`Unknown transfer category: ${id}`);
      const files = gameRounds[roundId] ??= new Set();
      for (const atlasId of round.atlases ?? []) {
        const atlas = data.atlases.find(item => item.id === atlasId);
        if (!atlas) throw new Error(`Missing round atlas: ${atlasId}`);
        for (const detail of [atlas.full, atlas.half]) add(files, asset(detail.file));
      }
      for (const track of round.music ?? []) {
        if (!data.music?.[track]) throw new Error(`Missing round music: ${track}`);
        for (const detail of Object.values(data.music[track])) add(files, asset(detail.file));
      }
      for (const detail of round.files ?? []) if (deployed.files.includes(asset(detail.file))) add(files, asset(detail.file));
      for (const field of /** @type {const} */ (['stationAnchors', 'collisionMap'])) {
        const name = data.levelBackgrounds?.[roundId]?.[field] ?? round[field];
        if (name && deployed.files.includes(asset(name))) add(files, asset(name));
      }
    }
  }
  if (deployed.files.includes('assets/rabakz-pictures.json')) {
    add(group(games, 'rabakz'), 'assets/rabakz-pictures.json');
    const parsed = /** @type {unknown} */ (JSON.parse(readFileSync(resolve(output, 'assets/rabakz-pictures.json'), 'utf8')));
    const data = /** @type {{pictures: {file: string}[]}} */ (parsed);
    for (const picture of data.pictures) add(group(games, 'rabakz'), picture.file);
  }
  // A round's eight seats each use one stock or unlocked cook. The registry
  // contains all URLs, but the renderer fetches only the selected models.
  /** @type {Set<string>} */
  const kitchenModels = new Set();
  /** @type {Set<string>} */
  const controllerOnly = new Set();
  if (manifest['src/kitchen-screen.ts']) {
    const wok = group(games, 'tabao-rush');
    for (const [key, entry] of Object.entries(manifest)) {
      if (/^\.\.\/\.\.\/assets\/src\/models\/kitchen\/[^/]+\.gz$/.test(key) && wok.has(entry.file)) kitchenModels.add(entry.file);
    }
    const checks = 'festival/checks.json';
    add(shell, checks);
    const digests = /** @type {unknown} */ (JSON.parse(readFileSync(resolve(output, checks), 'utf8')));
    if (!Array.isArray(digests) || !digests.length || !digests.every(digest => typeof digest === 'string' && /^[0-9a-f]{64}$/.test(digest)) || new Set(digests).size !== digests.length) throw new Error('Invalid festival model index');
    for (const digest of /** @type {string[]} */ (digests)) {
      const file = 'festival/' + digest + '.bin';
      if (!deployed.files.includes(file)) throw new Error('Missing festival model: ' + file);
      add(wok, file);
      kitchenModels.add(file);
    }
    add(controllerOnly, 'festival/catalog.bin');
    if (!deployed.files.includes('festival/catalog.bin')) throw new Error('Missing festival catalogue');
  }
  const onDemand = deployed.files.filter(file => file === 'rabakz/questions.json');
  const classified = new Set([...shell, ...menu, ...controllerOnly, ...onDemand, ...Object.values(games).flatMap(files => [...files]), ...Object.values(rounds).flatMap(game => Object.values(game).flatMap(files => [...files])), ...Object.values(pages).flatMap(files => [...files])]);
  for (const file of deployed.files) if (!classified.has(file)) throw new Error(`Unclassified deployed file: ${file}`);
  /** @param {Iterable<string>} files */
  const gzip = files => [...files].reduce((sum, file) => sum + gzipSync(readFileSync(resolve(output, file))).length, 0);
  const largestCooks = [...kitchenModels].map(file => ({ file, bytes: gzip([file]) }))
    .sort((a, b) => b.bytes - a.bytes).slice(0, 8).map(model => model.file);
  const menuGzip = Math.max(0, ...[...menu].map(file => gzip([file])));
  // Shared shell chunks are paid once. Shared game-only chunks count in each game's round.
  for (const files of Object.values(games)) for (const file of shell) files.delete(file);
  for (const files of Object.values(pages)) for (const file of landing) files.add(file);
  return { shell: { files: [...shell], gzip: gzip(shell) + menuGzip }, menuGzip,
    games: Object.fromEntries(Object.entries(games).map(([id, shared]) => {
      const gameRounds = Object.entries(rounds[id] ?? {});
      // Code-only fixtures/games still measure their entire closure.
      if (gameRounds.length === 0) gameRounds.push([id, new Set()]);
      const sharedTransfer = new Set(shared);
      if (id === 'tabao-rush') {
        for (const file of kitchenModels) sharedTransfer.delete(file);
        for (const file of largestCooks) sharedTransfer.add(file);
      }
      const measured = Object.fromEntries(gameRounds.map(([roundId, assets]) => {
        const files = new Set([...sharedTransfer, ...assets].filter(file => !shell.has(file)));
        return [roundId, { files: [...files], gzip: gzip(files) }];
      }));
      const [largest, largestSize] = Object.entries(measured).reduce((best, round) => round[1].gzip > best[1].gzip ? round : best);
      return [id, { files: [...new Set([...shared, ...Object.values(measured).flatMap(round => round.files)])], gzip: largestSize.gzip, largestRound: largest, rounds: measured }];
    })),
    pages: Object.fromEntries(Object.entries(pages).map(([id, files]) => [id, { files: [...files], gzip: gzip(files) + menuGzip }])),
    onDemand, lazy: Object.fromEntries(lazy), oldShellGzip: deployed.shellGzip };
}

/** @param {ReturnType<typeof classifiedBundleSizes>} sizes */
export function enforceClassifiedBudgets(sizes) {
  if (!withinHostBudget(sizes.shell.gzip)) throw new Error('PERF-022 host transfer budget exceeded');
  for (const [page, size] of Object.entries(sizes.pages)) if (!withinHostBudget(size.gzip)) throw new Error(`PERF-022 ${page} transfer budget exceeded`);
  for (const [game, size] of Object.entries(sizes.games)) {
    for (const [round, total] of Object.entries(size.rounds)) if (total.gzip > 8_000_000) throw new Error(`PERF-023 ${game} round ${round} transfer budget exceeded`);
    if (size.gzip > 8_000_000) throw new Error(`PERF-023 ${game} round ${size.largestRound} transfer budget exceeded`);
  }
}

/** PERF-020: decimal KB, as transferred. @param {number} gzip */
export function withinControllerBudget(gzip) { return gzip <= 300_000; }

/** D-115: phone entry and static closure, plus explicitly lazy phone routes.
 * @param {string} output
 * @param {Parameters<typeof hostBundleSize>[1]} manifest
 */
export function controllerBundleSize(output, manifest) {
  const files = new Set(['index.html']);
  const visited = new Set();
  /** @param {string} file */
  function add(file) {
    if (files.has(file)) return;
    const target = resolve(output, file);
    const path = relative(resolve(output), target);
    if (path.startsWith('..') || isAbsolute(path)) throw new Error('Bundle file outside output');
    files.add(file);
    if (file.endsWith('.css')) {
      const css = readFileSync(target, 'utf8');
      for (const match of css.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g)) {
        const url = match[1] ?? match[2];
        if (!url || /^(?:data:|https?:|#|\/\/)/.test(url)) continue;
        const clean = decodeURIComponent(url.split(/[?#]/)[0] ?? '');
        add(clean.startsWith('/') ? clean.slice(1) : relative(resolve(output), resolve(output, dirname(file), clean)));
      }
    }
  }
  /** @param {string} key @param {boolean} phone */
  function visit(key, phone = false) {
    phone = key !== 'index.html' && (phone || /(?:^|\/)phone-route\.tsx$/.test(key));
    const visitKey = `${String(phone)}:${key}`;
    if (visited.has(visitKey)) return;
    visited.add(visitKey);
    const entry = manifest[key];
    if (!entry) throw new Error(`Missing controller manifest entry: ${key}`);
    for (const file of [entry.file, ...(entry.css ?? []), ...(entry.assets ?? [])]) add(file);
    for (const imported of [...(entry.imports ?? []), ...(phone ? entry.dynamicImports ?? [] : [])]) visit(imported, phone);
  }
  visit('index.html');
  // Optional private roster unlock is a controller transfer even though its
  // encrypted catalogue is fetched by public URL rather than a static import.
  if (existsSync(resolve(output, 'festival/catalog.bin'))) add('festival/catalog.bin');
  // PhonePage is currently static. If split into a lazy route, include its static graph too.
  for (const key of Object.keys(manifest)) if (/(?:^|\/)phone-route\.tsx$/.test(key)) visit(key, true);
  let raw = 0; let gzip = 0;
  for (const file of files) { const bytes = readFileSync(resolve(output, file)); raw += bytes.length; gzip += gzipSync(bytes).length; }
  return { raw, gzip, files: [...files] };
}

/** PERF-022: decimal MB, as transferred. @param {number} gzip */
export function withinHostBudget(gzip) { return gzip <= 1_500_000; }

export function checkHostBundle() {
  // The existing asset-pipeline harness invokes this script from an isolated asset tree.
  // A real workspace always builds the host; an asset-only fixture has no package manifest.
  if (!existsSync('package.json') && !existsSync('apps/web/package.json')) {
    console.log('no bundles yet (isolated asset fixture has no web workspace)');
    return;
  }
  const build = spawnSync('pnpm', ['--filter', '@kaki/web', 'build'], { stdio: 'inherit' });
  if (build.status !== 0) throw new Error('Host build failed');
  const output = 'apps/web/dist';
  const parsed = /** @type {unknown} */ (JSON.parse(readFileSync(`${output}/.vite/manifest.json`, 'utf8')));
  const manifest = /** @type {Record<string, { file: string, css?: string[], assets?: string[], imports?: string[], dynamicImports?: string[] }>} */ (parsed);
  const controller = controllerBundleSize(output, manifest);
  console.log(`PERF-020 controller (shared entry): ${String(controller.raw)} bytes raw, ${String(controller.gzip)} bytes gzip / 300000`);
  if (!withinControllerBudget(controller.gzip)) throw new Error('PERF-020 controller transfer budget exceeded');
  const sizes = classifiedBundleSizes(output, manifest);
  console.log(`Previous deploy shell method: ${String(sizes.oldShellGzip)} bytes gzip`);
  console.log(`PERF-022 shell (landing to lobby, one menu encoding): ${String(sizes.shell.gzip)} bytes gzip / 1500000`);
  console.log(`PERF-022 shell without music: ${String(sizes.shell.gzip - sizes.menuGzip)} bytes gzip`);
  for (const [page, size] of Object.entries(sizes.pages)) console.log(`PERF-022 ${page}: ${String(size.gzip)} bytes gzip / 1500000`);
  for (const [game, size] of Object.entries(sizes.games)) console.log(`PERF-023 ${game}: ${String(size.gzip)} bytes gzip / 8000000${game === 'tabao-rush' ? ` (largest round: ${size.largestRound})` : ''}`);
  for (const [game, size] of Object.entries(sizes.games)) for (const [round, total] of Object.entries(size.rounds)) console.log(`PERF-023 round ${game}/${round}: ${String(total.gzip)} bytes gzip / 8000000`);
  console.log(`On-demand downloads: ${sizes.onDemand.join(', ') || 'none'}`);
  for (const [key, owner] of Object.entries(sizes.lazy)) console.log(`Lazy import ${key}: ${owner}`);
  enforceClassifiedBudgets(sizes);
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
checkHostBundle();
const config = 'assets/src/pipeline.json';
const sourceConfig = existsSync(config) ? /** @type {{ sets?: unknown[] }} */ (JSON.parse(readFileSync(config, 'utf8'))) : undefined;
if (!sourceConfig || sourceConfig.sets?.length === 0) {
  console.log('no asset sets in assets/src yet');
} else {
  mkdirSync('assets/dist', { recursive: true });
  const output = mkdtempSync(resolve('assets/dist/.verify-'));
  try {
    const result = spawnSync('python3', ['tools/assets/pipeline.py', '--config', config, '--output', output], { stdio: 'inherit' });
    process.exitCode = result.status ?? 1;
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
}

}
