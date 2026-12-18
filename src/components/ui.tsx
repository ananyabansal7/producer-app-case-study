import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { tag, type Attention, type TagKind } from '../logic/rules';
import type { EligStatus } from '../logic/rules';
import { BUSINESS_TYPES, STATES } from '../logic/data';

// ---------- icons (always paired with text, never colour alone) ----------
export type IconName = 'check' | 'alert' | 'x' | 'clock' | 'dot' | 'home' | 'leads' | 'quotes' | 'renew' | 'help' | 'search' | 'lock' | 'phone' | 'undo' | 'arrow';
const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><path d="M12 7v6" /><path d="M12 17h.01" /><circle cx="12" cy="12" r="9.5" /></>,
  x: <><path d="M7 7l10 10" /><path d="M17 7L7 17" /></>,
  clock: <><circle cx="12" cy="12" r="9.5" /><path d="M12 7v5l3 2" /></>,
  dot: <circle cx="12" cy="12" r="4" fill="currentColor" />,
  home: <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></>,
  leads: <><circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6" /><path d="M19 8v6" /><path d="M16 11h6" /></>,
  quotes: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /><path d="M9 13h7" /><path d="M9 17h5" /></>,
  renew: <><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20 4v5h-5" /></>,
  help: <><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7" /><path d="M12 17h.01" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  undo: <><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></>,
  arrow: <path d="M9 5l7 7-7 7" />,
};
export function Icon({ name, size = 22, color = 'currentColor', stroke = 2.4 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      {PATHS[name]}
    </svg>
  );
}

const KIND_ICON: Record<TagKind, IconName> = { green: 'check', amber: 'alert', red: 'alert', grey: 'dot', navy: 'clock', tan: 'dot' };
export function Pill({ kind, icon, children, wrap, className }: { kind: TagKind; icon?: IconName; children: ReactNode; wrap?: boolean; className?: string }) {
  const t = tag(kind);
  return (
    <span className={'pill' + (wrap ? ' wrap' : '') + (className ? ' ' + className : '')} style={{ background: t.tbg, color: t.tfg }}>
      <Icon name={icon || KIND_ICON[kind]} size={18} />{children}
    </span>
  );
}

// Eligibility labels the producers asked for: green / amber / red, always with text and icon.
export const ELIG: Record<EligStatus, { label: string; kind: TagKind; icon: IconName }> = {
  eligible: { label: 'Eligible under recorded rules', kind: 'green', icon: 'check' },
  review: { label: 'Needs confirmation', kind: 'amber', icon: 'alert' },
  ineligible: { label: 'Ineligible under recorded rules', kind: 'red', icon: 'x' },
};

// "Next step" box: why, evidence, next. Shown near the top of every detail screen.
export function NextBox({ a, okText }: { a: Attention | null; okText?: string }) {
  if (!a) {
    if (!okText) return null;
    return <div className="box green"><span className="row start" style={{ fontSize: 18, fontWeight: 700 }}><Icon name="check" />{okText}</span></div>;
  }
  const t = tag(a.kind);
  return (
    <div className="box" style={{ background: t.tbg, borderLeft: '6px solid ' + t.tfg }}>
      <span className="row start" style={{ fontSize: 18, fontWeight: 700, color: t.tfg, alignItems: 'flex-start' }}><Icon name="alert" />{a.why}</span>
      <span style={{ fontSize: 16, color: 'var(--ink2)' }}><b>Why we think so:</b> {a.ev}</span>
      <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Next step: {a.next}</span>
    </div>
  );
}

export function Seg({ options, value, onPick, label }: { options: { key: string; label: string }[]; value: string; onPick: (k: string) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => <button key={o.key} className={value === o.key ? 'on' : ''} aria-pressed={value === o.key} onClick={() => onPick(o.key)}>{o.label}</button>)}
    </div>
  );
}

export function Tick({ on }: { on: boolean }) { return <span className={'tick' + (on ? ' on' : '')} aria-hidden="true" />; }

export function BackLink({ to, label }: { to: string; label: string }) {
  const nav = useNavigate();
  return <button className="link back" onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav(to))}>‹ Back to {label}</button>;
}

export function Help({ title = 'How does this work?', children }: { title?: string; children: ReactNode }) {
  return (
    <details className="help">
      <summary><Icon name="help" />{title}</summary>
      <div className="inner">{children}</div>
    </details>
  );
}

export function More({ title, children, open, plain }: { title: ReactNode; children: ReactNode; open?: boolean; plain?: boolean }) {
  return (
    <details className={'more' + (plain ? ' plain' : '')} open={open}>
      <summary>{title}</summary>
      <div className="inner">{children}</div>
    </details>
  );
}

export function Step({ n, title, state, children }: { n: number; title: string; state: 'now' | 'done' | 'later'; children?: ReactNode }) {
  return (
    <section className={'step' + (state === 'later' ? ' later' : '')} aria-label={'Step ' + n + ': ' + title}>
      <div className="step-head">
        <span className={'step-num' + (state === 'done' ? ' done' : state === 'later' ? ' later' : '')}>{state === 'done' ? <Icon name="check" size={20} /> : n}</span>
        <h2 className="h3">{title}{state === 'done' ? ' · done' : ''}</h2>
      </div>
      {children}
    </section>
  );
}

// A done line with an undo button.
export function DoneLine({ children, onUndo, undoLabel = 'Undo' }: { children: ReactNode; onUndo?: () => void; undoLabel?: string }) {
  return (
    <div role="status" className="box green" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 10px 10px 16px' }}>
      <span className="row start" style={{ fontSize: 17, fontWeight: 600, alignItems: 'flex-start' }}><Icon name="check" />{children}</span>
      {onUndo && <button className="undo" style={{ color: 'var(--green)' }} onClick={onUndo}>{undoLabel}</button>}
    </div>
  );
}

export function Select({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
const opts = (xs: string[]) => xs.map((x) => ({ value: x, label: x }));
export const OPT_BT = opts(['All types', ...BUSINESS_TYPES]);
export const OPT_ST = opts(['All states', ...STATES]);

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="search">
      <span className="sr-only">Search</span>
      <Icon name="search" color="#4F5A6B" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

export function ShowMore({ show, onClick }: { show: boolean; onClick: () => void }) {
  if (!show) return null;
  return <button className="btn-o" onClick={onClick}>Show 20 more</button>;
}

export function matches(q: string, ...fields: string[]): boolean {
  const s = q.trim().toLowerCase();
  return !s || fields.some((f) => f.toLowerCase().includes(s));
}
