import type { Page } from 'playwright';

/** Call after a quad race opens and again after all four receipts appear. */
export async function assertQuadRoomCodeClear(page:Page) {
  const chip=page.locator('.room-code-chip:not([data-outgoing])');
  const view=page.locator('.ll-game[data-quad=true][data-selecting-crew=false]');
  await view.waitFor({state:'visible'});
  const timer=view.locator('.ll-time-badge');
  await Promise.all([chip.waitFor({state:'visible'}),timer.waitFor({state:'visible'})]);
  const [box,badge]=await Promise.all([chip.boundingBox(),timer.boundingBox()]);
  if(!box || box.width<=0 || box.height<=0) throw new Error('Missing active room-code bounds');
  if(!badge || badge.width<=0 || badge.height<=0) throw new Error('Missing full timer badge bounds');
  if(badge.x<box.x+box.width && box.x<badge.x+badge.width &&
      badge.y<box.y+box.height && box.y<badge.y+badge.height) {
    throw new Error('Room code overlaps full timer badge');
  }
  const chrome=view.locator('.ll-job,.ll-room,.ll-tally,.ll-report,.ll-brief');
  for(const node of await chrome.all()) {
    const r=await node.boundingBox();
    if(r && r.width>0 && r.height>0 && r.x<box.x+box.width && box.x<r.x+r.width &&
        r.y<box.y+box.height && box.y<r.y+r.height) {
      throw new Error('Room code overlaps '+String(await node.getAttribute('class')));
    }
  }
}
