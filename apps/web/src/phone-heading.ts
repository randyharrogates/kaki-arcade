import type { ControllerLayout } from '@kaki/platform';
/** The shell heading obeys the same audience as its controller text. */
export function phoneHeaderHeading(layout:ControllerLayout | null | undefined,leader:boolean) {
  return layout?.controls.find(c => c.id === 'header-heading' && c.kind === 'text' &&
    (!c.audience || c.audience === 'everyone' || (c.audience === 'leader') === leader));
}
