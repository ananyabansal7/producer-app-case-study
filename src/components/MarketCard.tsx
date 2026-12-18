import type { ReactNode } from 'react';
import { ev, type MarketMatch } from '../logic/rules';
import { ELIG, More, Pill } from './ui';

export function rateText(m: MarketMatch, bt: string): string {
  return m.q[1] ? 'Past results: quoted ' + m.q[0] + ' of ' + m.q[1] + ' ' + bt.toLowerCase() + ' applications we sent' : 'Past results: we haven’t sent this type of business before';
}

// One insurer: name, status (icon + words), the reason, and the source folded away.
export default function MarketCard({ m, bt, on, children }: { m: MarketMatch; bt: string; on?: boolean; children?: ReactNode }) {
  const st = ELIG[m.e.s];
  const E1 = ev(m.e.src), E2 = m.e.src2 ? ev(m.e.src2) : null;
  return (
    <div className={'card' + (on ? ' sel' : '')}>
      <span className="co" style={{ fontSize: 19 }}>{m.name}</span>
      <Pill kind={st.kind} icon={st.icon} wrap className="self-start">{st.label}</Pill>
      <span>{m.e.reason}</span>
      {m.gaps.length > 0 && <span style={{ color: 'var(--amber)', fontWeight: 600 }}>Needs before it can quote: {m.gaps.join(', ').toLowerCase()}</span>}
      <More plain title="Why? See the source">
        <span className="small"><b>Source:</b> {E1.line}</span>
        {E1.x && <span className="small italic" style={{ color: 'var(--ink2)' }}>{E1.x}</span>}
        {E2 && <><span className="small"><b>Warning sign:</b> {E2.line}</span><span className="small italic" style={{ color: 'var(--ink2)' }}>{E2.x}</span></>}
        <span className="small">{rateText(m, bt)}</span>
      </More>
      {children}
    </div>
  );
}
