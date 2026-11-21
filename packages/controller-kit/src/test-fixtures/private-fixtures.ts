import type { PrivateView } from '../layout-types';
// Minimal K-13 private-panel fixtures, copied from the app demo.
export const privateFixtures: Readonly<Record<string,PrivateView>> = {
  text:{ revision:1,blocks:[{ kind:'text',tone:'title',text:'Your secret message' },{ kind:'text',text:'Only this phone can see this.' },{ kind:'text',tone:'note',text:'Watch the TV when ready.' }] },
  picker:{ revision:1,blocks:[{ kind:'text',text:'Your picks are secret',tone:'note' }] },
};
