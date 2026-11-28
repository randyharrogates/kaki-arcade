import { fontStack, tvType } from '../../../packages/ui/src/type';
import { measureContentBounds } from './content-bounds';
import type { Options } from './screen';
import type { AssetManifest } from '../../../tools/assets/manifest';
import { selectionLevels } from '../src/level-select';
import type { View } from './model';
import './level-select.css';

/** TR-054 option A: fixed TV board; images have decoded before this mounts. */
export function createLevelSelectScreen(root: HTMLElement, previews: ReadonlyMap<string, string>, teams = false) {
  const screen = document.createElement('section'); screen.className = 'tr-level-select'; screen.hidden = true;
  screen.setAttribute('aria-label', 'Pick a level');
  const header = document.createElement('header');
  const title = document.createElement('div');
  const heading = document.createElement('h1'); heading.textContent = 'Pick a level';
  const subtitle = document.createElement('p'); subtitle.textContent = 'Wok the Fudge · Co-op'; title.append(heading, subtitle);
  const chooser = document.createElement('p'); header.append(title, chooser); screen.append(header);
  const grid = document.createElement('div'); grid.className = 'tr-level-grid'; screen.append(grid);
  const levels = selectionLevels(teams);
  subtitle.textContent = teams ? 'Wok the Fudge · Versus' : 'Wok the Fudge · Co-op';
  const cards = levels.map((level, index) => {
    const card = document.createElement('article'); card.className = 'tr-level-card';
    const image = document.createElement('img'); const source = previews.get(level.id); if (source) image.src = source; image.alt = `${level.name} kitchen`; image.width = 416; image.height = 234;
    const name = document.createElement('h2'); name.textContent = `${String(index + 1)}. ${level.name}`;
    const venue = document.createElement('p'); venue.textContent = level.venue;
    const stars = document.createElement('p'); stars.className = 'tr-level-stars';
    card.append(image, name, venue, stars); grid.append(card); return { card, image, stars, id: level.id };
  });
  const focus = document.createElement('div'); focus.className = 'tr-level-focus'; focus.setAttribute('aria-hidden', 'true'); grid.append(focus);
  const footer = document.createElement('footer');
  for (const text of [teams ? 'All 3 arenas selectable' : 'All 8 levels selectable', 'Stick: move · ○ choose · × back']) { const hint = document.createElement('span'); hint.textContent = text; footer.append(hint); }
  screen.append(footer); root.append(screen);
  return {
    ready: Promise.all(cards.map(({ image }) => image.hasAttribute('src') ? image.decode() : Promise.resolve())).then(() => undefined),
    update(view: View, width: number, height: number, localLeader = false) {
      const visible = Boolean(view.levelSelect); screen.hidden = !visible;
      if (!visible || !view.levelSelect) return;
      screen.style.transform = `translateX(-50%) scale(${String(Math.min(width / 1920, height / 1080))})`;
      const { index, leader, best } = view.levelSelect;
      const hint = footer.lastElementChild;
      if (hint) hint.textContent = localLeader ? 'Arrows: move · Enter: choose · Esc: back' : 'Stick: move · ○ choose · × back';
      chooser.textContent = `${localLeader ? 'You are choosing on this keyboard' : `${leader} is choosing`}${teams ? '' : '\nStars saved on this host'}`;
      focus.style.transform = `translate(calc(${String(index % 4 * 100)}% + ${String(index % 4)} * var(--ka-space-21)), calc(${String(Math.floor(index / 4) * 100)}% + ${String(Math.floor(index / 4))} * var(--ka-space-21)))`;
      cards.forEach(({ card, stars, id }, i) => {
        card.setAttribute('aria-current', String(i === index));
        const count = best[id] ?? 0;
        stars.hidden = teams;
        stars.textContent = '★'.repeat(count) + '☆'.repeat(3 - count); stars.setAttribute('aria-label', `${String(count)} of 3 stars`);
      });
    },
    destroy() { screen.remove(); },
  };
}

/** Selector readiness loads only its eight previews; round preparation follows Circle. */
export async function createSelectorScreen(root: HTMLElement, initial: Options, cancelled: () => boolean) {
  const url = new URL('../../../assets/dist/manifest.json', import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('Wok the Fudge manifest unavailable');
  const manifest = await response.json() as AssetManifest;
  const previews = new Map<string, string>();
  const detail = initial.detail ?? 'full';
  let decoded = 0;
  const teams = (initial.view as View).levelSelect?.teams === true;
  await Promise.all(selectionLevels(teams).map(async level => {
    const atlas = manifest.atlases.find(atlas => teams ? atlas.set === manifest.levelBackgrounds?.[level.id]?.set : atlas.id === `level-preview-${level.id}`);
    if (!atlas) throw new Error(`Missing level thumbnail: ${level.id}`);
    const image = new Image(); image.src = new URL(atlas[detail].file, url).href; await image.decode();
    previews.set(level.id, image.src); decoded += atlas[detail].gpuBytes;
  }));
  await Promise.allSettled([document.fonts.load(`${String(tvType.body)}px ${fontStack.body}`), document.fonts.load(`${String(tvType.display)}px ${fontStack.display}`), document.fonts.ready]);
  if (cancelled()) return undefined;
  root.style.position = 'relative'; root.style.height = '100%';
  const screen = createLevelSelectScreen(root, previews, teams); await screen.ready;
  root.dataset.trTextureBytes = String(decoded);
  root.dataset.trManifestTextureBytes = String(decoded);
  let options = initial;
  let boundsKey = '';
  const measure = () => measureContentBounds(root, options.width, options.height);
  function update(next: Options) {
    if (options.contentBounds !== next.contentBounds) options.contentBounds?.(null);
    const key = `${String(Boolean((next.view as View).levelSelect))}:${String(next.width)}:${String(next.height)}`;
    const changed = key !== boundsKey || options.contentBounds !== next.contentBounds;
    options = next; screen.update(next.view as View, next.width, next.height, next.localLeader);
    if (changed) { boundsKey = key; options.contentBounds?.((next.view as View).levelSelect ? measure : null); }
  }
  update(initial);
  return { capacity: 0, update, destroy() { options.contentBounds?.(null); screen.destroy(); } };
}
