import { describe, expect, it, vi } from 'vitest';
import { CloudflareTurnProvider, CloudflareUsageSource, UsageMeter, createRelay, stunGrant, emptyGrant } from './relay';
const response = () => Response.json({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turn:turn.cloudflare.com:53?transport=udp', 'turn:turn.cloudflare.com:3478?transport=tcp', 'turn:turn.cloudflare.com:80?transport=tcp', 'turns:turn.cloudflare.com:5349?transport=tcp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'short-user', credential: 'short-secret' }] });
describe('C-02 TURN provider', () => {
  it('posts key, bearer and TTL; never logs credentials or token', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(response()); const log = vi.fn();
    const grant = await new CloudflareTurnProvider('key', 'private-token', 3600, request, log).grant();
    expect(request.mock.calls[0]?.[0]).toBe('https://rtc.live.cloudflare.com/v1/turn/keys/key/credentials/generate-ice-servers');
    expect(request.mock.calls[0]?.[1]).toMatchObject({ method: 'POST', headers: { Authorization: 'Bearer private-token' }, body: '{"ttl":3600}' });
    expect(grant).toMatchObject({ relay: 'available', ttlS: 3600 });
    expect(grant.servers).toHaveLength(3); expect(grant.servers[2]?.urls).toHaveLength(2);
    expect(grant.servers.flatMap(server => server.urls)).toContain('turn:turn.cloudflare.com:53?transport=udp');
    expect(grant.servers[0]?.urls).toEqual(['stun:stun.cloudflare.com:3478']); expect(log).not.toHaveBeenCalled();
  });
  it.each(['http', 'json', 'throw', 'malformed'])('falls back safely on %s', async kind => {
    const request = vi.fn<typeof fetch>().mockImplementation(() => {
      if (kind === 'throw') return Promise.reject(new Error('private-token short-secret'));
      return Promise.resolve(kind === 'http' ? new Response('private-token', { status: 403 }) : kind === 'json' ? new Response('bad json') : Response.json({ iceServers: [] }));
    });
    const log = vi.fn(); expect(await new CloudflareTurnProvider('key', 'private-token', 60, request, log).grant()).toEqual({ ...stunGrant(), ttlS: 30 });
    expect(stunGrant().ttlS).toBe(0);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/private-token|short-secret/);
  });
  it('unconfigured dev logs once and never calls fetch', async () => {
    const request = vi.fn<typeof fetch>(); const log = vi.fn(); const provider = createRelay({}, () => undefined, request, log);
    expect(await provider.grant()).toEqual(emptyGrant()); await provider.grant(); expect(log).toHaveBeenCalledTimes(1); expect(request).not.toHaveBeenCalled();
  });
});
describe('C-02 usage meter', () => {
  it('does not wait, deduplicates, caches, cuts off strictly above the limit, resets at UTC month boundary', async () => {
    let bytes = 800e9; const source = { bytes: vi.fn<(start: string, end: string) => Promise<number>>().mockImplementation(() => Promise.resolve(bytes)) }; const meter = new UsageMeter(source);
    const now = Date.parse('2026-01-31T23:50:00Z'); const first = meter.check(now);
    expect(first.allowed).toBe(true); expect(meter.check(now).refresh).toBe(first.refresh); await first.refresh;
    expect(meter.check(now + 1).allowed).toBe(true); expect(source.bytes).toHaveBeenCalledTimes(1);
    bytes++; await meter.check(now + 600000 - 1).refresh; expect(source.bytes).toHaveBeenCalledTimes(1);
    const next = meter.check(now + 600000); expect(next.allowed).toBe(true); await next.refresh;
    expect(source.bytes.mock.calls[1]).toEqual(['2026-02-01T00:00:00.000Z', '2026-02-01T00:00:00.000Z']);
    expect(meter.check(now + 600001).allowed).toBe(false);
  });
  it('keeps issuing within stale grace, then stops; failure logs contain no exception; recovery works', async () => {
    const source = { bytes: vi.fn<() => Promise<number>>().mockResolvedValue(3) }; const log = vi.fn();
    const meter = new UsageMeter(source, 10, 1000, 2000, log); const now = Date.parse('2026-01-01Z');
    await meter.check(now).refresh; source.bytes.mockRejectedValue(new Error('secret'));
    await meter.check(now + 1000).refresh; expect(meter.check(now + 1999).allowed).toBe(true);
    expect(meter.check(now + 2001).allowed).toBe(false); expect(JSON.stringify(log.mock.calls)).not.toContain('secret');
    await meter.check(now + 2001).refresh; source.bytes.mockResolvedValue(4); await meter.check(now + 5000).refresh; expect(meter.check(now + 5001).allowed).toBe(true);
  });
  it('persists the grace deadline and limit across instance replacement', async () => {
    const source = { bytes: () => Promise.resolve(11) }; const meter = new UsageMeter(source, 10);
    await meter.check(1000).refresh; const restored = new UsageMeter(source, 10); restored.restore(meter.snapshot());
    expect(restored.check(1001).allowed).toBe(false);
  });
  it('queries monthly aggregate egress scoped to account and key; rejects GraphQL errors', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ data: { viewer: { accounts: [{ callsTurnUsageAdaptiveGroups: [{ sum: { egressBytes: 123 } }] }] } } }));
    const source = new CloudflareUsageSource('account', 'key', 'token', request);
    expect(await source.bytes('2026-01-01T00:00:00Z', '2026-01-20T12:00:00Z')).toBe(123);
    const body = JSON.parse(request.mock.calls[0]?.[1]?.body as string) as { query: string; variables: object };
    expect(body.variables).toEqual({ account: 'account', key: 'key', start: '2026-01-01T00:00:00Z', end: '2026-01-20T12:00:00Z' }); expect(body.query).toContain('egressBytes');
    request.mockResolvedValue(Response.json({ errors: [{ message: 'secret' }] })); await expect(source.bytes('a', 'b')).rejects.toThrow('Usage unavailable');
  });
});
it('D-119 unknown readings retry at 5, 10, 20 seconds without extending grace', async () => {
  const source = { bytes: vi.fn<() => Promise<number>>().mockRejectedValue(new Error()) };
  const meter = new UsageMeter(source, 10, 600000, 1800000, () => undefined);
  const start = Date.parse('2026-01-01Z');
  expect(meter.check(start).allowed).toBe(true); await meter.check(start).refresh;
  expect(meter.snapshot().nextAt).toBe(start + 5000);
  await meter.check(start + 4999).refresh; expect(source.bytes).toHaveBeenCalledTimes(1);
  await meter.check(start + 5000).refresh; expect(meter.snapshot().nextAt).toBe(start + 15000);
  await meter.check(start + 15000).refresh; expect(meter.snapshot().nextAt).toBe(start + 35000);
  const restored = new UsageMeter(source); restored.restore(meter.snapshot());
  expect(restored.check(start + 1800001).allowed).toBe(false);
});
it('guards late previous-month results and keeps usage monotonic', async () => {
  let finish: (bytes: number) => void = () => undefined;
  const source = { bytes: vi.fn<() => Promise<number>>().mockImplementationOnce(() => new Promise(resolve => { finish = resolve; })).mockResolvedValue(12) };
  const meter = new UsageMeter(source, 10, 1000);
  const old = meter.check(Date.parse('2026-01-31Z')).refresh;
  const feb = Date.parse('2026-02-01Z'); await meter.check(feb).refresh;
  finish(999); await old; expect(meter.snapshot().usage).toBe(12);
  source.bytes.mockResolvedValue(2); await meter.check(feb + 1000).refresh;
  expect(meter.snapshot().usage).toBe(12); expect(meter.check(feb + 1001).allowed).toBe(false);
});
it('half-configured analytics grants during grace, persists first attempt, then withholds', async () => {
  const start = Date.parse('2026-01-01Z'); const now = vi.spyOn(Date, 'now').mockReturnValue(start);
  const tasks: Promise<void>[] = []; const put = vi.fn<() => Promise<void>>().mockResolvedValue();
  const request = vi.fn<typeof fetch>().mockImplementation(() => Promise.resolve(response()));
  const provider = createRelay({ TURN_KEY_ID: 'key', TURN_API_TOKEN: 'token', TURN_ACCOUNT_ID: 'account' }, p => { tasks.push(p); }, request, () => undefined,
    { get: () => Promise.resolve(undefined), put });
  expect((await provider.grant()).relay).toBe('available'); await Promise.all(tasks);
  expect(put).toHaveBeenCalledWith(expect.objectContaining({ firstAt: start, nextAt: start + 5000 }));
  now.mockReturnValue(start + 1800001); expect(await provider.grant()).toMatchObject({ relay: 'limit-reached', ttlS: 60 }); await Promise.all(tasks); now.mockRestore();
});
it('default fetch wrappers preserve the Workers receiver for credentials and analytics', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = function (this: unknown, input) {
    if (this !== undefined && this !== globalThis) throw new Error('Illegal invocation');
    return Promise.resolve((typeof input === 'string' ? input : input instanceof URL ? input.href : input.url).includes('graphql') ? Response.json({ data: { viewer: { accounts: [{ callsTurnUsageAdaptiveGroups: [{ sum: { egressBytes: 1 } }] }] } } }) : response());
  };
  try {
    expect((await new CloudflareTurnProvider('k', 't').grant()).relay).toBe('available');
    expect(await new CloudflareUsageSource('a', 'k', 't').bytes('start', 'end')).toBe(1);
  } finally { globalThis.fetch = original; }
});

