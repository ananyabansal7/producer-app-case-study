import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { firstName } from '../logic/rules';
import { askListFor } from './LeadDetail';

// What the customer sees after the producer sends the "a few details" message.
export default function CustomerQuote() {
  const { id = '' } = useParams();
  const { d, s, put } = useStore();
  const [claims, setClaims] = useState<string | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const L = d.newLeads.concat(d.subLeads).find((l) => l.id === id);
  if (!L) return <Navigate to="/leads" replace />;

  const first = firstName(L.ct);
  const asks = askListFor(L.v.crit, L.v.left);
  const done = !!s.custDone[L.id];
  const nMk = L.sub ? L.subs.length : L.v.cand.length;
  const pct = Math.max(L.v.intake, 10);

  return (
    <div className="cust">
      <div className="cust-top">
        <img src="/renegade-logo.svg" alt="Renegade Insurance" />
        <span className="proto-badge">Prototype · case study</span>
      </div>
      {!done && (
        <div style={{ padding: '22px 20px 28px' }} className="stack" >
          <div className="stack gap6" style={{ marginBottom: 18 }}>
            <h1>Hi {first}, {asks.length + 1} quick questions to finish your quote</h1>
            <p className="p" style={{ fontSize: 17, color: 'var(--ink2)' }}>For {L.co}. Insurers turn down applications with gaps, so these help you get more quotes.</p>
          </div>
          <div style={{ height: 10, background: '#E5E7EB', borderRadius: 999, marginBottom: 18 }} aria-label={pct + '% complete'}>
            <div style={{ width: pct + '%', height: 10, background: 'var(--green)', borderRadius: 999 }} />
          </div>
          <form className="stack" style={{ gap: 18 }} onSubmit={(e) => { e.preventDefault(); put('custDone', L.id); }}>
            {asks.map((f, i) => (
              <div key={f} className="stack gap6">
                <label className="q" htmlFor={'f' + i}>{i + 1}. {question(f)}</label>
                <input id={'f' + i} className="big" type="text" value={vals[f] || ''} onChange={(e) => setVals({ ...vals, [f]: e.target.value })} placeholder={placeholder(f)} />
              </div>
            ))}
            <fieldset style={{ border: 0, margin: 0, padding: 0 }} className="stack gap6">
              <legend className="q" style={{ padding: 0, marginBottom: 8 }}>{asks.length + 1}. Insurance claims in the last 3 years</legend>
              <div className="claims">
                {['0', '1', '2', '3+'].map((o) => <button type="button" key={o} className={claims === o ? 'on' : ''} aria-pressed={claims === o} onClick={() => setClaims(o)}>{o}</button>)}
              </div>
            </fieldset>
            <div className="stack gap6" style={{ background: 'var(--ltan)', borderRadius: 14, padding: 14 }}>
              <span style={{ fontSize: 17, fontWeight: 700 }}>Optional: claims history from your insurer</span>
              <span style={{ fontSize: 15, color: 'var(--ink2)' }}>A photo of your “loss runs” letter gets you faster quotes.</span>
              <button type="button" className="btn-o lg" style={{ fontSize: 17 }} onClick={() => window.alert('Prototype: the camera would open here.')}>Take a photo</button>
            </div>
            <button type="submit" className="btn xl" style={{ minHeight: 60, fontSize: 19 }}>Send to Dave</button>
            <p className="p" style={{ fontSize: 15, color: 'var(--slate)', textAlign: 'center' }}>Questions? Call Dave at (214) 555-0190</p>
          </form>
        </div>
      )}
      {done && (
        <div role="status" style={{ padding: '28px 20px' }} className="stack gap10">
          <h1>Thanks, {first}. You’re all set.</h1>
          <p className="p" style={{ fontSize: 18, color: 'var(--ink2)' }}>Dave is sending your details to {nMk} insurer{nMk === 1 ? '' : 's'}.</p>
          <p className="p" style={{ fontSize: 18, color: 'var(--ink2)' }}>You’ll get a text when your first quote arrives, <b>usually within 5 days</b>.</p>
        </div>
      )}
      <div style={{ marginTop: 'auto', padding: '0 20px 24px' }}>
        <Link to={'/leads/' + L.id} className="link" style={{ fontSize: 16 }}>‹ Back to the producer’s screen</Link>
      </div>
    </div>
  );
}

function question(f: string): string {
  const q: Record<string, string> = {
    'Current insurer': 'Who insures your business now?',
    'Revenue breakdown': 'Roughly how do your sales split by activity?',
    'Payroll by class': 'What is your yearly payroll, by type of work?',
    'Subcontractor costs': 'How much do you pay subcontractors a year?',
    'Liquor or specialty sales': 'Do you sell alcohol? Roughly what share of sales?',
    'Vehicle count': 'How many vehicles does the business use?',
    'Square footage': 'How big are your premises (square feet)?',
    'Employee count': 'How many people work for you?',
    'Loss runs (3 years)': 'Can you share your claims history letter (loss runs)?',
    'Years in business': 'How many years have you been in business?',
  };
  return q[f] || f + '?';
}
function placeholder(f: string): string {
  return f === 'Current insurer' ? 'e.g. Acme Mutual' : '';
}
