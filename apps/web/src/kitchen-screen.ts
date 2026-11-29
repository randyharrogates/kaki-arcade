import { createCookPicker } from '../../../games/tabao-rush/host/cook-picker';
import { measureContentBounds } from '../../../games/tabao-rush/host/content-bounds';
import { showsJoinAddress } from '../../../games/tabao-rush/host/join-address';
import { createSelectorScreen } from '../../../games/tabao-rush/host/level-select';
import type { View } from '../../../games/tabao-rush/host/model';
import type { Options } from '../../../games/tabao-rush/host/screen';
import { stage } from '../../../spikes/tabao-kitchen-comparison/stage.js';
import { festivalCostumes, roomCostume, setFestivalPicking } from './festival-costumes';
import '../../../spikes/tabao-kitchen-comparison/stage.css';

const portraits = new Map(Object.entries(import.meta.glob<string>('../../../assets/src/models/portraits/*.webp', {
  eager: true, query: '?url', import: 'default',
})).map(([path, url]) => [path.split('/').pop()?.replace('.webp', '') ?? '', url]));

function preparationKey(value: unknown) {
  const view = value as View;
  if (view.phase !== 'play' && view.phase !== 'tutorial') return undefined;
  const models = view.cooks.map(cook => {
    const head = view.heads?.[cook.id] ?? 'cap';
    return [cook.id, view.players.find(p => p.id === cook.id)?.seat, roomCostume(head) ?? head];
  });
  return JSON.stringify([view.level.id, models]);
}

export const KitchenScreen = {
  showsJoinAddress,
  preparationKey,
  mount(root: HTMLElement, initial: Options) {
    let latest = initial;
    let generation = 0;
    let page = '';
    let roster = '';
    let hasDrawn = false;
    let ready = Promise.resolve();
    let selector: Awaited<ReturnType<typeof createSelectorScreen>>;
    let picker: ReturnType<typeof createCookPicker> | undefined;
    let world: ReturnType<typeof stage> | undefined;
    let status: HTMLElement | undefined;
    function clear() {
      generation++;
      setFestivalPicking(false);
      selector?.destroy();
      picker?.destroy();
      world?.destroy();
      status?.remove();
      latest.contentBounds?.(null);
      selector = picker = world = status = undefined;
      roster = '';
      hasDrawn = false;
    }
    function update(options: Options) {
      const view = options.view as View;
      latest = options;
      const next = view.phase === 'pick' ? 'pick'
        : view.phase === 'level-select' || view.phase === 'level-back' ? 'levels'
        : 'kitchen/' + view.level.id;
      if (next !== page) {
        clear();
        page = next;
        const current = generation;
        if (page === 'levels') {
          ready = createSelectorScreen(root, options, () => current !== generation).then(screen => {
            if (current !== generation) { screen?.destroy(); return; }
            selector = screen;
            selector?.update(latest);
          });
        } else if (page === 'pick') {
          setFestivalPicking(true);
          picker = createCookPicker(root, portraits);
          ready = Promise.all([...root.querySelectorAll<HTMLImageElement>('.tr-cook-picker img')].map(img => img.decode())).then(() => undefined);
        } else {
          try {
            world = stage(root, options.detail);
          } catch (error) {
            status = document.createElement('p');
            status.className = 'shift-loading';
            status.setAttribute('role', 'alert');
            status.textContent = 'The 3D kitchen could not start. Check that WebGL 2 is available on the host.';
            root.append(status);
            ready = Promise.reject(error instanceof Error ? error : new Error('3D kitchen unavailable', { cause: error }));
            void ready.catch(() => undefined);
          }
        }
      }
      if (selector) selector.update(options);
      if (picker) {
        picker.update(view, options.width, options.height);
        options.contentBounds?.(() => measureContentBounds(root, latest.width, latest.height, 'pick'));
      }
      if (world) {
        const key = preparationKey(view) ?? '';
        if (key !== roster) {
          roster = key;
          festivalCostumes.clear();
          for (const player of view.players) {
            const capability = roomCostume(view.heads?.[player.id] ?? '');
            if (capability) festivalCostumes.set(player.seat, capability);
          }
          const active = world;
          status ??= document.createElement('p');
          status.className = 'shift-loading';
          status.setAttribute('role', 'status');
          status.textContent = 'Preparing cooks…';
          root.append(status);
          ready = active.prepare(view).then(() => {
            if (world !== active || key !== roster) return;
            status?.remove();
            status = undefined;
            hasDrawn = true;
            active.update(latest.view as View, latest, true);
          }).catch((error: unknown) => {
            if (world !== active || key !== roster) return;
            if (status) status.textContent = 'The cooks could not load. Reopen the kitchen to retry.';
            throw error;
          });
          // The shell awaits initial readiness. Later phase changes report failures in the stage.
          void ready.catch(() => undefined);
        }
        if (hasDrawn) world.update(view, options);
      }
    }
    update(initial);
    return { get ready() { return ready; }, update, destroy: clear };
  },
};
