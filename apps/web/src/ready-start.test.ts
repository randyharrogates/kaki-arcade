import { expect, it } from 'vitest';
import { phoneController } from './phone';
import { readyStartFixture } from './ready-start.fixture';

it('CTRL-005 CTRL-006 initial leader layout stays in starting until input can be accepted', async () => {
  const f = await readyStartFixture();
  try {
    // The real reconnect receiver validates picker metadata before publishing it.
    expect(f.view.picker?.game?.id).toBe('tabao-rush');
    expect(f.view.gameLayout?.controls[0]).toMatchObject({ text: 'You are on Cap · Circle to take' });
    expect(f.view.teamSetup).toBeNull();
    expect(f.view.phase).toBe('lobby');
    // Press Circle at the first available selection remote.
    const earlyController = phoneController(f.view);
    const press = () => { f.phone.controllerInput({ control: 'circle', phase: 'press', value: true, revision: f.view.gameLayout?.revision ?? -1 }); };
    if (earlyController) press();
    await f.finish();
    expect(f.view.picker?.game?.id).toBe('tabao-rush');
    expect(phoneController(f.view)).not.toBeNull();
    if (!earlyController) press();
    f.step();
    expect(f.sent).toBe(1);
    expect(f.accepted).toBe(1);
    expect(f.view.gameLayout?.controls[0]).toMatchObject({ text: 'Ready · Cross to release' });
  } finally { f.stop(); }
});
