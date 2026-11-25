import { adaptiveCorner, intersects } from './room-code-layout';
import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { contentBoundsKeyMismatch, measureContent, subscribeContentBounds, contentBoundsRegistration } from './room-code-measure';
afterEach(() => { contentBoundsRegistration().register(null); });
it('PLAT-034 registers, replaces and withdraws without measuring on publication', () => {
  const changed = vi.fn(), provider = vi.fn(() => []);
  const stop = subscribeContentBounds(changed);
  expect(measureContent()).toBeNull();
  const registration = contentBoundsRegistration();
  registration.register(provider); registration.register(provider);
  expect(changed).toHaveBeenCalledTimes(2);
  expect(provider).not.toHaveBeenCalled();
  expect(measureContent()).toEqual([]);
  registration.register(null); expect(measureContent()).toBeNull(); stop();
});
it('PLAT-034 room-code production files contain no game selectors or measurement events', () => {
  for (const file of readdirSync('apps/web/src').filter(name => /^room-code.*\.tsx?$/.test(name) && !name.includes('.test.') && !name.includes('.fixture.'))) {
    expect(readFileSync(`apps/web/src/${file}`, 'utf8')).not.toMatch(/(?:rz|pp|tr)-|kaki-measure-content|kaki-host-screen-ready/);
  }
});

it('PLAT-034 outgoing cleanup cannot clear or revive a replacement provider', () => {
  const old = contentBoundsRegistration(), next = contentBoundsRegistration();
  old.register(() => []);
  next.register(() => [{ x: 1, y: 2, width: 3, height: 4 }]);
  old.register(() => []); // A late readiness callback from an outgoing screen.
  old.dispose(); old.register(() => []);
  expect(measureContent()).toEqual([{ x: 1, y: 2, width: 3, height: 4 }]);
  next.dispose(); expect(measureContent()).toBeNull();
});

it('PLAT-034 changing to a screen without a provider clears the previous game', () => {
  const old = contentBoundsRegistration(), next = contentBoundsRegistration();
  old.register(() => []); next.activate();
  old.register(() => []);
  expect(measureContent()).toBeNull(); next.dispose();
});

it('PLAT-034 registration bumps the RoomCode measurement key once; stale registrations do not', () => {
  const old = contentBoundsRegistration(), active = contentBoundsRegistration();
  old.register(() => []);
  let size = 0;
  const stop = subscribeContentBounds(() => { size += 1; });
  const key = () => `question:${String(size)}`;
  expect(key()).toBe('question:0');
  active.register(() => []);
  expect(key()).toBe('question:1');
  old.register(() => []); old.dispose(); old.register(null);
  expect(key()).toBe('question:1');
  stop(); active.dispose();
});

it('PLAT-034 provider content moves the chip to a free corner without overlap', () => {
  const registration = contentBoundsRegistration();
  const boxes = [{ x: 1300, y: 34, width: 565, height: 200 }];
  expect(adaptiveCorner([]).corner).toBe('top-right');
  registration.register(() => boxes);
  const measured = measureContent();
  expect(measured).toEqual(boxes);
  const placement = adaptiveCorner(measured ?? []);
  expect(placement).toMatchObject({ corner: 'bottom-right', compact: false });
  for (const box of boxes) expect(intersects(placement.rect, box)).toBe(false);
  registration.dispose();
});

it('PLAT-034 incoming tutorial cannot measure a registered outgoing picker', () => {
  const registration = contentBoundsRegistration();
  registration.register(() => [], 'pick:::');
  expect(measureContent('tutorial:::')).toBeNull();
  const kitchen = { x: 92, y: 117.48, width: 1002, height: 721.52 };
  registration.register(() => [kitchen], 'tutorial:::');
  expect(measureContent('tutorial:::')).toEqual([kitchen]);
});

it('PLAT-034 distinguishes provider-key mismatch from same-key withdrawal', () => {
  const registration = contentBoundsRegistration();
  registration.register(() => [], 'next');
  expect(measureContent('old')).toBeNull();
  expect(contentBoundsKeyMismatch('old')).toBe(true);
  registration.register(null, 'old');
  expect(measureContent('old')).toBeNull();
  expect(contentBoundsKeyMismatch('old')).toBe(false);
});

it('PLAT-034 activation stays unknown through preparation; keyed absence or readiness resolves it', () => {
  const registration = contentBoundsRegistration();
  registration.activate();
  expect(measureContent('pick:::')).toBeNull();
  expect(contentBoundsKeyMismatch('pick:::')).toBe(true);
  registration.register(null, 'pick:::');
  expect(contentBoundsKeyMismatch('pick:::')).toBe(false);
  const next = contentBoundsRegistration(); next.activate();
  expect(contentBoundsKeyMismatch('pick:::')).toBe(true);
  next.ready('pick:::');
  expect(contentBoundsKeyMismatch('pick:::')).toBe(false);
  expect(measureContent('pick:::')).toBeNull();
  next.dispose();
  expect(contentBoundsKeyMismatch('pick:::')).toBe(true);
});
it('PLAT-034 readiness and outgoing disposal cannot replace current keyed bounds', () => {
  const old = contentBoundsRegistration(); old.activate();
  const current = contentBoundsRegistration(); current.activate();
  current.register(() => [], 'pick:::');
  old.ready('old'); old.dispose(); current.ready('other');
  expect(contentBoundsKeyMismatch('pick:::')).toBe(false);
  expect(measureContent('pick:::')).toEqual([]);
});


it('PLAT-034 slow cook-picker preparation cannot be mistaken for settled provider absence', () => {
  const registration = contentBoundsRegistration();
  registration.activate();
  // Even after a chip settlement timer, preparation remains unknown.
  expect(contentBoundsKeyMismatch('pick:::')).toBe(true);
  expect(measureContent('pick:::')).toBeNull();
  const picker = [{ x: 21, y: 194, width: 1878, height: 687 }];
  registration.register(() => picker, 'pick:::');
  expect(contentBoundsKeyMismatch('pick:::')).toBe(false);
  expect(measureContent('pick:::')).toEqual(picker);
  registration.dispose();
});
