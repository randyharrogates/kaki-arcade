import { useEffect, useRef, useState } from 'preact/hooks';

export function FestivalPicker({ unlock, errorRevision, busy }: { unlock: (code: string) => boolean; errorRevision: number; busy: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const seen = useRef(errorRevision);
  useEffect(() => {
    if (seen.current === errorRevision) return;
    seen.current = errorRevision;
    setMessage(busy ? 'Another unlock is in progress. Try again.' : 'Could not unlock the cooks. Check the code and try again.');
    setPending(false);
  }, [errorRevision, busy]);
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setMessage('The host did not respond. Try again.');
      setPending(false);
    }, 10000);
    return () => { clearTimeout(timer); };
  }, [pending]);
  return <>
    <button class="phone-header-action ka-panel ka-pressable" onClick={() => dialog.current?.showModal()}><span class="phone-session-pill">Unlock Festival cooks</span></button>
    <dialog class="festival-code-dialog ka-panel" ref={dialog} aria-label="Unlock Festival cooks">
      <form class="phone-fields" onSubmit={event => {
        event.preventDefault();
        if (!code || pending) return;
        if (unlock(code)) { setMessage('Unlocking…'); setPending(true); }
        else setMessage('Reconnect to the host and try again.');
      }}>
        <label>Festival passcode <input type="password" maxLength={96} value={code} onInput={event => { setCode(event.currentTarget.value); }}/></label>
        <button class="ka-panel ka-pressable" disabled={!code || pending}>Unlock for everyone</button>
        <button class="ka-panel ka-pressable" type="button" onClick={() => dialog.current?.close()}>Close</button>
        <span role="status">{message}</span>
      </form>
    </dialog>
  </>;
}
