import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { rabakzBank } from './vite-bank';
import type { BankIndex, Chunk } from '../src/schema';

it('RZ-020 validates and emits every referenced photograph under its content hash, preserving chunk hashes', async () => {
  const plugin = rabakzBank();
  const source = await plugin.load('\0virtual:rabakz-bank');
  if (!source) throw new Error('Missing bank');
  const bank = JSON.parse(source.slice('export default '.length)) as { index: BankIndex; files: { name: string; text: string }[] };
  const emitted = new Map<string, string | Uint8Array>();
  plugin.generateBundle.call({ emitFile(asset) { emitted.set('/' + asset.fileName, asset.source); } }, {},
    { bank: { type: 'chunk', modules: { '\0virtual:rabakz-bank': {} } } });
  let pictures = 0;
  for (const category of bank.index.categories) {
    const file = bank.files.find(file => file.name === category.file);
    if (!file) throw new Error('Missing chunk');
    expect(createHash('sha256').update(file.text).digest('hex')).toBe(category.hash);
    expect(Buffer.byteLength(file.text)).toBe(category.bytes);
    const chunk = JSON.parse(file.text) as Chunk;
    for (const picture of category.pictures) {
      pictures++;
      expect(chunk.questions.some(q => q.picture?.file === picture.file)).toBe(true);
      const original = readFileSync(new URL('../pictures/' + (picture.file.split('/').at(-1) ?? ''), import.meta.url));
      expect(emitted.get(picture.file)).toEqual(original);
      expect(picture.bytes).toBe(original.length);
      expect(picture.file).toContain('/' + createHash('sha256').update(original).digest('hex').slice(0, 12) + '/');
    }
  }
  expect(pictures).toBe(74);
  const manifest = JSON.parse(String(emitted.get('/assets/rabakz-pictures.json'))) as { pictures: { file: string; bytes: number }[] };
  const photographs = [...emitted].filter(([path]) => path.startsWith('/rabakz/pictures/'));
  expect(manifest.pictures).toEqual(photographs.map(([path, bytes]) => ({ file: path.slice(1), bytes: Buffer.byteLength(bytes) })));
  expect(manifest.pictures).toHaveLength(74);
}, 30_000);
