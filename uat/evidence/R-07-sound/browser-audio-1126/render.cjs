// From the project root: node render.cjs <new output directory>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const local = createRequire(path.resolve('package.json'));
const { chromium } = local('playwright');
const esbuild = local('./node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild');
const fixtures = [
  { kind: 'unlock' },
  ...Array.from({ length: 8 }, (_, i) => ({ kind: 'answer', seat: i + 1 })),
  { kind: 'correct' }, { kind: 'wrong' },
];
async function main() {
  const out = process.argv[2];
  assert.ok(out, 'Choose a new evidence directory');
  fs.mkdirSync(out);
  const bundle = esbuild.buildSync({
    stdin: {
      contents: "export {scheduleCue} from './games/rabakz/host/sound'; export {createSoundEngine} from './packages/platform/src/sound'",
      resolveDir: process.cwd(),
    },
    bundle: true, write: false, globalName: 'soundProbe',
  });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const results = await page.evaluate(async cues => {
      const rate = 48000;
      const rows = [];
      for (const cue of cues) {
        for (const effects of [70, 0]) {
          const context = new OfflineAudioContext(1, rate, rate);
          const engine = soundProbe.createSoundEngine(context, {
            getItem: () => JSON.stringify({ effects, music: 0 }),
          });
          engine.play(soundProbe.scheduleCue(cue));
          const pcm = (await context.startRendering()).getChannelData(0);
          let peak = 0, energy = 0;
          const words = new Uint8Array(2 * rate);
          const view = new DataView(words.buffer);
          for (let i = 0; i < pcm.length; i++) {
            const v = pcm[i];
            if (!Number.isFinite(v)) throw Error('Nonfinite sample');
            energy += v * v; peak = Math.max(peak, Math.abs(v));
            view.setInt16(2 * i, Math.round(v * 32767), true);
          }
          const blocks = [];
          for (let i = 0; i < words.length; i += 4096) {
            blocks.push(String.fromCharCode(...words.subarray(i, i + 4096)));
          }
          rows.push({ cue, effects, peak, rms: Math.sqrt(energy / rate), pcm: btoa(blocks.join('')) });
        }
      }
      return rows;
    }, fixtures);
    const clips = [];
    const hashes = new Set();
    const metrics = results.map(({ pcm, ...row }) => {
      const bytes = Buffer.from(pcm, 'base64');
      const hash = require('node:crypto').createHash('sha256').update(bytes).digest('hex');
      if (row.effects === 0) assert.equal(row.peak, 0);
      else {
        assert.ok(row.peak > 0 && row.peak < 1);
        hashes.add(hash);
        clips.push(bytes);
      }
      return { ...row, sha256: hash };
    });
    assert.equal(hashes.size, fixtures.length);
    const bytes = Buffer.concat(clips);
    const header = Buffer.alloc(44);
    header.write('RIFF'); header.writeUInt32LE(bytes.length + 36, 4); header.write('WAVEfmt ', 8);
    header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
    header.writeUInt32LE(48000, 24); header.writeUInt32LE(96000, 28);
    header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write('data', 36);
    header.writeUInt32LE(bytes.length, 40);
    fs.writeFileSync(path.join(out, 'rabakz-cues.wav'), Buffer.concat([header, bytes]));
    fs.writeFileSync(path.join(out, 'measurements.json'), JSON.stringify({ browser: browser.version(), metrics }, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
