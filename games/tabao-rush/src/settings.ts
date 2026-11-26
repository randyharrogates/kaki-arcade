import type { SettingsSchema } from '@kaki/platform';

export interface WokSettings { readonly stationHints?: boolean }

export const wokSettings: SettingsSchema<WokSettings> = {
  fields: [{ id: 'stationHints', kind: 'toggle', label: 'Hints in later shifts', default: false }],
};
