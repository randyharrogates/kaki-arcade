import { expect, it } from 'vitest';
import { actionRefusal, SHELL_CONTROLS } from './action-refusal';

it('PLAT-006/025 shell controls receive no pre-session refusal receipt', () => {
  for (const control of [...SHELL_CONTROLS, 'console-pause', 'console-resume', 'console-quit', 'console-settings-audio']) {
    for (const reason of ['host-no-session', 'host-start-abandoned', 'view-channel-missing']) {
      expect(actionRefusal({ t: 'action', rev: 0, data: { control, value: 7 } }, reason)).toBeNull();
    }
  }
  expect(actionRefusal({ t: 'action', rev: 0, data: { control: 'answer', value: 7 } }, 'host-no-session'))
    .toMatchObject({ t: 'action-receipt', control: 'answer', reason: 'host-no-session' });
});
