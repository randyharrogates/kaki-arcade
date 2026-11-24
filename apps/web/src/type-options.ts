import { typeOption } from '../../../packages/ui/src/type-option';
import './type-options.css';
/** Loaded only by the DEV branch in main; the ordinary screen remains the default. */
export function installTypeOption(): void {
  const option = typeOption(import.meta.env.DEV, () => location.search);
  if (option) document.documentElement.dataset.type = option;
}
