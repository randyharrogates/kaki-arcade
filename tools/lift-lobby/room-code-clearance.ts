import type { Page } from 'playwright';

/** Call after a quad race opens and again after all four receipts appear. */
export async function assertQuadRoomCodeClear(page:Page) {
  const chip=page.locator('.room-code-chip:not([data-outgoing])');
  const view=page.locator('.ll-game[data-quad=true][data-selecting-crew=false]');
  await view.waitFor({state:'visible'});
  await chip.waitFor({state:'visible'});
  const box=await chip.boundingBox();
  if(!box) throw new Error('Missing room-code bounds');
  const chrome=view.locator('.ll-job,.ll-time-badge,.ll-room,.ll-tally,.ll-report,.ll-brief');
  for(const node of await chrome.all()) {
    const r=await node.boundingBox();
    if(r && r.width>0 && r.height>0 && r.x<box.x+box.width && box.x<r.x+r.width &&
        r.y<box.y+box.height && box.y<r.y+r.height) {
      throw new Error('Room code overlaps '+String(await node.getAttribute('class')));
    }
  }
}
