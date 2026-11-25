import type { ContentBounds } from '@kaki/platform';
let nextRegistration = 0, activeRegistration = 0;
let providerKey: string | undefined;
let pending = false;
let provider: ContentBounds | null = null;
const listeners = new Set<() => void>();
/** PLAT-034: registration is a layout change, even when the provider is unchanged. */
function registerContentBounds(next: ContentBounds | null, key?: string, preparing = false) {
  pending = preparing;
  provider = next;
  providerKey = key;
  for (const listener of listeners) listener();
}
export function subscribeContentBounds(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
/** D-473: a different registered screen must hide the live chip. */
export function contentBoundsKeyMismatch(key?: string) { return pending || key !== undefined && providerKey !== undefined && key !== providerKey; }
export function measureContent(key?: string) { return contentBoundsKeyMismatch(key) ? null : provider?.() ?? null; }

/** An outgoing or asynchronously cancelled screen cannot clear its replacement. */
export function contentBoundsRegistration() {
  const id = ++nextRegistration;
  let disposed = false;
  const register = (next: ContentBounds | null, key?: string) => {
    if (disposed || id < activeRegistration) return;
    activeRegistration = id;
    registerContentBounds(next, key);
  };
  return { register,
    ready(key: string) { if (!disposed && id === activeRegistration && pending) register(null, key); },
    activate() { if (id > activeRegistration) { activeRegistration = id; registerContentBounds(null, undefined, true); } },
    dispose() { if (!disposed && id === activeRegistration) { registerContentBounds(null, undefined, true); } disposed = true; },
  };
}
