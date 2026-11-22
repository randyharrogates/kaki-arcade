import { expect, it } from 'vitest';
import { keyboardTeamsBundle } from './presentation.mjs';
it('PLAT-024/025 builds a standalone hook-capable TeamSetup presentation without a browser', async () => {
  const code = await keyboardTeamsBundle();
  expect(code).toContain('KeyboardTeamsFixture');
  expect(code).toContain('renderKeyboardTeams');
  expect(code).toContain('.team-screen');
  expect(code).toContain('document.head.appendChild(style)');
  expect(code).not.toMatch(/from ["']preact/);
  expect(code).not.toContain('/@fs');
});
