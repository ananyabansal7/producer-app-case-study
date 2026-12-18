import type { ReactNode } from 'react';
import { ev, tag, type MarketMatch } from '../logic/rules';

// Port of mkCard(): status, reason, evidence excerpt + date, history, next action, gaps.
export function marketLabel(m: MarketMatch): { stat: string; kind: 'green' | 'amber' | 'grey' } {
  const s = m.e.s;
  return {
    stat: s === 'eligible' ? 'Eligible under recorded rules' : s === 'review' ? 'Needs review' : 'Ineligible under recorded rules',
    kind: s === 'eligible' ? 'green' : s === 'review' ? 'amber' : 'grey',
  };
}

export function rateText(m: MarketMatch, bt: string): string {
  return m.q[1] ? 'History: quoted ' + m.q[0] + ' of ' + m.q[1] + ' ' + bt.toLowerCase() + ' submissions' : 'History: no past submissions of this type';
}

export default function MarketCard({ m, bt, on, showExcerpt = true, showGaps = true, showSignal = true, children }: {
  m: MarketMatch; bt: string; on?: boolean; showExcerpt?: boolean; showGaps?: boolean; showSignal?: boolean; children?: ReactNode;
}) {
  const { stat, kind } = marketLabel(m);
  const t = tag(kind);
  const E1 = ev(m.e.src), E2 = m.e.src2 ? ev(m.e.src2) : null;
  return (
    <div className="card pick" style={{ borderColor: on ? 'var(--navy)' : 'var(--line)' }}>
      <div className="row"><span className="co">{m.name}</span><span className="pill" style={{ background: t.tbg, color: t.tfg }}>{stat}</span></div>
      <span className="small"><b>Reason:</b> {m.e.reason}</span>
      <span className="small muted"><b>Evidence:</b> {E1.line}</span>
      {showExcerpt && <span className="small italic" style={{ color: 'var(--ink2)' }}>{E1.x}</span>}
      {showSignal && E2 && (
        <>
          <span className="small muted"><b>Signal:</b> {E2.line}</span>
          <span className="small italic" style={{ color: 'var(--ink2)' }}>{E2.x}</span>
        </>
      )}
      <span className="small muted">{rateText(m, bt)}</span>
      {showGaps && m.gaps.length > 0 && <span className="small" style={{ color: 'var(--amber)' }}>Can’t assess yet: needs {m.gaps.join(', ').toLowerCase()}</span>}
      {children}
    </div>
  );
}
