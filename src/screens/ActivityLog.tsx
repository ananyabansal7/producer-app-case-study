import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { addDays, dday } from '../logic/rules';
import { BackLink, DoneLine, More } from '../components/ui';

// "What the assistant did": each assistant action with its reason and an undo where one makes sense.
export default function ActivityLog() {
  const { d, s, put, unset, toast } = useStore();

  const chasers: { k: string; qid: string; co: string; market: string; when: string }[] = [];
  d.qOpen.forEach((q) => q.subs.forEach((x) => {
    if (x.s === 'wait' && x.el >= 3) chasers.push({ k: q.id + x.m, qid: q.id, co: q.co, market: DATA.mn[x.m], when: dday(addDays(x.sd, 3)) });
  }));
  const seen = new Set<string>();
  const fills = d.newLeads.concat(d.subLeads).filter((l) => s.filled[l.id] && !seen.has(l.id) && seen.add(l.id));
  const builds = DATA.leads.filter((l) => s.sent[l.id]);

  return (
    <div className="page detail">
      <BackLink to="/" label="Today" />
      <h1 className="h1">What the assistant did</h1>
      <p className="lead-text">The assistant drafts, fills in and sends reminders. It never recommends cover, shares quotes or confirms a policy.</p>

      {(fills.length > 0 || builds.length > 0) && (
        <>
          <h2 className="h2">Today</h2>
          {fills.map((l) => (
            <div key={'f' + l.id} className="card">
              <span>Filled <b>{l.v.aiF.length} details</b> for <Link to={'/leads/' + l.id}>{l.co}</Link> (lead {l.id})</span>
              <span className="small muted">{l.v.aiF.join(', ')}</span>
              <button className="btn-o" onClick={() => { put('filled', l.id, false); toast('Details cleared.', () => put('filled', l.id)); }}>Undo: clear these details</button>
            </div>
          ))}
          {builds.map((l) => (
            <div key={'b' + l.id} className="card">
              <span>Prepared <b>{s.sent[l.id].length} applications</b> for <Link to={'/quotes/' + l.id}>{l.co}</Link> (lead {l.id}) after you confirmed.</span>
              <span className="small muted">Sent applications can’t be undone here; ask the insurer to withdraw them.</span>
            </div>
          ))}
        </>
      )}

      <h2 className="h2">Overnight</h2>
      <div className="card">
        <span>Checked <b>{d.newLeads.length} new leads</b> against insurer rules.</span>
        <Link to="/leads" className="link">Open Leads</Link>
      </div>
      <More title={`Sent ${chasers.length} reminders to insurers that hadn’t replied`}>
        {chasers.map((c) => {
          const stopped = !!s.stopChase[c.k];
          return (
            <div key={c.k} className="stack gap8" style={{ paddingBottom: 12, borderBottom: '1px solid #EEECE8' }}>
              <span><Link to={'/quotes/' + c.qid}>{c.co}</Link> (lead {c.qid}): reminder to <b>{c.market}</b> on {c.when}</span>
              {!stopped && <button className="btn-o" onClick={() => { put('stopChase', c.k); toast('No more automatic reminders for this one.', () => unset('stopChase', c.k)); }}>Stop further reminders</button>}
              {stopped && <DoneLine onUndo={() => unset('stopChase', c.k)} undoLabel="Resume">Automatic reminders stopped.</DoneLine>}
            </div>
          );
        })}
      </More>
    </div>
  );
}
