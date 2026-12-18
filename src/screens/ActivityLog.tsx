import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { addDays, dday } from '../logic/rules';
import { BackLink } from '../components/ui';

// "What the assistant did": each assistant action with its evidence and an undo where one makes sense.
export default function ActivityLog() {
  const { d, s, put, unset, reset } = useStore();

  const chasers: { k: string; qid: string; co: string; market: string; when: string }[] = [];
  d.qOpen.forEach((q) => q.subs.forEach((x) => {
    if (x.s === 'wait' && x.el >= 3) chasers.push({ k: q.id + x.m, qid: q.id, co: q.co, market: DATA.mn[x.m], when: dday(addDays(x.sd, 3)) });
  }));
  const fills = d.newLeads.concat(d.subLeads).filter((l, i, a) => s.filled[l.id] && a.findIndex((y) => y.id === l.id) === i);
  const builds = DATA.leads.filter((l) => s.sent[l.id]);

  return (
    <div className="page detail">
      <BackLink to="/" label="Today" />
      <div className="stack gap4">
        <h1 className="h1 detail">What the assistant did</h1>
        <p className="p small muted">Every action the assistant took, with the reason. It drafts and chases; it never recommends cover, shares quotes or records a bind.</p>
      </div>

      {(fills.length > 0 || builds.length > 0) && (
        <>
          <span className="eyebrow">Today, for you</span>
          {fills.map((l) => (
            <div key={'f' + l.id} className="card">
              <span style={{ fontSize: 16 }}>Filled <b>{l.v.aiF.length} application fields</b> for <Link to={'/leads/' + l.id}>{l.co}</Link></span>
              <span className="small muted">From the lead form, the company website and public records: {l.v.aiF.join(', ').toLowerCase()}.</span>
              <button className="btn-o self-start" onClick={() => put('filled', l.id, false)}>Undo: clear these fields</button>
            </div>
          ))}
          {builds.map((l) => (
            <div key={'b' + l.id} className="card">
              <span style={{ fontSize: 16 }}>Built <b>{s.sent[l.id].length} submissions</b> in each market’s format for <Link to={'/quotes/' + l.id}>{l.co}</Link></span>
              <span className="small muted">You confirmed the market list: {s.sent[l.id].map((m) => DATA.mn[m]).join(', ')}. Sent submissions can’t be undone; withdraw them with the market.</span>
            </div>
          ))}
        </>
      )}

      <span className="eyebrow">Overnight</span>
      <div className="card">
        <span style={{ fontSize: 16 }}>Checked <b>{d.newLeads.length} new leads</b> against market rules and required fields</span>
        <span className="small muted">Each lead shows its eligible, needs-review and ineligible markets with the source and date of each rule. <Link to="/leads">Open Leads</Link></span>
      </div>
      <span className="small muted">Sent follow-ups to {chasers.length} markets silent since day 3:</span>
      {chasers.map((c) => {
        const stopped = !!s.stopChase[c.k];
        return (
          <div key={c.k} className="card">
            <span style={{ fontSize: 16 }}>Follow-up to <b>{c.market}</b> about <Link to={'/quotes/' + c.qid}>{c.co}</Link></span>
            <span className="small muted">Sent {c.when}: no reply 3 business days after submission.</span>
            {!stopped && <button className="btn-o self-start" onClick={() => put('stopChase', c.k)}>Undo: stop further chasers</button>}
            {stopped && (
              <div className="row" style={{ background: 'var(--greenbg)', borderRadius: 10, padding: '4px 4px 4px 12px' }}>
                <span role="status" className="small" style={{ fontWeight: 700, color: 'var(--green)' }}>No more automatic chasers for this market.</span>
                <button className="link" style={{ padding: '0 8px', flex: 'none' }} onClick={() => unset('stopChase', c.k)}>Resume</button>
              </div>
            )}
          </div>
        );
      })}

      <div className="card" style={{ marginTop: 10, background: 'var(--ltan)', borderColor: '#DCCBB0' }}>
        <span style={{ fontSize: 15, fontWeight: 700 }}>About this prototype</span>
        <span className="small">Case-study prototype. Real rows from the data pack replayed as of 30 Nov 2026; customer and company names are made up. Nothing is sent anywhere: every action is simulated in your browser.</span>
        <button className="btn-o self-start" onClick={() => { if (window.confirm('Clear everything you did in this walk-through?')) reset(); }}>Reset the walk-through</button>
      </div>
    </div>
  );
}
