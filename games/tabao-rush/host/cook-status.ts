/** NFR-A11Y: omit separators with omitted status copy. */
export function joinCookStatus(name: string, status: string): string {
  return [name, status].filter(Boolean).join(' · ');
}
