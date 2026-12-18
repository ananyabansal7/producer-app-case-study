import { Navigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { addDays, dday, dshort, elig, ev, firstName, hash, marketsFor, money, tag, type TagKind } from '../logic/rules';
import type { Chan } from '../logic/views';
import { AttBox, BackLink, Chips, Lock, Tick } from '../components/ui';
import MarketCard from '../components/MarketCard';

export default function RenewalDetail() {
  const { id = '' } = useParams();
  const { d, s, put } = useStore();
  const P = d.ren.find((p) => p.id === id);
  if (!P) return <Navigate to="/renewals" replace />;

  const pf = firstName(P.ct), np2 = Math.round(P.prem * (1 + P.inc / 100)), rch: Chan = s.rchan[P.id] || 'call';
  const incM = Object.keys(DATA.mn).filter((m) => P.car.indexOf(DATA.mn[m].split(' ')[0]) === 0)[0];
  const inc = incM ? elig(incM, P.bt, P.st, 0) : null;
  let incTxt: string, incK: TagKind;
  if (!incM || !inc) { incTxt = 'No appetite record for ' + P.car + '. Ask the carrier to confirm it will renew.'; incK = 'red'; }
  else if (incM === 'M04' && P.bt === 'Contractor') { incTxt = 'Keystone renews existing contractor policies but writes no new ones (underwriter email, 21 Aug 2026).'; incK = 'amber'; }
  else if (inc.s === 'eligible') { incTxt = P.car + ' still writes ' + P.bt.toLowerCase() + ' in ' + P.st + ' · ' + ev(inc.src).line; incK = 'green'; }
  else if (inc.s === 'review') { incTxt = 'Needs review: ' + inc.reason; incK = 'amber'; }
  else { incTxt = 'Recorded rules: ' + inc.reason.toLowerCase() + '. Confirm the incumbent will renew.'; incK = 'red'; }
  const it = tag(incK);

  const hist: string[] = [];
  if (P.fc !== null && P.fc !== undefined && P.ct2) hist.push(dday(addDays(P.rd, -P.fc)) + ' · first contact by producer');
  if (s.rmsg[P.id]) hist.push('Today · ' + (s.rmsg[P.id] === 'call' ? 'call logged' : s.rmsg[P.id] + ' sent') + ' by you');
  if (s.rsent[P.id]) hist.push('Today · re-marketed to ' + s.rsent[P.id].length + ' markets');
  if (s.rshare[P.id]) hist.push('Today · options shared with ' + pf);
  if (s.rout[P.id]) hist.push('Today · decision recorded: ' + s.rout[P.id]);
  const nextAct = s.rout[P.id] ? 'Done: outcome recorded' : s.rshare[P.id] ? 'Record ' + pf + '’s decision' : s.rsent[P.id] ? 'Verify returned quotes' : P.v.contacted ? 'Re-market if the price is a concern' : 'Contact ' + pf + ' and explore alternatives';
  const incPct = (P.inc >= 0 ? '+' : '') + P.inc + '%';

  const why2 = P.inc >= 10 ? P.car + ' has raised the premium ' + P.inc + '%' : 'your policy renews soon';
  const rm: Record<Chan, string> = {
    call: 'Call script\n1. “Hi ' + pf + ', it’s Dave at Renegade Insurance. Your ' + P.lob + ' expires on ' + dshort(P.rd) + '.”\n2. Explain: ' + why2 + ', to ' + money(np2) + '.\n3. “I’m checking other insurers so you have options.”\n4. Ask about changes: staff, revenue, claims.\n5. Agree a time to go through the options.',
    text: 'Hi ' + pf + ', it’s Dave at Renegade Insurance. Your ' + P.lob + ' expires on ' + dshort(P.rd) + ' and ' + why2 + '. I’m checking other insurers for you. Can I call this week?',
    email: 'Subject: Your ' + P.lob + ' renewal, ' + dshort(P.rd) + '\n\nHi ' + pf + ',\n\nYour policy with ' + P.car + ' renews on ' + dshort(P.rd) + ' at ' + money(np2) + ' (' + incPct + ').\n\nI’m checking other insurers so you have options before you decide. Could we talk this week?\n\nDave, Renegade Insurance',
  };
  const sendLabel = rch === 'call' ? 'Call ' + pf + ' and log it' : rch === 'email' ? 'Send email to ' + pf : 'Send text to ' + pf;

  const alts = marketsFor(P.bt, P.st, 0, null).filter((m) => m.m !== incM && m.e.s !== 'ineligible');
  let rs = s.rsel[P.id];
  if (!rs) { rs = {}; alts.filter((m) => m.e.s === 'eligible').slice(0, 3).forEach((m) => { rs![m.m] = true; }); }
  const rsl = alts.filter((m) => rs![m.m]);
  const canRem = rsl.length > 0 && !s.rsent[P.id];

  const fac = [0.88, 0.93, 0.97, 1.02, 1.05];
  const rq = (s.rsent[P.id] || []).slice(0, 2).map((m, i) => ({ m, p: Math.round(np2 * fac[(hash(P.id) + 2 * i) % 5]) }));
  const nWait = Math.max(0, (s.rsent[P.id] || []).length - 2);
  const nver = rq.filter((x) => s.rver[P.id + x.m]);
  const canShare = nver.length > 0 && !!s.rack[P.id] && !s.rshare[P.id];
  const outs = ['Renewed with ' + P.car, ...(s.rshare[P.id] || []).map((m) => 'Moved to ' + DATA.mn[m]), 'Lost to another agency'];

  return (
    <div className="page detail">
      <BackLink to="/renewals" label="Renewals" />
      <div className="stack gap4">
        <h1 className="h1 detail">{P.co}</h1>
        <p className="p" style={{ fontSize: 16, color: 'var(--ink2)' }}>{P.ct} · {P.bt} · {P.st} · {P.lob}</p>
        <p className="p small muted">Policy {P.id} · producer {P.pr} · customer {P.yrs} years · {P.pol}{P.pol === 1 ? ' policy' : ' policies'} with us · {P.cl} claims in 12 months</p>
        {P.polno && <p className="p small muted">Policy number {P.polno}</p>}
      </div>
      <AttBox a={P.v.att} />
      <div className="card grid2" style={{ display: 'grid', gap: 12 }}>
        <div className="stack"><span className="tiny muted">Expires</span><span style={{ fontSize: 18, fontWeight: 700 }}>{dshort(P.rd)}</span><span className="small">{P.isNew ? 'in 1 year' : P.dtr + ' days left'}</span></div>
        <div className="stack"><span className="tiny muted">Current → proposed</span><span style={{ fontSize: 18, fontWeight: 700 }}>{incPct}</span><span className="small">{money(P.prem)} → {money(np2)}</span></div>
        <div className="stack gap4" style={{ gridColumn: '1 / -1' }}>
          <span className="tiny muted">Incumbent: {P.car}</span>
          <span className="self-start" style={{ background: it.tbg, color: it.tfg, fontSize: 13, fontWeight: 600, padding: '4px 10px', borderRadius: 10 }}>{incTxt}</span>
        </div>
      </div>
      {P.v.risk.length > 0 && (
        <div className="box red" style={{ gap: 6 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--red)' }}>Why at risk</span>
          {P.v.risk.map((r) => <span key={r} className="small" style={{ color: 'var(--ink2)' }}>• {r}</span>)}
          <span className="tiny muted">Evidence: loss rates from this year’s 1,007 renewals in the data pack.</span>
        </div>
      )}
      {P.v.risk.length === 0 && !P.isNew && <p className="note" style={{ background: 'var(--greenbg)', color: 'var(--green)' }}>No risk signs. The assistant checks again 90 days before expiry.</p>}
      <div className="card" style={{ padding: '12px 14px', gap: 4 }}>
        <span className="eyebrow">Contact history</span>
        {hist.length === 0 && <span className="small muted">No contact yet.</span>}
        {hist.map((h) => <span key={h} className="small">• {h}</span>)}
        <span style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>Next: {nextAct}</span>
      </div>

      {!P.isNew && (
        <>
          <h2 className="h2">1 · Talk to {pf}</h2>
          <div className="card" style={{ gap: 10 }}>
            <Chips seg value={rch} onPick={(k) => put('rchan', P.id, k as Chan)} defs={[{ key: 'call', label: 'Call script' }, { key: 'text', label: 'Text' }, { key: 'email', label: 'Email' }]} />
            <span className="tiny muted">Drafted by the assistant. Edit, then you call or send.</span>
            <p className="msg">{rm[rch]}</p>
            {!s.rmsg[P.id] && <button className="btn" onClick={() => put('rmsg', P.id, rch)}>{sendLabel}</button>}
            {!!s.rmsg[P.id] && <span role="status" className="small" style={{ fontWeight: 700, color: 'var(--green)' }}>Logged in contact history.</span>}
          </div>

          <h2 className="h2">2 · Re-market</h2>
          <span className="small muted" style={{ marginTop: -8 }}>Same appetite engine as new business. Size not checked: the renewal record has no revenue.</span>
          {alts.map((m) => {
            const on = !!rs![m.m];
            return (
              <MarketCard key={m.m} m={m} bt={P.bt} on={on} showExcerpt={false} showGaps={false} showSignal={false}>
                <button className="btn-o" aria-pressed={on} disabled={!!s.rsent[P.id]} onClick={() => { if (s.rsent[P.id]) return; put('rsel', P.id, { ...rs, [m.m]: !on }); }}><Tick on={on} />Include</button>
              </MarketCard>
            );
          })}
          {alts.length === 0 && <p className="note" style={{ background: 'var(--redbg)', color: 'var(--red)' }}>No other market is eligible under recorded rules. Ask a wholesaler.</p>}
          {canRem && <button className="btn" style={{ minHeight: 54 }} onClick={() => put('rsent', P.id, rsl.map((m) => m.m))}>Confirm: re-market to {rsl.length} markets</button>}
          {!!s.rsent[P.id] && (
            <div className="card strong">
              <span style={{ fontSize: 16, fontWeight: 700 }}>3 · Quotes returned</span>
              <span className="tiny" style={{ color: 'var(--amber)', background: 'var(--amberbg)', borderRadius: 8, padding: '6px 10px' }}>Example quotes for the prototype; amounts are illustrative.</span>
              {rq.map((x) => {
                const vv = !!s.rver[P.id + x.m], t = tag(vv ? 'green' : 'amber');
                return (
                  <div key={x.m} className="stack gap6" style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px' }}>
                    <div className="row"><span style={{ fontSize: 15, fontWeight: 700 }}>{DATA.mn[x.m]}</span><span style={{ fontSize: 15, fontWeight: 700 }}>{money(x.p)}</span></div>
                    <span className="pill self-start" style={{ background: t.tbg, color: t.tfg }}>{vv ? 'Verified' : 'Verification pending'}</span>
                    {!vv && <button className="btn sm" onClick={() => put('rver', P.id + x.m)}>Verify quote</button>}
                  </div>
                );
              })}
              <span className="small muted">{P.car} renewal: {money(np2)} · {nWait} more pending</span>
              <div className="row" style={{ justifyContent: 'flex-start' }}><Lock size={18} /><span style={{ fontSize: 15, fontWeight: 700 }}>Licensed producer only</span></div>
              {!s.rshare[P.id] && (
                <>
                  <label className="check"><input type="checkbox" checked={!!s.rack[P.id]} onChange={() => put('rack', P.id, !s.rack[P.id])} /><span>I’ve verified the cover matches the current policy and approve sharing these options.</span></label>
                  {canShare && <button className="btn" onClick={() => put('rshare', P.id, nver.map((x) => x.m))}>Share options with {pf}</button>}
                  {!canShare && <span className="tiny muted">Verify at least one quote and tick the box.</span>}
                </>
              )}
              {!!s.rshare[P.id] && (
                <>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>4 · Record {pf}’s decision</span>
                  {!s.rout[P.id] && outs.map((o) => <button key={o} className="btn-o" style={{ minHeight: 46 }} onClick={() => put('rout', P.id, o)}>{o}</button>)}
                  {!!s.rout[P.id] && <p role="status" className="status-ok">Outcome recorded: {s.rout[P.id]}. Outcomes are used to check whether the risk flags predict real losses.</p>}
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
