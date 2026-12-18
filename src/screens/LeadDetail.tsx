import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { C, dday, dshort, ev, firstName, money } from '../logic/rules';
import type { Chan } from '../logic/views';
import type { Sub } from '../logic/data';
import { AttBox, BackLink, Chips, Tick } from '../components/ui';
import MarketCard from '../components/MarketCard';

export function askListFor(crit: string[], left: string[]): string[] {
  return (crit.length ? crit : left).slice(0, 3);
}

export default function LeadDetail() {
  const { id = '' } = useParams();
  const { d, s, ui, put, setUi } = useStore();
  const nav = useNavigate();
  const L = d.newLeads.concat(d.subLeads).find((l) => l.id === id);
  if (!L) return <Navigate to="/leads" replace />;

  const v = L.v, first = firstName(L.ct), ch: Chan = s.chan[L.id] || 'text';
  let sel = s.sel[L.id];
  if (!sel) { sel = {}; v.mk.filter((m) => m.e.s === 'eligible').slice(0, 4).forEach((m) => { sel![m.m] = true; }); }
  const subM: Record<string, Sub> = {};
  if (L.sub) L.subs.forEach((x) => { subM[x.m] = x; });

  const canFill = !s.filled[L.id] && v.aiF.length > 0 && !L.sub;
  const needAsk = v.crit.length + v.left.length > 0 && !s.asked[L.id] && !L.sub;
  const askList = askListFor(v.crit, v.left).join(', ').toLowerCase();
  const msgs: Record<Chan, string> = {
    text: 'Hi ' + first + ', it’s Dave at Renegade Insurance. To get ' + L.co + ' quotes from more insurers, I need: ' + askList + '. Reply here or tap the link to answer in 2 minutes.',
    email: 'Subject: A few details for your ' + L.co + ' quote\n\nHi ' + first + ',\n\nInsurers turn down applications with gaps. These details will get you more quotes: ' + askList + '.\n\nReply to this email or use the secure link. Happy to call if easier.\n\nDave, Renegade Insurance',
    call: 'Call script\n1. Thank ' + first + ' for the enquiry.\n2. “To get you more quotes, I need: ' + askList + '.”\n3. Offer to request loss runs from the current insurer.\n4. Agree when you’ll follow up.',
  };
  const sendLabel = ch === 'call' ? 'Call ' + first + ' and log it' : ch === 'email' ? 'Send email to ' + first : 'Send text to ' + first;

  const cards = (st: 'eligible' | 'review') => v.mk.filter((m) => m.e.s === st).map((m) => {
    const on = !!sel![m.m], sx = subM[m.m], conf = s.conf[L.id + m.m];
    const subTxt = sx ? 'Submitted ' + dday(sx.sd) + ' · ' + (sx.s === 'quoted' ? 'quote received' : sx.s === 'declined' ? 'declined' : sx.s === 'none' ? 'no response' : 'awaiting response') : '';
    const canPick = !sx && !L.sub;
    const toggle = () => put('sel', L.id, { ...sel, [m.m]: !on });
    return (
      <MarketCard key={m.m} m={m} bt={L.bt} on={on} showSignal={st === 'review'} showGaps={st === 'eligible'}>
        {sx && <span className="small" style={{ fontWeight: 700, color: 'var(--navy)' }}>{subTxt}</span>}
        {st === 'review' && !conf && <button className="btn-o amber" onClick={() => put('conf', L.id + m.m)}>Request confirmation</button>}
        {st === 'review' && conf && <span role="status" className="small" style={{ fontWeight: 700, color: 'var(--green)' }}>Sent to the appetite inbox for confirmation.</span>}
        {canPick && <button className="btn-o" aria-pressed={on} onClick={toggle}><Tick on={on} />{st === 'eligible' ? 'Include in submission' : 'Include anyway'}</button>}
      </MarketCard>
    );
  });
  const elig = cards('eligible'), rev = cards('review');
  const inel = v.mk.filter((m) => m.e.s === 'ineligible');
  const chosen = v.mk.filter((m) => sel![m.m] && m.e.s !== 'ineligible');
  const canSend = chosen.length > 0 && !L.sub;
  const send = () => { put('sent', L.id, chosen.map((m) => m.m)); nav('/quotes/' + L.id); };
  const pct = v.intake + '%', barc = v.intake < 70 ? '#B42318' : C.navy;
  const other = v.left.filter((f) => v.crit.indexOf(f) < 0).slice(0, 6).join(' · ');

  return (
    <div className="page detail">
      <BackLink to="/leads" label="Leads" />
      <div className="stack gap4">
        <h1 className="h1 detail">{L.co}</h1>
        <p className="p" style={{ fontSize: 16, color: 'var(--ink2)' }}>{L.ct} · {L.bt} · {L.st} · {money(L.rev)} sales · {L.emp} employees</p>
        <p className="p small muted">Lead {L.id} · {L.src} · received {dshort(L.date)} · producer {L.pr}</p>
        <p className="p small muted">{L.yrs} years in business · {L.cl} claims in 3 years</p>
      </div>
      {L.sub && (
        <Link to={'/quotes/' + L.id} className="box navy" style={{ textDecoration: 'none', color: 'inherit', fontSize: 15, minHeight: 48 }}>
          <span><b>Submitted to {L.subs.length} markets.</b> Market-by-market status is in Quotes ›</span>
        </Link>
      )}
      {!L.sub && <AttBox a={v.att} whyLabel="Why at risk" />}

      <div className="card" style={{ gap: 10 }}>
        <span className="eyebrow">Intake</span>
        <div className="grid3">
          <div className="stack"><span style={{ fontSize: 22, fontWeight: 700, color: barc }}>{pct}</span><span className="tiny muted">complete</span></div>
          <div className="stack"><span style={{ fontSize: 22, fontWeight: 700 }}>{v.crit.length}</span><span className="tiny muted">critical fields missing</span></div>
          <div className="stack"><span style={{ fontSize: 22, fontWeight: 700 }}>{v.assess} of {v.cand.length}</span><span className="tiny muted">markets assessable</span></div>
        </div>
        <div className="bar"><span style={{ width: pct, background: barc }} /></div>
        <span className="small"><b>Critical (blocks a submission):</b> {v.crit.length ? v.crit.join(' · ') : 'None'}</span>
        {v.left.length > v.crit.length && <span className="small muted"><b>Other missing:</b> {other}</span>}
        <span className="tiny muted">Complete = share of the 25 standard fields. Critical = fields the candidate markets require. Assessable = markets with everything they need.</span>
        {canFill && (
          <>
            <button className="btn" onClick={() => put('filled', L.id)}>Fill {v.aiF.length} fields from documents (AI)</button>
            <span className="tiny muted">From the lead form, the company website and public records. You can undo it.</span>
          </>
        )}
        {!!s.filled[L.id] && (
          <div className="row" style={{ background: 'var(--ltan)', borderRadius: 10, padding: '4px 12px' }}>
            <span className="small" style={{ color: 'var(--tant)' }}><b>Assistant</b> filled {v.aiF.length} fields from documents</span>
            <button className="link" onClick={() => put('filled', L.id, false)}>Undo</button>
          </div>
        )}
      </div>

      {needAsk && (
        <div className="card" style={{ gap: 10 }}>
          <span className="eyebrow">Request information from {first}</span>
          <Chips seg value={ch} onPick={(k) => put('chan', L.id, k as Chan)} defs={[{ key: 'text', label: 'Text' }, { key: 'email', label: 'Email' }, { key: 'call', label: 'Call script' }]} />
          <span className="tiny muted">Drafted by the assistant. You review and send it.</span>
          <p className="msg">{msgs[ch]}</p>
          <button className="btn" onClick={() => put('asked', L.id, ch)}>{sendLabel}</button>
        </div>
      )}
      {!!s.asked[L.id] && (
        <div role="status" className="box green" style={{ gap: 2, padding: '10px 14px' }}>
          <span style={{ fontSize: 15 }}>{s.asked[L.id] === 'call' ? 'Call logged by you.' : 'Sent by you. Answers fill the application as they arrive.'}</span>
          {s.custDone[L.id] && <span style={{ fontSize: 15, fontWeight: 700 }}>{first} sent the answers back.</span>}
          <Link to={'/customer/' + L.id} className="link" style={{ fontSize: 15 }}>See what the customer sees ›</Link>
        </div>
      )}

      <div className="stack gap2">
        <h2 className="h2">Markets</h2>
        <span className="small muted">Checked against each market’s recorded appetite. You choose and confirm.</span>
      </div>
      <span className="eyebrow green">Eligible · {elig.length}</span>
      {elig}
      {rev.length > 0 && (
        <>
          <span className="eyebrow amber">Needs review · {rev.length}</span>
          {rev}
        </>
      )}
      {elig.length + rev.length === 0 && <p className="note" style={{ background: 'var(--redbg)', color: 'var(--red)' }}>No market is eligible under recorded rules. This lead goes to a person to place by hand; it is never dropped.</p>}
      <button className="link" onClick={() => setUi({ more: !ui.more })}>{(ui.more ? 'Hide' : 'Show') + ' ' + inel.length + ' ineligible markets'}</button>
      {ui.more && (
        <div className="card" style={{ padding: '4px 14px', gap: 0 }}>
          {inel.map((m) => (
            <div key={m.m} className="stack gap2" style={{ padding: '8px 0', borderBottom: '1px solid #EEECE8' }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{m.name} <span style={{ fontWeight: 400, color: 'var(--slate)' }}>· ineligible · next: exclude</span></span>
              <span className="small">{m.e.reason}</span>
              <span className="tiny muted">{ev(m.e.src).line}</span>
            </div>
          ))}
        </div>
      )}
      {canSend && (
        <>
          <button className="btn xl" onClick={send}>Confirm and submit to {chosen.length} markets</button>
          <span className="tiny muted" style={{ textAlign: 'center' }}>You confirm the list. The assistant builds each submission in the market’s format. The lead then appears in Quotes and stays findable here under “Submitted”.</span>
        </>
      )}
    </div>
  );
}
