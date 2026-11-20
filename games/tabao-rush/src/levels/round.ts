import { FIRST_KITCHEN } from './catalogue';
import { compileLevel } from './loader';

/** TR-051: catalogue level 1 is the real co-op round. */
export const ROUND_LEVEL = compileLevel(FIRST_KITCHEN);
