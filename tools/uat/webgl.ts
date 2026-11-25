/** TR-052: macOS Chromium must use the device GPU in headless UAT too. */
export function chromiumGpuArgs(platform: string, engine: string): string[] {
  return platform === 'darwin' && (engine === 'chromium' || engine === 'chrome') ? ['--use-angle=metal'] : [];
}
export function softwareWebglFailure(platform: string, renderer: string | undefined): boolean {
  return platform === 'darwin' && /SwiftShader|WebGL unavailable/i.test(renderer ?? '');
}
