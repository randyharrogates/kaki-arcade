import { checkNameContent, ROOM_CODE_PATTERN, TOKEN_PATTERN } from '@kaki/protocol';
import { keys, natural, object, remove, storageBytes } from './storage';
import type { ReconnectStorage } from './storage';
export const PHONE_STORAGE_KEY = 'kaki.phone-reconnect.v1';
export const PHONE_STORAGE_BYTES = 2048;
export interface PhoneSeat {
  code: string;
  seatToken: string;
  nickname: string | null;
  /** Signalling admission identity is distinct from the host's seat token. */
  roomToken: string | null;
  droppedAt: number | null;
}
function valid(value: unknown): value is PhoneSeat {
  return object(value) && keys(value,
    ['code', 'seatToken', 'nickname', 'roomToken', 'droppedAt']) &&
    typeof value.code === 'string' && ROOM_CODE_PATTERN.test(value.code) &&
    typeof value.seatToken === 'string' && TOKEN_PATTERN.test(value.seatToken) &&
    (value.nickname === null || typeof value.nickname === 'string' && checkNameContent(value.nickname) === 'ok') &&
    (value.roomToken === null || typeof value.roomToken === 'string' &&
      TOKEN_PATTERN.test(value.roomToken)) &&
    (value.droppedAt === null || natural(value.droppedAt));
}
/** The tab holds the name. A closed-tab recovery record holds only credentials, for one room lifetime. */
export function createPhoneSeatStore(storage: ReconnectStorage, backup?: { storage: ReconnectStorage; now(): number }) {
  let lastBackup: string | null = null;
  let revision = 0;
  function read(storage: ReconnectStorage): { seat: PhoneSeat; text: string } | null {
    try {
      const text = storage.getItem(PHONE_STORAGE_KEY);
      if (text === null) return null;
      if (text.length > PHONE_STORAGE_BYTES || storageBytes(text) > PHONE_STORAGE_BYTES) throw Error();
      const record: unknown = JSON.parse(text);
      if (!object(record) || record.version !== 1 || !valid(record.seat)) throw Error();
      if (storage === backup?.storage) {
        if (!keys(record, ['version', 'seat', 'expiresAt', 'revision']) || !natural(record.revision) || !natural(record.expiresAt) ||
          record.expiresAt <= backup.now() || record.seat.nickname !== null) throw Error();
        revision = record.revision;
      } else if (!keys(record, ['version', 'seat'])) throw Error();
      return { seat: record.seat, text };
    } catch { remove(storage, PHONE_STORAGE_KEY); return null; }
  }
  function updateBackup(seat: PhoneSeat | null, confirmed = false): void {
    if (!backup) return;
    try {
      // A replaced or background tab cannot erase or overwrite a newer tab's credentials.
      if (backup.storage.getItem(PHONE_STORAGE_KEY) !== lastBackup) {
        if (!confirmed) return;
        // The host just assigned this tab the seat, so its new credentials take precedence.
        read(backup.storage);
      }
      if (!seat) { remove(backup.storage, PHONE_STORAGE_KEY); lastBackup = null; return; }
      const text = JSON.stringify({ version: 1, revision: ++revision, seat: { ...seat, nickname: null }, expiresAt: backup.now() + 12 * 60 * 60 * 1000 });
      backup.storage.setItem(PHONE_STORAGE_KEY, text);
      lastBackup = text;
    } catch { /* The active tab can still recover without persistent storage. */ }
  }
  return {
    clear(keepBackup = false): void { remove(storage, PHONE_STORAGE_KEY); if (!keepBackup) updateBackup(null); },
    read(): PhoneSeat | null {
      const tab = read(storage);
      const durable = backup ? read(backup.storage) : null;
      lastBackup = durable?.text ?? null;
      return tab?.seat ?? durable?.seat ?? null;
    },
    write(seat: PhoneSeat, confirmed = false): boolean {
      if (!valid(seat)) return false;
      const text = JSON.stringify({ version: 1, seat });
      if (storageBytes(text) > PHONE_STORAGE_BYTES) return false;
      updateBackup(seat, confirmed);
      try { storage.setItem(PHONE_STORAGE_KEY, text); return true; }
      catch { return false; }
    },
  };
}
export type PhoneSeatStore = ReturnType<typeof createPhoneSeatStore>;
