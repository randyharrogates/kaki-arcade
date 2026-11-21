/** RZ-033: preserve saved intermediate values (the Music default is 55). */
export function stepLevel(level: number, direction: -1 | 1): number {
  return Math.max(0, Math.min(100, level + direction * 10));
}

/** Shared slider key handling for the TV keyboard and forwarded phone keys. */
export function pauseLevelKey(event: Pick<KeyboardEvent, 'key' | 'repeat' | 'preventDefault' | 'stopPropagation'>, change: (direction: -1 | 1) => void): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault(); event.stopPropagation();
  if (!event.repeat) change(event.key === 'ArrowLeft' ? -1 : 1);
}