it('D-119 restores retryMs and resets it to five seconds after success', async () => {
  const source = { bytes: vi.fn<() => Promise<number>>().mockRejectedValue(new Error()) };
  const meter = new UsageMeter(source, 10, 100000, 1800000, () => undefined);
  const start = Date.parse('2026-01-01Z');
  await meter.check(start).refresh; await meter.check(start + 5000).refresh;
  const restored = new UsageMeter(source, 10, 100000, 1800000, () => undefined); restored.restore(meter.snapshot());
  await restored.check(start + 15000).refresh;
  expect(restored.snapshot().nextAt).toBe(start + 35000);
  source.bytes.mockResolvedValue(1); await restored.check(start + 35000).refresh;
  expect(restored.snapshot().retryMs).toBe(5000);
  source.bytes.mockRejectedValue(new Error()); await restored.check(start + 135000).refresh;
  expect(restored.snapshot().nextAt).toBe(start + 140000);
});
it('D-119 a late previous-month failure cannot increase this month retry', async () => {
  let reject: () => void = () => undefined;
  const source = { bytes: vi.fn<() => Promise<number>>().mockImplementationOnce(() => new Promise((_, fail) => { reject = () => { fail(new Error()); }; })).mockResolvedValue(1) };
  const meter = new UsageMeter(source, 10, 100000, 1800000, () => undefined);
  const old = meter.check(Date.parse('2026-01-31Z')).refresh;
  await meter.check(Date.parse('2026-02-01Z')).refresh;
  reject(); await old; expect(meter.snapshot().retryMs).toBe(5000);
});

it.each([true, false])('D-121 restored attempted meter skips wait with hanging stale analytics (good=%s)', async good => {
  vi.useFakeTimers();
  try {
    const now = Date.UTC(2026, 10, 17); vi.setSystemTime(now);
    const request = vi.fn<typeof fetch>(input => (typeof input === 'string' ? input : input instanceof URL ? input.href : input.url).includes('graphql') ? new Promise(() => undefined) : Promise.resolve(response()));
    const relay = createRelay({ TURN_KEY_ID: 'k', TURN_API_TOKEN: 't', TURN_ACCOUNT_ID: 'a', TURN_ANALYTICS_TOKEN: 't' }, () => undefined, request, () => undefined, {
      get: () => Promise.resolve({ month: '2026-11-01T00:00:00.000Z', usage: 0, goodAt: good ? now - 700000 : null, firstAt: now - 700000, nextAt: now - 1 }),
      put: () => Promise.resolve(),
    });
    let done = false;
    const pending = relay.grant().then(grant => { done = true; return grant; });
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(true); expect((await pending).relay).toBe('available');
    expect(request).toHaveBeenCalledTimes(2);
  } finally { vi.useRealTimers(); }
});
