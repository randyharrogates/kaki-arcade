// Portraits are authored with the moving rigs and shared by TV and phone.
const files = import.meta.glob<string>('./host/art/crew-*.webp', {eager:true,import:'default',query:'?url&no-inline'});
export const crewPortraitUrls = Object.fromEntries(Object.entries(files).map(([path,url]) =>
  [path.slice('./host/art/'.length,-'.webp'.length),url]));
