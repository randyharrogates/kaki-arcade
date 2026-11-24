// PLAT-006/025/034: integrator-only capture fixture, never imported by the app.
import { h, Fragment, render } from '../../apps/web/node_modules/preact';
import { createRoom, initialPicker, LOCAL_CONNECTION } from '../../packages/platform/src/index';
import { GamePicker } from '../../apps/web/src/picker-route';
import { RoomCode } from '../../apps/web/src/room-code';
import { sessionDisplayStore } from '../../apps/web/src/session-display';
import { prepareSetup, loadSessionGame } from '../../apps/web/src/session-loading';
import { settingsView, reconcileSettings } from '../../apps/web/src/game-setup';
import { gameMetas } from '../../apps/web/src/game-registry';
export async function mountWidePicker() {
  const { schema } = await prepareSetup((await loadSessionGame('rabakz')).game);
  const setup = { kind: 'team-setup' as const, revision: 1, screen: 'choice' as const, enabled: false, teamsOffered: true, teamsReason: null, players: [], error: null, settings: settingsView(schema, reconcileSettings(schema)) };
  const app = document.getElementById('app');
  if (app) app.hidden = true;
  const root = document.createElement('div');
  root.id = 'x28-capture'; document.body.append(root);
  const players = Array.from({ length: 8 }, (_, i) => ({ id: `wide-${String(i)}`, seat: i + 1,
    connectionId: i === 0 ? LOCAL_CONNECTION : `phone-${String(i)}`,
    name: i % 2 ? 'MOHAMMAD ALI' : 'WWWWWWWWWWWW', colour: i + 1, seatToken: 'x'.repeat(32), deviceId: `device-${String(i)}`, midGameJoin: false, team: null, quality: null, disconnectedAt: i < 2 ? 0 : null }));
  render(h(Fragment, null,
    h(RoomCode, { displays: sessionDisplayStore(), codeGroups: ['ABCD', 'EFGH'], joinLink: 'https://kaki.example/play', playing: false, showJoin: true }),
    h(GamePicker, { setup, room: { ...createRoom(), leader: 1, players }, state: { ...initialPicker(gameMetas), focus: 'rabakz', screen: 'start' } })), root);
}
