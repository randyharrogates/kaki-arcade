import { expect, it } from 'vitest';
import { chromiumGpuArgs, softwareWebglFailure } from './webgl';
it('TR-052 selects Metal only for macOS Chromium engines', () => {
  for (const engine of ['chromium', 'chrome']) expect(chromiumGpuArgs('darwin', engine)).toEqual(['--use-angle=metal']);
  expect(chromiumGpuArgs('darwin', 'webkit')).toEqual([]);
  expect(chromiumGpuArgs('linux', 'chromium')).toEqual([]);
});
it('TR-052 flags macOS SwiftShader without rejecting hardware renderers', () => {
  expect(softwareWebglFailure('darwin', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)')).toBe(true);
  expect(softwareWebglFailure('darwin', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M3)')).toBe(false);
  expect(softwareWebglFailure('linux', 'SwiftShader')).toBe(false);
  expect(softwareWebglFailure('darwin', 'WebGL unavailable')).toBe(true);
  expect(softwareWebglFailure('linux', 'WebGL unavailable')).toBe(false);
  expect(softwareWebglFailure('darwin', undefined)).toBe(false);
});
