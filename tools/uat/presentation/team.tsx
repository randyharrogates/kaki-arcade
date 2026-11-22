// PLAT-024/025: Vite resolves this fixture and TeamSetup to the same Preact runtime.
import { h, render } from '../../../apps/web/node_modules/preact';
import { TeamSetup } from '../../../apps/web/src/team-setup-route';

/** Render through the application's Preact instance, including its hook dispatcher. */
export function renderKeyboardTeams(props: Parameters<typeof TeamSetup>[0]) {
  render(h(TeamSetup, props), document.body);
}
