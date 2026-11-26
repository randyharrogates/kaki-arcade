import { expect, it, vi } from 'vitest';
import { contrastRatio, THEMES } from '@kaki/ui';
import { legalCopy } from './legal-copy';
const privacy = legalCopy.privacy.sections.map(s => s.text).join(' ');
it('DATA-001 explains no account, email or personal details', () => {
  for (const text of ['do not need an account or email address', 'do not collect personal details']) expect(privacy).toContain(text);
});
it('DATA-002 explains local saves and clearing site data', () => {
  for (const text of ['Scores, stars, settings and recently seen questions', 'TV or host computer only', 'clear this site’s saved data']) expect(privacy).toContain(text);
});
it("DATA-003 DATA-004 describe D-180's eight kinds, timing and retention", () => {
  const counts = legalCopy.privacy.sections.find(section => section.title === 'Anonymous counts')?.text ?? '';
  for (const text of ['Only your TV or host computer sends counts, never the phones',
    'matches stopped by an error', 'games that fail to load',
    'cannot reach our server (under-counted, as counts go there too)',
    'lost connections (one per outage)', 'After 600 frames, a finished match gets one of four smoothness bands',
    '17, 34 or 50 milliseconds, or slower', 'daily totals with no end date',
    'after results or when the page is hidden or closed', 'never during play',
    'no cookies, names, room codes, addresses, device details or the page you came from']) expect(counts).toContain(text);
});
it('DATA-004 keeps every section within 720 characters', () => {
  for (const page of Object.values(legalCopy)) for (const section of page.sections) expect(section.text.length).toBeLessThanOrEqual(720);
});
it('DATA-005 explains room safety, expiry and tab copies of nicknames', () => {
  for (const text of ['hard to guess', 'limit how often rooms', '10 minutes with nobody connected', '12 hours', 'Nicknames travel only between the devices in your room; our server never sees them.', 'browser tab', 'Closing the tab clears']) expect(privacy).toContain(text);
});
it('RZ-021 credits the adapted bank under the same linked licence and Singapore pack', () => {
  const copy = JSON.stringify(legalCopy.credits);
  for (const text of ['Open Trivia Database', 'https://opentdb.com', 'https://creativecommons.org/licenses/by-sa/4.0/', 'same licence (CC BY‑SA 4.0)', 'Singapore pack was written for Kaki Arcade']) expect(copy).toContain(text);
});
it('DATA-004 body and links have AA contrast over every panel paint', () => {
  const bg = THEMES.console.panel;
  for (const paint of [bg.from, bg.to, ...bg.treatment.paints]) expect(contrastRatio(bg.ink, paint)).toBeGreaterThanOrEqual(4.5);
});

it('DATA-005 expiry copy matches signal core constants without bundling signal code', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile('apps/signal/src/core/room.ts', 'utf8');
  expect(source).toContain('export const IDLE_MS = 10 * 60 * 1000;');
  expect(source).toContain('export const ABSOLUTE_MS = 12 * 60 * 60 * 1000;');
  expect(privacy).toContain('10 minutes');
  expect(privacy).toContain('12 hours');
});

it('DATA-003 DATA-005 describe brief memory use without technical jargon or a no-storage promise', () => {
  expect(privacy.match(/keeping it only in memory/g)).toHaveLength(2);
  expect(privacy).not.toMatch(/hash|rate limit|identifier|never stor/i);
});

vi.mock('virtual:rabakz-bank-index', async () => {
  const { rabakzBank } = await import('@kaki/content-rabakz/vite');
  const source = await rabakzBank().load('\0virtual:rabakz-bank-index');
  if (!source) throw new Error('Missing bank index');
  return { default: JSON.parse(source.slice('export default '.length)) as unknown };
});

it('RZ-021 lists every built photograph with author, licence, source and the appropriate notice', async () => {
  const { default: index } = await import('virtual:rabakz-bank-index');
  const photos = index.credits.filter(credit => credit.photograph);
  expect(photos).toHaveLength(74);
  expect(photos.filter(photo => photo.licence === 'Public domain').length).toBeGreaterThan(0);
  for (const photo of photos) {
    const section = legalCopy.credits.sections.find(section => section.title === `Photograph by ${photo.dataset}` && 'links' in section && section.links.some(link => link.href === photo.url));
    expect(section?.text).toContain(photo.dataset);
    expect(section?.text).toContain(photo.licence);
    expect(section?.text).toContain(photo.notice);
    if (photo.licence === 'Public domain') {
      expect(photo.licenceUrl).toBeUndefined();
      expect(photo.notice).toBe('Resized thumbnail.');
      expect(section?.text).not.toContain('same licence');
    }
    if (photo.licence.startsWith('CC BY-SA ')) {
      expect(photo.notice).toContain('The resized photograph is offered under the same licence');
    }
    expect(section && 'links' in section && section.links).toEqual([
      ...(photo.licenceUrl ? [{ label: photo.licence, href: photo.licenceUrl }] : []),
      { label: 'Source photograph', href: photo.url },
    ]);
  }
  expect(legalCopy.credits.sections.find(section => section.title === 'Photographs')?.text).toContain('same licence');
});


it('RZ-021 gives every real picture question a source section, including public-domain pictures', async () => {
  const { rabakzBank } = await import('@kaki/content-rabakz/vite');
  const source = await rabakzBank().load('\0virtual:rabakz-bank');
  if (!source) throw new Error('Missing bank');
  const bank = JSON.parse(source.slice('export default '.length)) as {
    files: { name: string; text: string }[];
  };
  const pictures = bank.files.filter(file => file.name !== 'index.json').flatMap(file => {
    const chunk = JSON.parse(file.text) as { questions: { id: string; picture?: { credit: string; licence: string; sourceUrl: string } }[] };
    return chunk.questions.flatMap(question => question.picture ? [{ id: question.id, ...question.picture }] : []);
  });
  expect(pictures).toHaveLength(74);
  expect(pictures.some(picture => picture.id === 'pic-0063' && picture.licence === 'Public domain')).toBe(true);
  for (const picture of pictures) {
    const section = legalCopy.credits.sections.find(section => section.title === `Photograph by ${picture.credit}` &&
      'links' in section && section.links.some(link => link.label === 'Source photograph' && link.href === picture.sourceUrl));
    expect(section, picture.id).toBeDefined();
    expect(section?.text).toContain(picture.credit);
    expect(section?.text).toContain(picture.licence);
  }
});
