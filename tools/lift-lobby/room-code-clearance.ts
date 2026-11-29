import type { Page } from 'playwright';

/** Call after a quad race opens and again after all four receipts appear. */
export async function assertQuadRoomCodeClear(page:Page) {
  const chip=page.locator('.room-code-chip:not([data-outgoing])');
  await chip.waitFor({state:'visible'});
  const conflicts=await chip.evaluate(element=>{
    const box=element.getBoundingClientRect();
    const view=document.querySelector('.ll-game[data-quad=true][data-selecting-crew=false]');
    if(!view) throw new Error('Expected a visible four-quadrant moving race');
    const selector='.ll-job,.ll-time-badge,.ll-room,.ll-tally,.ll-report,.ll-brief';
    return Array.from(view.querySelectorAll(selector)).filter(node=>{
      const r=node.getBoundingClientRect();
      return r.width>0 && r.height>0 && r.left<box.right && box.left<r.right && r.top<box.bottom && box.top<r.bottom;
    }).map(node=>node.className);
  });
  if(conflicts.length) throw new Error('Room code overlaps '+conflicts.join(', '));
}
