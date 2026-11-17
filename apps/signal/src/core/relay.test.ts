import { describe, expect, it, vi } from 'vitest';
import { CloudflareTurnProvider, CloudflareUsageSource, UsageMeter, createRelay, stunGrant } from './relay';
import { handle, newRoom } from './room';
const response = () => Response.json({ iceServers: [{ urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turn:turn.cloudflare.com:443?transport=udp', 'turn:turn.cloudflare.com:3478?transport=tcp', 'turn:turn.cloudflare.com:80?transport=tcp', 'turns:turn.cloudflare.com:5349?transport=tcp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'short-user', credential: 'short-secret' }] });
describe('C-02 TURN provider', () => {
  it('posts key, bearer and TTL; never logs credentials or token', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(response()); const log = vi.fn();
    const grant = await new CloudflareTurnProvider('key', 'private-token', 3600, request, log).grant();
    expect(request.mock.calls[0]?.[0]).toBe('https://rtc.live.cloudflare.com/v1/turn/keys/key/credentials/generate-ice-servers');
    expect(request.mock.calls[0]?.[1]).toMatchObject({ method: 'POST', headers: { Authorization: 'Bearer private-token' }, body: '{"ttl":3600}' });
    expect(grant).toMatchObject({ relay: 'available', ttlS: 3600 });
    expect(grant.servers).toHaveLength(3); expect(grant.servers[2]?.urls).toHaveLength(2);
    expect(grant.servers[0]?.urls).toEqual(['stun:stun.cloudflare.com:3478']); expect(log).not.toHaveBeenCalled();
  });
  it.each(['http', 'json', 'throw', 'malformed'])('falls back safely on %s', async kind => {
    const request = vi.fn<typeof fetch>().mockImplementation(() => {
      if (kind === 'throw') return Promise.reject(new Error('private-token short-secret'));
      return Promise.resolve(kind === 'http' ? new Response('private-token', { status: 403 }) : kind === 'json' ? new Response('bad json') : Response.json({ iceServers: [] }));
    });
    const log = vi.fn(); expect(await new CloudflareTurnProvider('key', 'private-token', 60, request, log).grant()).toEqual(stunGrant());
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/private-token|short-secret/);
  });
  it('unconfigured dev logs once and never calls fetch', async () => {
    const request = vi.fn<typeof fetch>(); const log = vi.fn(); const provider = createRelay({}, () => undefined, request, log);
    expect(await provider.grant()).toEqual(stunGrant()); await provider.grant(); expect(log).toHaveBeenCalledTimes(1); expect(request).not.toHaveBeenCalled();
  });
});
describe('C-02 usage meter', () => {
  it('does not wait, deduplicates, caches, cuts off strictly above the limit, resets at UTC month boundary', async () => {
    let bytes = 800e9; const source = { bytes: vi.fn<(start: string, end: string) => Promise<number>>().mockImplementation(() => Promise.resolve(bytes)) }; const meter = new UsageMeter(source);
    const now = Date.parse('2026-01-31T23:50:00Z'); const first = meter.check(now);
    expect(first.allowed).toBe(false); expect(meter.check(now).refresh).toBe(first.refresh); await first.refresh;
    expect(meter.check(now + 1).allowed).toBe(true); expect(source.bytes).toHaveBeenCalledTimes(1);
    bytes++; await meter.check(now + 600000 - 1).refresh; expect(source.bytes).toHaveBeenCalledTimes(1);
    const next = meter.check(now + 600000); expect(next.allowed).toBe(false); await next.refresh;
    expect(source.bytes.mock.calls[1]).toEqual(['2026-02-01T00:00:00.000Z', '2026-02-01T00:00:00.000Z']);
    expect(meter.check(now + 600001).allowed).toBe(false);
  });
  it('keeps issuing within stale grace, then stops; failure logs contain no exception; recovery works', async () => {
    const source = { bytes: vi.fn<() => Promise<number>>().mockResolvedValue(3) }; const log = vi.fn();
    const meter = new UsageMeter(source, 10, 1000, 2000, log); const now = Date.parse('2026-01-01Z');
    await meter.check(now).refresh; source.bytes.mockRejectedValue(new Error('secret'));
    await meter.check(now + 1000).refresh; expect(meter.check(now + 2999).allowed).toBe(true);
    expect(meter.check(now + 3001).allowed).toBe(false); expect(JSON.stringify(log.mock.calls)).not.toContain('secret');
    await meter.check(now + 3001).refresh; source.bytes.mockResolvedValue(4); await meter.check(now + 5000).refresh; expect(meter.check(now + 5001).allowed).toBe(true);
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
  it('carries cut-off STUN grant through a room join and refresh without dropping direct signalling', async () => {
    const meter = new UsageMeter({ bytes: () => Promise.resolve(801e9) }); await meter.check(1000).refresh;
    const grant = stunGrant(meter.check(1001).allowed ? 'off' : 'limit-reached');
    let room = newRoom('BCDF2345', 'h'.repeat(32), 1000);
    room = handle(room, { t: 'connect', id: 'phone', roomToken: 'p'.repeat(32), authenticatedHost: false }, 1001).state;
    const joined = handle(room, { t: 'message', id: 'phone', data: JSON.stringify({ v: 1, t: 'join', code: 'BCDF2345', roomToken: null }) }, 1002, grant);
    expect(joined.sends.find(s => s.message.t === 'joined')?.message).toMatchObject({ ice: grant });
    expect(joined.closes).toEqual([]);
    const refresh = handle(joined.state, { t: 'message', id: 'phone', data: '{"v":1,"t":"relay"}' }, 1003, grant);
    expect(refresh.sends[0]?.message).toMatchObject({ t: 'ice', ice: grant });
  });
});
