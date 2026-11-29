import { FURNITURE } from './stages';
import type { Kind } from './stages';

export const VENUE_LOADS = [
  'Quilt hamper', 'Kopi tins', 'Postal tote', 'Tiffin carriers',
  'Print drum cassette', 'Wedding tea chest', 'Refrigeration kit', 'Wayang gong',
  'Dim sum steamer stack', 'Family crockery chest',
] as const;

export function cargoName(item:{kind:Kind; signature?:boolean},stage:number) {
  const name=item.signature ? VENUE_LOADS[stage-1] : undefined;
  return name ?? FURNITURE[item.kind].name;
}
