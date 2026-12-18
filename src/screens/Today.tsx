import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { appetiteItems } from './AppetiteInbox';
import { Icon } from '../components/ui';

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

  // Same three priorities as before: soonest at-risk renewal, oldest silent quote, newest at-risk lead.
  const pri: { kind: string; co: string; who: string; idLine: string; why: string; next: string; to: string }[] = [];
  rAtt.slice().sort((a, b) => a.dtr - b.dtr).slice(0, 1).forEach((p) => pri.push({ ...p.v.att!, kind: 'Renewal', co: p.co, who: p.ct, idLine: 'Policy ' + p.id, to: '/renewals/' + p.id }));
  overdue.slice(0, 1).forEach((q) => pri.push({ ...q.v.att!, kind: 'Quote', co: q.co, who: q.ct, idLine: 'Lead ' + q.id, to: '/quotes/' + q.id }));
  lAtt.slice(0, 1).forEach((l) => pri.push({ ...l.v.att!, kind: 'Lead', co: l.co, who: l.ct, idLine: 'Lead ' + l.id, to: '/leads/' + l.id }));

  let chased = 0;
  qOpen.forEach((q) => q.subs.forEach((x) => { if (x.s === 'wait' && x.el >= 3) chased++; }));
  const inbox = appetiteItems.filter((i) => !s.inbox[i.key]);

  const tiles = [
    { n: lAtt.length, l: 'Leads need you', on: () => go('/leads', 'fl', 'att') },
    { n: qAtt.length, l: 'Quotes need you', on: () => go('/quotes', 'fq', 'att') },
    { n: rAtt.length, l: 'Renewals at risk', on: () => go('/renewals', 'fr', 'att') },
    { n: overdue.length, l: 'Insurer replies overdue', on: () => go('/quotes', 'fq', 'late') },
  ];

  return (
    <>
      <div className="hero">
        <p className="date">Monday, 30 November 2026</p>
        <h1>Good morning, Dave</h1>
        <p className="sub">Here’s what needs you today.</p>
      </div>
      <div className="page">
                <div className="grid2">
          {tiles.map((t) => (
            <button key={t.l} className="tile" onClick={t.on}>
              <span className="n" style={{ color: t.n ? 'var(--red)' : 'var(--green)' }}><Icon name={t.n ? 'alert' : 'check'} size={24} />{t.n}</span>
              <span className="l">{t.l}</span>
            </button>
          ))}
        </div>

        <h2 className="h2" style={{ marginTop: 8 }}>Start with these</h2>
        {pri.map((p, i) => (
          <Link key={p.kind + p.co} to={p.to} className="card" style={{ borderLeft: '6px solid var(--red)' }}>
            <span className="row top">
              <span className="stack gap4"><span className="who">{i + 1}. {p.who}</span><span className="lid">{p.idLine}</span><span className="biz">Business: {p.co}</span></span>
              <span className="pill" style={{ background: 'var(--ltan)', color: 'var(--tant)' }}>{p.kind}</span>
            </span>
            <span className="row start" style={{ alignItems: 'flex-start', color: 'var(--red)', fontWeight: 600 }}><Icon name="alert" />{p.why}</span>
            <span className="next row start">Next: {p.next} <Icon name="arrow" size={20} /></span>
          </Link>
        ))}
        {pri.length === 0 && <div className="box green"><span className="row start"><Icon name="check" />Nothing urgent today.</span></div>}

        <Link to="/appetite" className="card" style={{ background: 'var(--ltan)', borderColor: '#DCCBB0' }}>
          <span className="co">Insurer rules to confirm</span>
          <span>{inbox.length ? `${inbox.length} rule${inbox.length > 1 ? 's' : ''} need a quick check before producers rely on them.` : 'All rules checked. Nothing waiting.'}</span>
          <span className="next row start">Open the list <Icon name="arrow" size={20} /></span>
        </Link>

        <div className="card">
          <span className="pill self-start" style={{ background: 'var(--ltan)', color: 'var(--tant)' }}>Assistant · overnight</span>
          <span>Checked <b>{newLeads.length} new leads</b> against insurer rules.</span>
          <span>Sent reminders to <b>{chased} insurers</b> that hadn’t replied after 3 days.</span>
          <Link to="/activity" className="link">See each action and undo</Link>
        </div>
        <p className="p small muted">Prototype. Real rows from the data pack, replayed as of 30 Nov 2026. Names are made up; renewal dates are moved forward one year.</p>
      </div>
    </>
  );
}
