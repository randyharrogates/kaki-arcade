import type { ContentBounds } from '@kaki/platform';
let nextRegistration = 0, activeRegistration = 0;
let provider: ContentBounds | null = null;
const listeners = new Set<() => void>();
/** PLAT-034: registration is a layout change, even when the provider is unchanged. */
export function registerContentBounds(next: ContentBounds | null) {
  provider = next;
  for (const listener of listeners) listener();
}
export function subscribeContentBounds(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function measureContent() { return provider?.() ?? null; }

/** An outgoing or asynchronously cancelled screen cannot clear its replacement. */
export function contentBoundsRegistration() {
  const id = ++nextRegistration;
  let disposed = false;
  const register = (next: ContentBounds | null) => {
    if (disposed || id < activeRegistration) return;
    activeRegistration = id;
    registerContentBounds(next);
  };
  return { register,
    activate() { if (id > activeRegistration) { activeRegistration = id; registerContentBounds(null); } },
    dispose() { register(null); disposed = true; },
  };
}
