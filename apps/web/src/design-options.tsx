/** PLAT-034/035: imported only behind import.meta.env.DEV; never a production entry. */
import { useEffect, useState } from 'preact/hooks';
import { codePlacement } from './design-options-layout';
import type { CodeVariant } from './design-options-layout';
import type { sessionDisplayStore } from './session-display';
import './design-options.css';
interface Options { waiting?: 'a' | 'b' | 'c'; code?: CodeVariant }
declare global { interface Window { __kakiDesign?: { set(options: Options): void } } }
export function DesignOptions({ displays, codeGroups, joinLink, playing }: { displays: ReturnType<typeof sessionDisplayStore>; codeGroups: string[]; joinLink: string; playing: boolean }) {
  const [options, setOptions] = useState<Options>({});
  const [display, setDisplay] = useState(displays.get());
  useEffect(() => displays.subscribe(setDisplay), [displays]);
  useEffect(() => {
    const api = { set(next: Options) {
      if (next.waiting && !['a', 'b', 'c'].includes(next.waiting)) throw Error('Unknown waiting variant');
      if (next.code && !['x', 'y', 'z'].includes(next.code)) throw Error('Unknown code variant');
      if (next.waiting) document.documentElement.dataset.designWaiting = next.waiting;
      setOptions(previous => ({ ...previous, ...next }));
      window.dispatchEvent(new Event('kaki-design-change'));
    } };
    window.__kakiDesign = api;
    return () => { delete window.__kakiDesign; delete document.documentElement.dataset.designWaiting; };
  }, []);
  if (!options.code || !playing || !display?.Screen) return null;
  const box = codePlacement(options.code);
  return <div class="screen design-code-layer" data-theme={display.gameId}>
    <aside class={`design-code ${options.code === 'y' ? '' : 'ka-panel'}`} data-code-variant={options.code} data-game={display.gameId} aria-label="Join this room" style={{ left: `${String(box.x)}px`, top: `${String(box.y)}px`, width: `${String(box.width)}px`, height: `${String(box.height)}px` }}>
      <strong>{codeGroups.join(' ')}</strong>{options.code !== 'y' && <span>{joinLink ? `${new URL(joinLink).host}/play` : ''}</span>}
    </aside>
  </div>;
}
