import { expect, it } from 'vitest';
import { phoneController } from './phone';
import { readyStartFixture } from './ready-start.fixture';

it('CTRL-005 CTRL-006 TR-020 initial leader layout stays in starting until input can be accepted', async () => {
  const f = await readyStartFixture();
  try {
    // The real reconnect receiver validates picker metadata before publishing it.
    expect(f.view.picker?.game?.id).toBe('tabao-rush');
    expect(f.view.gameLayout?.controls.some(control => control.id === 'ready')).toBe(true);
    expect(f.view.teamSetup).toBeNull();
    expect(f.view.phase).toBe('lobby');
    // Tap once, at the first available controller, just as readyAll does for phone 1.
    const earlyController = phoneController(f.view);
    const press = () => { f.phone.controllerInput({ control: 'ready', phase: 'choose', value: 'ready', revision: f.view.gameLayout?.revision ?? -1 }); };
    if (earlyController) press();
    await f.finish();
    expect(f.view.picker?.game?.id).toBe('tabao-rush');
    expect(phoneController(f.view)).not.toBeNull();
    if (!earlyController) press();
    f.step();
    expect(f.sent).toBe(1);
    expect(f.accepted).toBe(1);
    expect(f.view.gameLayout?.controls.find(control => control.id === 'ready')).toMatchObject({ options: [{ state: 'selected' }] });
  } finally { f.stop(); }
});
