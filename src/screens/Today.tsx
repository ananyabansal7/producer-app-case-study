import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { appetiteItems } from './AppetiteInbox';

export default function Today() {
  const { d, s, ui, setUi } = useStore();
  const nav = useNavigate();
  const { newLeads, qOpen, ren } = d;

  const lAtt = newLeads.filter((l) => l.v.att), qAtt = qOpen.filter((q) => q.v.att), rAtt = ren.filter((p) => p.v.att);
  const overdue = qOpen.filter((q) => q.v.late > 0);

  const go = (path: string, key: 'fl' | 'fq' | 'fr', chip: string) => {
    setUi({ [key]: { ...ui[key], chip } } as Partial<typeof ui>);
    nav(path);
  };

  const pri: { kind: string; co: string; why: string; ev: string; next: string; to: string }[] = [];
  rAtt.slice().sort((a, b) => a.dtr - b.dtr).slice(0, 1).forEach((p) => pri.push({ ...p.v.att!, kind: 'Renewal', co: p.co, to: '/renewals/' + p.id }));
  overdue.slice(0, 1).forEach((q) => pri.push({ ...q.v.att!, kind: 'Quote', co: q.co, to: '/quotes/' + q.id }));
  lAtt.slice(0, 1).forEach((l) => pri.push({ ...l.v.att!, kind: 'Lead', co: l.co, to: '/leads/' + l.id }));

  let chased = 0;
  qOpen.forEach((q) => q.subs.forEach((x) => { if (x.s === 'wait' && x.el >= 3) chased++; }));

  const inbox = appetiteItems.filter((i) => !s.inbox[i.key]);

  return (
    <>
      <div className="hero">
        <p className="date">Monday, 30 November 2026</p>
        <h1>Good morning, Dave</h1>
        <p className="sub">Here’s what needs you today.</p>
      </div>
      <div className="page" style={{ paddingTop: 16, gap: 14 }}>
        <Link to="/appetite" className="inbox-link">
          <span className="stack gap2" style={{ gap: 3 }}>
            <span className="eyebrow">Appetite review</span>
            <span style={{ fontSize: 18, fontWeight: 700 }}>
              {inbox.length ? `${inbox.length} rule${inbox.length > 1 ? 's' : ''} waiting for confirmation` : 'All rules reviewed'}
            </span>
            <span className="small muted">{inbox.length ? inbox.map((i) => i.short).join(' · ') : 'Nothing waiting'}</span>
          </span>
          <span style={{ fontSize: 24, color: 'var(--tant)' }} aria-hidden="true">›</span>
        </Link>

        <div className="grid2">
          <button className="stat" onClick={() => go('/leads', 'fl', 'att')}><span className="n" style={{ color: 'var(--red)' }}>{lAtt.length}</span><span className="l">Leads at risk</span></button>
          <button className="stat" onClick={() => go('/quotes', 'fq', 'att')}><span className="n" style={{ color: 'var(--red)' }}>{qAtt.length}</span><span className="l">Quotes need you</span></button>
          <button className="stat" onClick={() => go('/renewals', 'fr', 'att')}><span className="n" style={{ color: 'var(--red)' }}>{rAtt.length}</span><span className="l">Renewals at risk</span></button>
          <button className="stat" onClick={() => go('/quotes', 'fq', 'late')}><span className="n" style={{ color: 'var(--amber)' }}>{overdue.length}</span><span className="l">Follow-ups overdue</span></button>
        </div>

        <h2 className="h2" style={{ marginTop: 6 }}>Today’s priorities</h2>
        {pri.length === 0 && <p className="p muted">Nothing urgent. Good work.</p>}
        {pri.map((p) => (
          <Link key={p.kind + p.co} to={p.to} className="card">
            <span className="row top"><span className="co">{p.co}</span><span className="eyebrow" style={{ fontSize: 12, letterSpacing: '0.05em' }}>{p.kind}</span></span>
            <span style={{ fontSize: 15 }}><b>Why:</b> {p.why}</span>
            <span className="small muted"><b>Evidence:</b> {p.ev}</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--navy)' }}>Next: {p.next} ›</span>
          </Link>
        ))}

        <div className="card">
          <span className="pill self-start" style={{ background: 'var(--ltan)', color: 'var(--tant)', fontSize: 13, padding: '3px 9px' }}>Assistant · overnight</span>
          <span style={{ fontSize: 16 }}>Checked <b>{newLeads.length} new leads</b> against market rules and required fields</span>
          <span style={{ fontSize: 16 }}>Sent follow-ups to <b>{chased} markets</b> silent since day 3</span>
          <Link to="/activity" className="link" style={{ fontSize: 16 }}>See each action · undo ›</Link>
        </div>

        <div className="grid3">
          <div className="mini"><span className="n">{newLeads.length}</span><span className="l">new leads</span></div>
          <div className="mini"><span className="n">{qOpen.length}</span><span className="l">in market</span></div>
          <div className="mini"><span className="n">{ren.filter((p) => !p.isNew).length}</span><span className="l">renew ≤90 days</span></div>
        </div>
        <p className="p tiny muted">Prototype. Real rows from the data pack, replayed as of 30 Nov 2026; names are made up and renewal dates are moved forward one year.</p>
      </div>
    </>
  );
}
