import type { Vector } from './transforms';

interface VenueLight { ground:Vector; sky:Vector; key:Vector; backdrop:Vector }

// Radiance for the matte miniature materials. The same sun direction drives
// the colour and shadow passes; the backdrop is an sRGB display colour.
const morning:VenueLight={ground:[.25,.27,.30],sky:[.65,.79,.88],key:[.98,.84,.67],backdrop:[.64,.76,.75]};
const warm:VenueLight={ground:[.31,.23,.22],sky:[.80,.75,.69],key:[1.02,.77,.55],backdrop:[.78,.73,.65]};
const studio:VenueLight={ground:[.23,.26,.32],sky:[.72,.81,.92],key:[.83,.86,.90],backdrop:[.62,.71,.76]};
const rain:VenueLight={ground:[.22,.27,.33],sky:[.65,.77,.92],key:[.70,.79,.86],backdrop:[.55,.67,.74]};
const theatre:VenueLight={ground:[.29,.22,.31],sky:[.72,.73,.85],key:[1.05,.77,.64],backdrop:[.66,.62,.69]};
const jobs=[morning,warm,studio,warm,studio,warm,rain,theatre,studio,morning] as const;
export const venueLight=(stage:number):VenueLight=>jobs[stage-1]??morning;
