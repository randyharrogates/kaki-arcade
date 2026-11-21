/** RZ-007: one sign convention on TV and phones, including zero. */
export function signedPoints(value: number): string {
  return value < 0 ? `−${String(-value)}` : value > 0 ? `+${String(value)}` : '0';
}
