import { useEffect, useRef } from 'react';
import { useStore } from '../store';
import { Icon } from './ui';

// Confirmation sheet: big buttons, plain words, "Go back" never loses anything.
export function ConfirmSheet() {
  const { confirmReq: c, closeConfirm } = useStore();
  const yesRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!c) return;
    yesRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeConfirm(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [c, closeConfirm]);
  if (!c) return null;
  return (
    <div className="overlay" onClick={closeConfirm}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="confirm-title" className="h2">{c.title}</h2>
        {c.body && <div style={{ fontSize: 18, color: 'var(--ink2)' }}>{c.body}</div>}
        <button ref={yesRef} className="btn" onClick={() => { closeConfirm(); c.onYes(); }}>{c.yes}</button>
        <button className="btn-o" onClick={closeConfirm}>{c.no || 'Go back'}</button>
      </div>
    </div>
  );
}

export function ToastBar() {
  const { toastMsg: t, closeToast } = useStore();
  if (!t) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={t.id}>
      <Icon name="check" />
      <span style={{ flex: 1 }}>{t.msg}</span>
      {t.undo && <button className="undo" onClick={() => { const u = t.undo!; closeToast(); u(); }}>Undo</button>}
      {!t.undo && <button className="undo" aria-label="Close message" onClick={closeToast}>OK</button>}
    </div>
  );
}
