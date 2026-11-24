/** NFR-A11Y: comparison flags are lazy; production must never inspect the URL. */
export function typeOption(dev: boolean, search: () => string): string | undefined {
  if (!dev) return undefined;
  const encoded = /(?:^|[?&])type=([^&]*)/.exec(search())?.[1];
  let value: string;
  try { value = decodeURIComponent(encoded ?? '').replaceAll('φ','phi'); } catch { return undefined; }
  return /^(?:(?:cook|setup|refusal|choices|settings|removal|address)-(?:A|B|A-phi)|(?:coop|versus)-(?:K1|K2|K-phi))$/.test(value) ? value : undefined;
}
