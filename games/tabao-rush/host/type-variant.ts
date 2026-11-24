import { typeOption } from '../../../packages/ui/src/type-option';
import type { KitchenType } from './type-layout';
/** The URL accessor is unreachable in production. */
const selected = (import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV ? typeOption(true, () => typeof location === 'undefined' ? '' : location.search) : undefined;
export const kitchenType: KitchenType | undefined = selected?.startsWith('coop-') ? selected.slice(5) as KitchenType : selected?.startsWith('versus-') ? selected.slice(7) as KitchenType : undefined;
