import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { tag, type Attention, type TagKind } from '../logic/rules';
import { BUSINESS_TYPES, SOURCES, STATES } from '../logic/data';

export function Pill({ kind, children, lg, className }: { kind: TagKind; children: ReactNode; lg?: boolean; className?: string }) {
  const t = tag(kind);
  return <span className={'pill' + (lg ? ' lg' : '') + (className ? ' ' + className : '')} style={{ background: t.tbg, color: t.tfg }}>{children}</span>;
}

// "Needs attention" box: always why, evidence, next.
export function AttBox({ a, whyLabel = 'Why' }: { a: Attention | null; whyLabel?: string }) {
  if (!a) return null;
  const t = tag(a.kind);
  return (
    <div className="box" style={{ background: t.tbg }}>
      <span style={{ fontSize: 15, color: t.tfg }}><b>{whyLabel}:</b> {a.why}</span>
      <span className="small" style={{ color: 'var(--ink2)' }}><b>Evidence:</b> {a.ev}</span>
      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>Next: {a.next}</span>
    </div>
  );
}

export function AttLine({ a, color }: { a: Attention | null; color?: string }) {
  if (!a) return null;
  return <span className="small" style={{ color: color || tag(a.kind).tfg }}>{a.why} → {a.next}</span>;
}

export interface ChipDef { key: string; label: string; count?: number }
export function Chips({ defs, value, onPick, seg }: { defs: ChipDef[]; value: string; onPick: (k: string) => void; seg?: boolean }) {
  return (
    <div className={seg ? 'seg' : 'chips'} role="group">
      {defs.map((d) => (
        <button key={d.key} className={'chip' + (value === d.key ? ' on' : '')} aria-pressed={value === d.key} onClick={() => onPick(d.key)}>
          {d.label}{d.count !== undefined ? ' · ' + d.count : ''}
        </button>
      ))}
    </div>
  );
}

export function Tick({ on }: { on: boolean }) { return <span className={'tick' + (on ? ' on' : '')} aria-hidden="true" />; }

export function BackLink({ to, label }: { to: string; label: string }) {
  const nav = useNavigate();
  return <button className="link back" onClick={() => (window.history.length > 1 && window.history.state?.idx > 0 ? nav(-1) : nav(to))}>‹ {label}</button>;
}

export function Lock({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#242B3E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function Select({ label, value, options, onChange, wide }: { label: string; value: string; options: string[]; onChange: (v: string) => void; wide?: boolean }) {
  return (
    <label className="field" style={wide ? { gridColumn: '1 / -1' } : undefined}>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
export const OPT_BT = ['All types', ...BUSINESS_TYPES];
export const OPT_ST = ['All states', ...STATES];
export const OPT_SRC = ['All sources', ...SOURCES];

export function ShowMore({ show, onClick }: { show: boolean; onClick: () => void }) {
  if (!show) return null;
  return <button className="btn-o lg" onClick={onClick} style={{ fontSize: 15 }}>Show 20 more</button>;
}
