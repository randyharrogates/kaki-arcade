import { decodeToPhoneSignal, MAX_ICE_URLS } from '@kaki/protocol';
import type { IceGrant } from '@kaki/protocol';
export interface TurnProvider { grant(): Promise<IceGrant> }
export interface UsageSource { bytes(start: string, end: string): Promise<number> }
export type RelayLog = (message: string) => void;
export const relayLog: RelayLog = message => {
  // Only fixed, anonymous operational messages are passed here.
  // eslint-disable-next-line no-console
  console.warn(message);
};
export const emptyGrant = (): IceGrant => ({ servers: [], ttlS: 0, relay: 'off' });
export const stunGrant = (relay: IceGrant['relay'] = 'off'): IceGrant => ({
  servers: [{ urls: ['stun:stun.cloudflare.com:3478'], username: null, credential: null }], ttlS: relay === 'off' ? 0 : 60, relay,
});
export interface RelayEnv {
  TURN_KEY_ID?: string;
  TURN_API_TOKEN?: string;
  TURN_ACCOUNT_ID?: string;
  TURN_ANALYTICS_TOKEN?: string;
  TURN_TTL_S?: string;
  TURN_LIMIT_GB?: string;
  TURN_USAGE_CACHE_S?: string;
  TURN_USAGE_GRACE_S?: string;
}
function number(value: string | undefined, fallback: number, max = Infinity): number {
  const parsed = Number(value);
  return value !== undefined && Number.isFinite(parsed) && parsed >= 0 && parsed <= max ? parsed : fallback;
}
/** No response bodies, headers, usernames or thrown error text reach logs. */
export class CloudflareTurnProvider implements TurnProvider {
  constructor(private readonly key: string, private readonly token: string, private readonly ttl = 3600,
    private readonly request: typeof fetch = (input, init) => fetch(input, init), private readonly log: RelayLog = relayLog) {}
  async grant(): Promise<IceGrant> {
    try {
      const response = await this.request(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(this.key)}/credentials/generate-ice-servers`, {
        method: 'POST', headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: this.ttl }), signal: AbortSignal.timeout(2500),
      });
      if (!response.ok) throw new Error();
      const data: unknown = await response.json();
      const body = data as { iceServers?: { urls: string | string[]; username?: string; credential?: string }[] };
      if (!Array.isArray(body.iceServers)) throw new Error();
      const turn = body.iceServers.flatMap(server => {
        const urls = (typeof server.urls === 'string' ? [server.urls] : server.urls).filter(url => /^turns?:/.test(url));
        const entries: IceGrant['servers'] = [];
        for (let index = 0; index < urls.length; index += MAX_ICE_URLS) {
          entries.push({ urls: urls.slice(index, index + MAX_ICE_URLS), username: server.username ?? null, credential: server.credential ?? null });
        }
        return entries;
      });
      const ice: IceGrant = { servers: [...stunGrant().servers, ...turn], ttlS: this.ttl, relay: 'available' };
      // Validate the final external payload with the client's bounded wire validator.
      const checked = decodeToPhoneSignal(JSON.stringify({ v: 1, t: 'ice', ice }));
      if (!checked.ok || !turn.length || turn.some(server => !server.username || !server.credential)) throw new Error();
      return ice;
    } catch { this.log('TURN credential request failed; using STUN only'); return { ...stunGrant(), ttlS: 30 }; }
  }
}
export class CloudflareUsageSource implements UsageSource {
  constructor(private readonly account: string, private readonly key: string, private readonly token: string,
    private readonly request: typeof fetch = (input, init) => fetch(input, init)) {}
  async bytes(start: string, end: string): Promise<number> {
    const response = await this.request('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST', headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: `query Usage($account: String!, $key: String!, $start: Time!, $end: Time!) {
        viewer { accounts(filter: {accountTag: $account}) { callsTurnUsageAdaptiveGroups(limit: 1,
          filter: {datetime_geq: $start, datetime_leq: $end, keyId: $key}) { sum { egressBytes } } } } }`,
        variables: { account: this.account, key: this.key, start, end } }), signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) throw new Error('Usage unavailable');
    const data: unknown = await response.json();
    const body = data as { errors?: unknown; data?: { viewer?: { accounts?: { callsTurnUsageAdaptiveGroups: { sum: { egressBytes: number } }[] }[] } } };
    const accounts = body.data?.viewer?.accounts;
    if (body.errors || accounts?.length !== 1) throw new Error('Usage unavailable');
    const groups = accounts[0]?.callsTurnUsageAdaptiveGroups;
    if (!Array.isArray(groups)) throw new Error('Usage unavailable');
    const total = groups.reduce((sum, group) => sum + group.sum.egressBytes, 0);
    if (!Number.isFinite(total) || total < 0) throw new Error('Usage unavailable');
    return total;
  }
}
/** D-119 stale-while-revalidate, after the D-121 first-reading gate. */
export interface UsageSnapshot { month: string; usage: number; goodAt: number | null; nextAt: number; firstAt?: number | undefined; retryMs?: number }
export class UsageMeter {
  private month = '';
  private firstAt: number | undefined;
  private retryMs = 5000;
  private usage = 0;
  private goodAt: number | null = null;
  private nextAt = 0;
  private pending: Promise<void> | null = null;
  constructor(private readonly source: UsageSource, private readonly limit = 800e9,
    private readonly cacheMs = 600000, private readonly graceMs = 1800000,
    private readonly log: RelayLog = relayLog) {}
  snapshot(): UsageSnapshot { return { month: this.month, usage: this.usage, goodAt: this.goodAt, nextAt: this.nextAt, firstAt: this.firstAt, retryMs: this.retryMs }; }
  restore(value: UsageSnapshot | undefined): void {
    if (value) { this.month = value.month; this.usage = value.usage; this.goodAt = value.goodAt; this.nextAt = value.nextAt; this.firstAt = value.firstAt; this.retryMs = value.retryMs ?? 5000; }
  }
  check(now: number): { allowed: boolean; refresh: Promise<void> | null } {
    const date = new Date(now);
    const month = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)).toISOString();
    if (this.month !== month) { this.month = month; this.usage = 0; this.goodAt = null; this.nextAt = 0; this.pending = null; this.firstAt = undefined; this.retryMs = 5000; }
    if (now >= this.nextAt && !this.pending) {
      this.firstAt ??= now;
      this.nextAt = now + Math.min(this.retryMs, this.cacheMs);
      const task = this.source.bytes(month, date.toISOString()).then(bytes => {
        if (!Number.isFinite(bytes) || bytes < 0) throw new Error();
        if (this.month === month) { this.usage = Math.max(this.usage, bytes); this.goodAt = now; this.nextAt = now + this.cacheMs; this.retryMs = 5000; }
      }).catch(() => { if (this.month === month) this.retryMs = Math.min(this.retryMs * 2, this.cacheMs); this.log('TURN usage unavailable'); }).finally(() => { if (this.pending === task) this.pending = null; });
      this.pending = task;
    }
    return { allowed: now - (this.goodAt ?? this.firstAt ?? now) <= this.graceMs && this.usage <= this.limit, refresh: this.pending };
  }
}
export function createRelay(env: RelayEnv, waitUntil: (promise: Promise<void>) => void,
  request: typeof fetch = (input, init) => fetch(input, init), log: RelayLog = relayLog,
  storage?: { get(): Promise<UsageSnapshot | undefined>; put(value: UsageSnapshot): Promise<void> }): TurnProvider {
  if (!env.TURN_KEY_ID || !env.TURN_API_TOKEN) {
    log('TURN not configured; using no ICE servers');
    return { grant: () => Promise.resolve(emptyGrant()) };
  }
  const provider = new CloudflareTurnProvider(env.TURN_KEY_ID, env.TURN_API_TOKEN,
    Math.max(1, Math.floor(number(env.TURN_TTL_S, 3600, 86400))), request, log);
  const source: UsageSource = env.TURN_ACCOUNT_ID && env.TURN_ANALYTICS_TOKEN
    ? new CloudflareUsageSource(env.TURN_ACCOUNT_ID, env.TURN_KEY_ID, env.TURN_ANALYTICS_TOKEN, request)
    : { bytes: () => Promise.reject(new Error()) };
  const meter = new UsageMeter(source, number(env.TURN_LIMIT_GB, 800) * 1e9,
    Math.max(1000, number(env.TURN_USAGE_CACHE_S, 600) * 1000), number(env.TURN_USAGE_GRACE_S, 1800) * 1000, log);
  const loaded = storage?.get().then(value => { meter.restore(value); }).catch(() => { log('TURN usage cache unavailable'); });
  let first: Promise<void> | undefined;
  return { async grant() {
    await loaded;
    const snapshot = meter.snapshot();
    const neverAttempted = snapshot.firstAt === undefined && snapshot.goodAt === null;
    let status = meter.check(Date.now());
    if (status.refresh) waitUntil(status.refresh.then(async () => { if (storage) await storage.put(meter.snapshot()); }).catch(() => { log('TURN usage cache unavailable'); }));
    if (neverAttempted) first ??= new Promise<void>(resolve => {
      const timer = setTimeout(resolve, 2000);
      void Promise.resolve(status.refresh).then(() => { clearTimeout(timer); resolve(); });
    });
    await first;
    status = meter.check(Date.now());
    return status.allowed ? provider.grant() : stunGrant('limit-reached');
  } };
}
