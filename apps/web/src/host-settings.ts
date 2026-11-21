import { createHostDeviceStore, hostDeviceSettingsSchema, defaultHostDeviceSettings, soundLevels, SOUND_STORAGE_KEY } from '@kaki/platform';
import type { HostDeviceSettings, HostRecordSchema, HostDeviceBackend } from '@kaki/platform';
export interface HostSettings extends HostDeviceSettings { music: number; effects: number }
const level = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
/** DATA-002: versioned host codec; v1 is part 1's detail-only record. */
export const settingsSchema: HostRecordSchema<HostSettings> = {
  version: 2,
  validate(value): value is HostSettings {
    if (!value || typeof value !== 'object') return false;
    const v = value as Record<string, unknown>;
    return Object.keys(v).sort().join(',') === 'detailMode,effects,measurement,music'
      && hostDeviceSettingsSchema.validate({ detailMode: v.detailMode, measurement: v.measurement }) && level(v.music) && level(v.effects);
  },
  migrate: (version, value) => version === 1 && hostDeviceSettingsSchema.validate(value) ? { ...value, music: 55, effects: 70 } : null,
};
export function hostSettings(storage: HostDeviceBackend) {
  const record = createHostDeviceStore({ backend: () => storage }).open({ platform: true }, 'settings', settingsSchema);
  return {
    read: (): HostSettings => {
      const saved = record.read();
      // Import A-12's host-only levels on first use, without writing on read.
      const legacy = soundLevels(storage);
      if (saved) {
        try {
          const raw: unknown = JSON.parse(storage.getItem('kaki.host-device.platform.settings') ?? 'null');
          if (raw && typeof raw === 'object' && Reflect.get(raw, 'schemaVersion') === 1) return { ...saved, ...legacy };
        } catch { /* The codec already handles unavailable or corrupt records. */ }
        return saved;
      }
      return { ...defaultHostDeviceSettings(), ...legacy };
    },
    save: (value: HostSettings) => {
      const result = record.savePoint(value);
      // Keep the existing sound persistence contract in step with the canonical
      // settings record, whichever TV surface changed the levels.
      if (result.saved) {
        try { storage.setItem(SOUND_STORAGE_KEY, JSON.stringify({ effects: value.effects, music: value.music })); } catch { /* Storage may become unavailable after saving the record. */ }
      }
      return result;
    },
  };
}
export type SettingsAction = 'open' | 'close' | 'next' | 'previous' | 'raise' | 'lower';

export interface SettingsRemote { isOpen(): boolean; setOpen(open: boolean): void; subscribe(listener: (action: SettingsAction) => void): () => void; command(action: SettingsAction): void }
export function settingsRemote(): SettingsRemote {
  let open = false;
  const listeners = new Set<(action: SettingsAction) => void>();
  return { isOpen: () => open, setOpen(value) { open = value; }, subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener); }; }, command(action) { for (const listener of listeners) listener(action); } };
}
