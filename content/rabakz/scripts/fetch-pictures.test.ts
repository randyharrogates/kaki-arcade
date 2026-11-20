import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { answerLeaks, cleanCredit, fetchPicture, mapLicence, main } from './fetch-pictures';
import type { PictureSpec } from './fetch-pictures';

const specs = JSON.parse(readFileSync(new URL('../picture-specs.json', import.meta.url), 'utf8')) as PictureSpec[];
const spec = specs[0];
if (!spec) throw new Error('Missing spec');
const info = (licence = 'CC BY-SA 4.0') => ({ url: 'https://example.org/original.jpg',
  descriptionurl: 'https://commons.wikimedia.org/wiki/File:Merlion_photo.jpg',
  thumburl: 'https://example.org/thumb.jpg', width: 1200, height: 800,
  thumbwidth: 640, thumbheight: 427, mime: 'image/jpeg',
  extmetadata: { LicenseShortName: { value: licence }, Artist: { value: '<a>Jane &amp; Jo</a>' } } });
const api = (value = info()) => Response.json({ query: { pages: { '1': { title: 'File:Photo.jpg', imageinfo: [value] } } } });
const image = (bytes: number) => new Response(new Uint8Array(bytes), { headers: { 'content-type': 'image/jpeg' } });

describe('picture fetch staging (RZ-024, RZ-025)', () => {
  it.each(['Public domain', 'CC0 1.0', 'CC BY 1.0', 'CC BY 2.0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 4.0'])('maps %s', (value) => {
    expect(mapLicence(value)).toBe(value);
  });
  it.each(['GFDL', 'CC BY-NC 4.0', 'CC BY-ND 4.0', 'CC BY-SA 5.0', 'CC BY 4.0 / GFDL', 'Copyrighted'])('rejects %s without downloading', async (value) => {
    expect(mapLicence(value)).toBeNull();
    const request = vi.fn<typeof fetch>().mockImplementation(() => Promise.resolve(api(info(value))));
    const save = vi.fn();
    expect((await fetchPicture(spec, request, save)).status).toBe('no acceptable photo');
    expect(save).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledTimes(spec.commons.length);
  });
  it('cleans tags, entities and whitespace, with an 80 character cap', () => {
    expect(cleanCredit('<a>Jane&nbsp; &amp; &#74;&#x6f;</a>\n Smith')).toBe('Jane & Jo Smith');
    expect(cleanCredit('A'.repeat(100))).toHaveLength(80);
    expect(cleanCredit('<script>hidden</script> Jane')).toBe('Jane');
  });
  it('falls back to 480, saves and flags a URL answer leak', async () => {
    const small = { ...info(), thumbwidth: 480, thumbheight: 320 };
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(api()).mockResolvedValueOnce(image(150001))
      .mockResolvedValueOnce(api(small)).mockResolvedValueOnce(image(150000));
    const save = vi.fn(async () => { await Promise.resolve(); });
    const result = await fetchPicture(spec, request, save);
    expect(result).toMatchObject({ status: 'answer leak', credit: 'Jane & Jo', bytes: 150000, width: 480, height: 320, file: 'view-0001.jpg' });
    expect(request.mock.calls[2]?.[0]).toContain('iiurlwidth=480');
    expect(save).toHaveBeenCalledOnce();
  });
  it('marks oversized thumbnails too big without saving', async () => {
    const request = vi.fn<typeof fetch>().mockImplementation((url) => Promise.resolve(typeof url === 'string' && url.includes('w/api.php') ? api() : image(150001)));
    const save = vi.fn();
    expect((await fetchPicture(spec, request, save)).status).toBe('too big');
    expect(save).not.toHaveBeenCalled();
  });
  it('rejects unsupported source MIME types', async () => {
    const request = vi.fn<typeof fetch>().mockImplementation(() => Promise.resolve(api({ ...info(), mime: 'image/svg+xml' })));
    expect((await fetchPicture(spec, request, vi.fn())).status).toBe('no acceptable photo');
    expect(request).toHaveBeenCalledTimes(spec.commons.length);
  });
  it('flags credit and encoded URL leaks with word boundaries', () => {
    expect(answerLeaks('The Merlion', 'Artist: MERLION')).toBe(true);
    expect(answerLeaks('Chicken rice', 'https://example.org/Chicken%20rice.jpg')).toBe(true);
    expect(answerLeaks('Moon', 'Moonlight Studio')).toBe(false);
  });
  it('has 75 distinct valid candidates with neutral filenames and alt hints', () => {
    expect(specs).toHaveLength(75);
    expect(new Set(specs.map((s) => s.id)).size).toBe(75);
    for (const s of specs) {
      expect(s.options).toHaveLength(4);
      expect(new Set(s.options).size).toBe(4);
      expect(s.options).toContain(s.answer);
      expect(s.prompt.length).toBeGreaterThanOrEqual(8);
      expect(s.prompt.length).toBeLessThanOrEqual(120);
      expect(s.options.every((o) => o.length <= 40 && o.split(' ').every((w) => w.length <= 15))).toBe(true);
      expect(answerLeaks(s.answer, s.fileName, s.altHint)).toBe(false);
      expect(s.fileName).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(s.commons.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('dry run prints searches without fetching', async () => {
    const output = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    const request = vi.spyOn(globalThis, 'fetch');
    try {
      await main(['--dry-run', '--only', 'pic-0001']);
      expect(output).toHaveBeenCalledWith(expect.stringContaining(spec.commons[0] ?? ''));
      expect(request).not.toHaveBeenCalled();
    } finally { output.mockRestore(); request.mockRestore(); }
  });
});
