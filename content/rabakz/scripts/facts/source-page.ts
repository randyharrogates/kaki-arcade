// RZ-027: every source-page hop is approved before the polite client sees it.
import { approvedSource } from '../../src/facts';
import type { ApprovedSource } from '../../src/facts';
import { USER_AGENT } from './resolve';
import type { Fetch } from './resolve';

export async function fetchSourcePage(url: string, sources: readonly ApprovedSource[], client: Fetch) {
  const original = approvedSource(url, sources);
  if (!original) throw new Error(`source-domain: ${url}`);
  let current = url; let currentApproval = original;
  for (let hops = 0; ; hops++) {
    const response = await client(current, { redirect: 'manual', headers: { 'User-Agent': USER_AGENT } });
    if (response.status !== undefined && response.status >= 300 && response.status < 400) {
      const location = response.headers?.get('location');
      let target = '(missing Location)';
      try { if (location) target = new URL(location, current).href; }
      catch { throw new Error(`source-fetch: refused redirect to ${String(location)}`); }
      const approved = approvedSource(target, sources);
      if (hops >= 3 || approved?.org !== original.org || approved.tier > currentApproval.tier || !target.startsWith('https://')) throw new Error(`source-fetch: refused redirect to ${target}`);
      current = target; currentApproval = approved; continue;
    }
    if (!response.ok) throw new Error('HTTP fetch failed (non-2xx)');
    const body = await response.json();
    if (typeof body !== 'string') throw new Error('Page response is not text');
    return { body, ...(current !== url ? { finalUrl: current } : {}) };
  }
}
