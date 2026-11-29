// Read the existing passcode on stdin. Preserve the catalog and saved selections.
import assert from 'node:assert/strict';
import { createCipheriv, createDecipheriv, createHash, pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** @param {Buffer} data @param {Buffer} key */
function decrypt(data, key) {
  const cipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(-16));
  return Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]);
}

const [source, destination] = process.argv.slice(2);
assert.ok(source && destination, 'Expected source and destination folders');
const catalog = readFileSync(join(destination, 'catalog.bin'));
const key = pbkdf2Sync(readFileSync(0, 'utf8').trim(), catalog.subarray(0, 16), 310000, 32, 'sha256');
/** @type {unknown} */
const manifest = JSON.parse(decrypt(catalog.subarray(16), key).toString('utf8'));
assert.ok(typeof manifest === 'object' && manifest !== null);
const entries = Object.entries(manifest);
assert.deepEqual(entries.map(([name]) => name).sort(), ['Jun', 'Kavi', 'Mei', 'Mina', 'Nur', 'Rani', 'Sora', 'Yue']);
const updates = [];
for (const [name, token] of entries) {
  assert.ok(typeof token === 'string' && /^[a-f0-9]{64}$/.test(token));
  const secret = Buffer.from(token, 'hex');
  const file = join(destination, createHash('sha256').update(secret).digest('hex') + '.bin');
  /** @type {Buffer} */
  const model = readFileSync(join(source, name.toLowerCase() + '.gz'));
  if (decrypt(readFileSync(file), secret).equals(model)) continue;
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', secret, iv);
  const data = Buffer.concat([iv, cipher.update(model), cipher.final(), cipher.getAuthTag()]);
  assert.deepEqual(decrypt(data, secret), model);
  updates.push({ file, data });
}
for (const { file, data } of updates) {
  const temporary = file + '.' + randomBytes(8).toString('hex') + '.tmp';
  writeFileSync(temporary, data, { flag: 'wx' });
  renameSync(temporary, file);
}
