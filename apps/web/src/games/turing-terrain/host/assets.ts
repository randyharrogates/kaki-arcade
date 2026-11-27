import { places } from './art/places';

export const stageSize = { width: 1440, height: 810 };
export const tableArt = new URL('./art/table.webp', import.meta.url).href;
export const chairs = places.map((place, index) => ({
  ...place,
  picture: new URL(`./art/chair-${String(index)}.webp`, import.meta.url).href,
  cloth: new URL(`./art/cloth-${String(index)}.webp`, import.meta.url).href,
}));

let prepared: Promise<void> | undefined;
/** Only called by the host loader. Decode the small layers before the clock starts. */
export function prepareTerrainArt(): Promise<void> {
  prepared ??= Promise.all([tableArt, ...chairs.flatMap(chair => [chair.picture, chair.cloth])].map(async url => {
    const image = new Image();
    image.src = url;
    await image.decode();
  })).then(() => undefined).catch((error: unknown) => {
    prepared = undefined;
    throw error;
  });
  return prepared;
}
