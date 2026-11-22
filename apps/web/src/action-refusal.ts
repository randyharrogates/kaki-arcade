import type { HostMessage } from '@kaki/protocol';
/** Echo only the bounded diagnostic identity of a recognisable action. */
export function actionRefusal(message: unknown, reason: string): HostMessage | null {
  if (!message || typeof message !== 'object') return null;
  const m = message as { t?: unknown; rev?: unknown; data?: { control?: unknown; value?: unknown } };
  if (m.t !== 'action' || !Number.isSafeInteger(m.rev) || (m.rev as number) < 0 || typeof m.data?.control !== 'string') return null;
  return { v: 1, t: 'action-receipt', rev: m.rev as number, control: m.data.control.replace(/[^a-zA-Z0-9_.:-]/g, '_').slice(0, 144) || 'unknown', value: typeof m.data.value === 'string' || typeof m.data.value === 'number' ? m.data.value : null, reason };
}
