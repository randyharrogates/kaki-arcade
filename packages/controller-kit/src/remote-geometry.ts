import { space, lineHeight } from '@kaki/ui';
import type { Size } from '@kaki/ui';
type Box = Size & { left: number; top: number };
export const remoteHeader = space[34] + 2 * space[8];
export const remoteWake = Math.ceil(13 * lineHeight.body) + space[5];
/** The shell owns safe-area padding; the optional wake note owns its own grid row. */
export function remoteArea(viewport: Size, wake: boolean, safe = { top: 0, right: 0, bottom: 0, left: 0 }): Box {
  return { left: safe.left, top: safe.top + remoteHeader,
    width: viewport.width - safe.left - safe.right,
    height: viewport.height - safe.top - safe.bottom - remoteHeader - (wake ? remoteWake : 0) };
}
/** Visual action stays in the bar; only its transparent target enters the 8 px play margin. */
export function headerAction(left: number, width: number) {
  return { visual: { left, top: space[8], width, height: space[34] },
    target: { left, top: 0, width, height: space[55] } };
}
/** Copy the shell's painting origin, never its overflowing border box. */
export function surfaceBox(origin: Box, box: Box, position: string) {
  return { left: '0px', top: '0px', width: `${String(box.width)}px`, height: `${String(box.height)}px`,
    backgroundPosition: position.split(',').map(layer => {
      const [x = '0px', y = '0px'] = layer.trim().split(/\s+(?![^()]*\))/);
      return `calc(${x} + ${String(origin.left - box.left)}px) calc(${y} + ${String(origin.top - box.top)}px)`;
    }).join(', ') };
}

/** Shared geometry tokens consumed by the rendered shell and its phone action rules. */
export function remoteFrameStyle() {
  const action = headerAction(0, space[89]);
  return { '--remote-header-height': `${String(remoteHeader)}px`, '--remote-wake-height': `${String(remoteWake)}px`,
    '--remote-action-top': `${String(action.visual.top)}px`, '--remote-action-height': `${String(action.visual.height)}px`,
    '--remote-action-target': `${String(action.target.height)}px` };
}
