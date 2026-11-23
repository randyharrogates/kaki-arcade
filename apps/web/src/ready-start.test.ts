import { expect, it } from 'vitest';
import { phoneController } from './phone';
import { controllerLayout } from './menu-controller';
import { readyStartFixture } from './ready-start.fixture';

it('CTRL-005 CTRL-006 initial leader layout stays in starting until input can be accepted', async () => {
  const f = await readyStartFixture();
  try {
    // The real reconnect receiver validates picker metadata before publishing it.
    expect(f.view.picker?.game?.id).toBe('tabao-rush');
    expect(f.view.gameLayout?.controls[0]).toMatchObject({ text: 'Cap · ○ to take' });
    expect(f.view.teamSetup).toBeNull();
    expect(f.view.phase).toBe('lobby');
    // CTRL-001: the starting screen draws the standard controller with no active faces.
    const earlyController = phoneController(f.view);
    const press = () => { f.phone.controllerInput({ control: 'circle', phase: 'press', value: true, revision: f.view.gameLayout?.revision ?? -1 }); };
    expect(earlyController).not.toBeNull();
    expect(controllerLayout(f.view)?.controls.map(c => c.kind)).toEqual(['stick','button','button','button','button']);
    expect(controllerLayout(f.view)?.controls.filter(c => c.kind === 'button').every(c => c.disabled)).toBe(true);
    press();
    expect(f.sent).toBe(0);
    expect(f.accepted).toBe(0);
    await f.finish();
    expect(f.view.picker?.game?.id).toBe('tabao-rush');
    expect(phoneController(f.view)).not.toBeNull();
    press();
    f.step();
    expect(f.sent).toBe(1);
    expect(f.accepted).toBe(1);
    expect(f.view.gameLayout?.controls[0]).toMatchObject({ text: 'Ready · × to release' });
  } finally { f.stop(); }
});
