import type { ControllerLayout } from '@kaki/platform';
/** The shell heading obeys the same audience as its controller text. */
export function phoneHeaderHeading(layout:ControllerLayout | null | undefined,leader:boolean) {
  return layout?.controls.find(c => c.id === 'header-heading' && c.kind === 'text' &&
    (!c.audience || c.audience === 'everyone' || (c.audience === 'leader') === leader));
}

/** D-355: a public selection remote has a stick and only confirm/back face controls. */
export function isSelectionRemote(layout: ControllerLayout | null | undefined): boolean {
  const controls = layout?.controls ?? [];
  return controls.some(c => c.kind === 'stick') && controls.filter(c => c.kind === 'button' && !c.disabled).length === 2 &&
    controls.every(c => c.kind === 'text' || c.kind === 'stick' || c.kind === 'button');
}
