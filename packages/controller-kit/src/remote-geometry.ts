import { space, lineHeight, EDGE_WIDTH } from '@kaki/ui';
import type { Size } from '@kaki/ui';
type Box = Size & { left: number; top: number };
export const remoteHeader = space[34] + 2 * space[8];
export const remotePlayInset = space[21];
export const remoteWake = Math.ceil(13 * lineHeight.body) + space[5];
/** The shell owns safe-area padding. A wake note shares the reserved inset above play. */
export function remoteArea(viewport: Size, wake: boolean, safe = { top: 0, right: 0, bottom: 0, left: 0 }): Box {
  return { left: safe.left, top: safe.top + remoteHeader + Math.max(remotePlayInset, wake ? remoteWake : 0),
    width: viewport.width - safe.left - safe.right,
    height: viewport.height - safe.top - safe.bottom - remoteHeader - Math.max(remotePlayInset, wake ? remoteWake : 0) };
}
/** The pseudo target is positioned against the inside of the action border. */
export function headerAction(left: number, width: number) {
  return { visual: { left, top: space[8], width: Math.max(width, space[89]), height: space[34] },
    target: { left, top: space[8] + EDGE_WIDTH - space[8], width: Math.max(width, space[89]), height: space[55] + space[13] } };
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
  return { '--remote-play-inset': `${String(remotePlayInset)}px`, '--remote-header-height': `${String(remoteHeader)}px`, '--remote-wake-height': `${String(remoteWake)}px`,
    '--remote-action-top': `${String(action.visual.top)}px`, '--remote-action-height': `${String(action.visual.height)}px`,
    '--remote-action-target': `${String(action.target.height)}px` };
}

/** D-441: viewport targets become play-local exclusion zones, including clearance. */
export function headerZones(targets: readonly Box[], origin: { left:number; top:number }): Box[] {
  return targets.map(target => ({ left:target.left-origin.left-space[21],
    top:target.top-origin.top-space[21], width:target.width+2*space[21], height:target.height+2*space[21] }));
}
