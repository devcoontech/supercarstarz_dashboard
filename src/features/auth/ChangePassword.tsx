import { useEffect, useState } from 'react';
import { ErrorBox } from '../../components/feedback';
import { TextField } from '../../components/forms';
import { api, tokenStore } from '../../lib/api';
import { useAction } from '../../lib/hooks';

/** Change the signed-in staff member's password. Other sessions on the account are signed out; this one carries on. */
export function ChangePassword({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const { run, busy, error } = useAction();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose, busy]);

  const tooShort = next.length > 0 && next.length < 10;
  const mismatch = again.length > 0 && again !== next;
  const submit = async () => {
    const ok = await run(async () => {
      const r = await api<{ token: string }>('/me/password', { body: { currentPassword: current, newPassword: next } });
      tokenStore.set(r.token);
      return true;
    }, 'Password changed. Other devices have been signed out.');
    if (ok) onClose();
  };

  return (
    <>
      <div className="scrim" style={{ zIndex: 40 }} onClick={() => !busy && onClose()} />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Change password">
        <h3>Change password</h3>
        <div className="dim">Any other device signed in to this account will be signed out.</div>
        <TextField label="Current password" type="password" value={current} onChange={setCurrent} />
        <TextField label="New password" type="password" value={next} onChange={setNext} hint="At least 10 characters" error={tooShort ? 'Use at least 10 characters' : undefined} />
        <TextField label="New password again" type="password" value={again} onChange={setAgain} error={mismatch ? 'The passwords do not match' : undefined} />
        <ErrorBox error={error} />
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn gold" onClick={submit} disabled={busy || !current || next.length < 10 || next !== again}>
            {busy ? 'Saving…' : 'Change password'}
          </button>
        </div>
      </div>
    </>
  );
}
