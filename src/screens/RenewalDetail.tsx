import { Navigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { addDays, dday, dshort, elig, ev, firstName, hash, marketsFor, money, tag, type TagKind } from '../logic/rules';
import type { Chan } from '../logic/views';
import { BackLink, DoneLine, Help, Icon, More, NextBox, Pill, Seg, Step, Tick } from '../components/ui';
import MarketCard from '../components/MarketCard';
import { renFlag } from './RenewalList';

export default function RenewalDetail() {
  const { id = '' } = useParams();
  const { d, s, put, unset, confirm, toast } = useStore();
  const P = d.ren.find((p) => p.id === id);
  if (!P) return <Navigate to="/renewals" replace />;

  const pf = firstName(P.ct), np2 = Math.round(P.prem * (1 + P.inc / 100)), rch: Chan = s.rchan[P.id] || 'call';
  const f = renFlag(P, !!s.rout[P.id]);
  const incM = Object.keys(DATA.mn).filter((m) => P.car.indexOf(DATA.mn[m].split(' ')[0]) === 0)[0];
  const inc = incM ? elig(incM, P.bt, P.st, 0) : null;
  let incTxt: string, incK: TagKind;
  if (!incM || !inc) { incTxt = 'No rules on file for ' + P.car + '. Ask them to confirm they will renew.'; incK = 'red'; }
  else if (incM === 'M04' && P.bt === 'Contractor') { incTxt = 'Keystone renews existing contractor policies but takes no new ones (underwriter email, 21 Aug 2026).'; incK = 'amber'; }
  else if (inc.s === 'eligible') { incTxt = P.car + ' still takes ' + P.bt.toLowerCase() + ' in ' + P.st + ' · ' + ev(inc.src).line; incK = 'green'; }
  else if (inc.s === 'review') { incTxt = 'Needs confirmation: ' + inc.reason; incK = 'amber'; }
  else { incTxt = 'Recorded rules: ' + inc.reason.toLowerCase() + '. Confirm they will renew.'; incK = 'red'; }
  const it = tag(incK);

  const hist: string[] = [];
  if (P.fc !== null && P.fc !== undefined && P.ct2) hist.push(dday(addDays(P.rd, -P.fc)) + ' · first contact by producer');
  if (s.rmsg[P.id]) hist.push('Today · ' + (s.rmsg[P.id] === 'call' ? 'call logged' : s.rmsg[P.id] + ' sent') + ' by you');
  if (s.rsent[P.id]) hist.push('Today · sent to ' + s.rsent[P.id].length + ' other insurers');
  if (s.rshare[P.id]) hist.push('Today · options shared with ' + pf);
  if (s.rout[P.id]) hist.push('Today · decision recorded: ' + s.rout[P.id]);
  const incPct = (P.inc >= 0 ? '+' : '') + P.inc + '%';

  const why2 = P.inc >= 10 ? P.car + ' has raised the premium ' + P.inc + '%' : 'your policy renews soon';
  const rm: Record<Chan, string> = {
    call: 'Call script\n1. “Hi ' + pf + ', it’s Dave at Renegade Insurance. Your ' + P.lob + ' expires on ' + dshort(P.rd) + '.”\n2. Explain: ' + why2 + ', to ' + money(np2) + '.\n3. “I’m checking other insurers so you have options.”\n4. Ask about changes: staff, revenue, claims.\n5. Agree a time to go through the options.',
    text: 'Hi ' + pf + ', it’s Dave at Renegade Insurance. Your ' + P.lob + ' expires on ' + dshort(P.rd) + ' and ' + why2 + '. I’m checking other insurers for you. Can I call this week?',
    email: 'Subject: Your ' + P.lob + ' renewal, ' + dshort(P.rd) + '\n\nHi ' + pf + ',\n\nYour policy with ' + P.car + ' renews on ' + dshort(P.rd) + ' at ' + money(np2) + ' (' + incPct + ').\n\nI’m checking other insurers so you have options before you decide. Could we talk this week?\n\nDave, Renegade Insurance',
  };
  const draftKey = P.id + ':r:' + rch;
  const draft = s.draft[draftKey] ?? rm[rch];
  const sendLabel = rch === 'call' ? 'I called ' + pf + ' — log it' : rch === 'email' ? 'Send email to ' + pf : 'Send text to ' + pf;

  const alts = marketsFor(P.bt, P.st, 0, null).filter((m) => m.m !== incM && m.e.s !== 'ineligible');
  let rs = s.rsel[P.id];
  if (!rs) { rs = {}; alts.filter((m) => m.e.s === 'eligible').slice(0, 3).forEach((m) => { rs![m.m] = true; }); }
  const rsl = alts.filter((m) => rs![m.m]);
  const sent = s.rsent[P.id];

  const fac = [0.88, 0.93, 0.97, 1.02, 1.05];
  const rq = (sent || []).slice(0, 2).map((m, i) => ({ m, p: Math.round(np2 * fac[(hash(P.id) + 2 * i) % 5]) }));
  const nWait = Math.max(0, (sent || []).length - 2);
  const nver = rq.filter((x) => s.rver[P.id + x.m]);
  const canShare = nver.length > 0 && !!s.rack[P.id] && !s.rshare[P.id];
  const outs = ['Renewed with ' + P.car, ...(s.rshare[P.id] || []).map((m) => 'Moved to ' + DATA.mn[m]), 'Lost to another agency'];
  const out = s.rout[P.id];

  const remarket = () => confirm({
    title: `Ask ${rsl.length} other insurer${rsl.length > 1 ? 's' : ''} for a price?`,
    body: <div className="stack gap8"><span>The assistant will send {P.co}’s details to:</span><ul>{rsl.map((m) => <li key={m.m}>{m.name}</li>)}</ul></div>,
    yes: 'Yes, send to ' + rsl.length,
    onYes: () => { put('rsent', P.id, rsl.map((m) => m.m)); toast('Sent to ' + rsl.length + ' insurers.'); },
  });
  const shareIt = () => confirm({
    title: 'Share these options with ' + pf + '?',
    body: <ul>{nver.map((x) => <li key={x.m}>{DATA.mn[x.m]} · {money(x.p)}</li>)}<li>{P.car} renewal · {money(np2)}</li></ul>,
    yes: 'Yes, share with ' + pf,
    onYes: () => { put('rshare', P.id, nver.map((x) => x.m)); toast('Options shared with ' + pf + '.'); },
  });

  return (
    <div className="page detail">
      <BackLink to="/renewals" label="Renewals" />
      <div className="stack gap8">
        <h1 className="h1">{P.ct}</h1>
        <span className="lid" style={{ fontSize: 22 }}>Policy {P.id}</span>
        <span className="biz">Business: {P.co}</span>
        <Pill kind={f.kind} icon={f.icon} className="self-start">{f.t}</Pill>
        <span className="muted">{P.bt} · {P.st} · {P.lob}{P.polno ? ' · policy number ' + P.polno : ''}</span>
      </div>
      <div className="grid2">
        <div className="card" style={{ padding: 14, gap: 2 }}><span className="muted">Renews</span><span style={{ fontSize: 20, fontWeight: 800 }}>{dshort(P.rd)}</span><span>{P.isNew ? 'in 1 year' : P.dtr + ' days left'}</span></div>
        <div className="card" style={{ padding: 14, gap: 2 }}><span className="muted">New price</span><span style={{ fontSize: 20, fontWeight: 800 }}>{money(np2)}</span><span>{incPct} from {money(P.prem)}</span></div>
      </div>
      <NextBox a={P.v.att} />
      {P.v.risk.length > 0 && !P.v.att && (
        <div className="box amber">
          <span className="row start" style={{ fontWeight: 700, color: 'var(--amber)' }}><Icon name="alert" />Why this customer might leave</span>
          {P.v.risk.map((r) => <span key={r}>• {r}</span>)}
        </div>
      )}
      {P.v.att && P.v.risk.length > 1 && <More plain title="Other warning signs">{P.v.risk.slice(1).map((r) => <span key={r}>• {r}</span>)}</More>}
      {P.v.risk.length === 0 && !P.isNew && <div className="box green"><span className="row start"><Icon name="check" />No warning signs. The assistant checks again 90 days before renewal.</span></div>}
      {P.isNew && <div className="box green"><span className="row start"><Icon name="check" />New policy, started today. Nothing to do until next year.</span></div>}

      {!P.isNew && (
        <>
          <Step n={1} title={`Talk to ${pf}`} state={s.rmsg[P.id] ? 'done' : 'now'}>
            {!s.rmsg[P.id] && (
              <div className="card">
                <Seg label="How to contact" value={rch} onPick={(k) => put('rchan', P.id, k as Chan)} options={[{ key: 'call', label: 'Call' }, { key: 'text', label: 'Text' }, { key: 'email', label: 'Email' }]} />
                <label className="field">Drafted by the assistant. Change anything you like.
                  <textarea className="draft" value={draft} onChange={(e) => put('draft', draftKey, e.target.value)} rows={rch === 'text' ? 5 : 9} />
                </label>
                {s.draft[draftKey] !== undefined && s.draft[draftKey] !== rm[rch] && <button className="link" onClick={() => unset('draft', draftKey)}>Go back to the original draft</button>}
                <button className="btn" onClick={() => { put('rmsg', P.id, rch); toast(rch === 'call' ? 'Call logged.' : 'Message sent to ' + pf + '.', () => unset('rmsg', P.id)); }}>{sendLabel}</button>
              </div>
            )}
            {s.rmsg[P.id] && <DoneLine onUndo={() => unset('rmsg', P.id)}>{s.rmsg[P.id] === 'call' ? 'Call logged' : 'Message sent'} by you today.</DoneLine>}
          </Step>

          <Step n={2} title="Ask other insurers for a price" state={sent ? 'done' : 'now'}>
            {!sent && (
              <>
                <div className="card">
                  <span><b>{rsl.length} insurer{rsl.length === 1 ? '' : 's'} chosen</b> out of {alts.length} that take {P.bt.toLowerCase()} in {P.st}.</span>
                  <Help>
                    <span>We use the same insurer rules as for new business. The renewal record has no sales figure, so size isn’t checked.</span>
                  </Help>
                </div>
                <More title={`See or change the ${alts.length} insurers`}>
                  {alts.map((m) => {
                    const on = !!rs![m.m];
                    return (
                      <MarketCard key={m.m} m={m} bt={P.bt} on={on}>
                        <button className="opt" aria-pressed={on} onClick={() => put('rsel', P.id, { ...rs, [m.m]: !on })}><Tick on={on} />{on ? 'Chosen' : 'Choose this insurer'}</button>
                      </MarketCard>
                    );
                  })}
                </More>
                {alts.length === 0 && <div className="box red"><span>No other insurer is eligible under recorded rules. Ask a wholesaler.</span></div>}
                <button className="btn" disabled={rsl.length === 0} onClick={remarket}>Ask {rsl.length} insurer{rsl.length === 1 ? '' : 's'} for a price…</button>
              </>
            )}
            {sent && <DoneLine>Sent to {sent.length} insurers today.</DoneLine>}
          </Step>

          <Step n={3} title="Check the prices that came back" state={!sent ? 'later' : nver.length ? 'done' : 'now'}>
            {sent && (
              <>
                <span className="small" style={{ color: 'var(--amber)' }}>Example quotes for the prototype; amounts are made up.</span>
                <div className="card" style={{ background: '#F7F5F1' }}><span>Current insurer: <b>{money(np2)}</b> a year</span></div>
                {rq.map((x) => {
                  const vv = !!s.rver[P.id + x.m];
                  return (
                    <div key={x.m} className="card">
                      <span className="row"><span style={{ fontSize: 24, fontWeight: 800 }}>{money(x.p)}</span><Pill kind={vv ? 'green' : 'amber'}>{vv ? 'Checked by you' : 'Not yet checked'}</Pill></span>
                      <span>From <b>{DATA.mn[x.m]}</b> · {x.p < np2 ? money(np2 - x.p) + ' cheaper' : money(x.p - np2) + ' dearer'} than renewing</span>
                      {!vv && <button className="btn" onClick={() => { put('rver', P.id + x.m); toast('Quote marked as checked.', () => unset('rver', P.id + x.m)); }}>I’ve checked the cover matches</button>}
                      {vv && !s.rshare[P.id] && <button className="link" onClick={() => unset('rver', P.id + x.m)}>Undo check</button>}
                    </div>
                  );
                })}
                {nWait > 0 && <span className="muted">{nWait} more waiting for insurer response.</span>}
              </>
            )}
          </Step>

          <Step n={4} title={`Share the options with ${pf}`} state={s.rshare[P.id] ? 'done' : nver.length ? 'now' : 'later'}>
            {nver.length > 0 && !s.rshare[P.id] && (
              <div className="card strong">
                <span className="row start" style={{ fontWeight: 700 }}><Icon name="lock" />Only you, as the licensed producer, can do this</span>
                <label className="check"><input type="checkbox" checked={!!s.rack[P.id]} onChange={() => put('rack', P.id, !s.rack[P.id])} /><span>I’ve checked the cover matches the current policy and approve sharing these options.</span></label>
                <button className="btn" disabled={!canShare} onClick={shareIt}>Share options with {pf}…</button>
              </div>
            )}
            {s.rshare[P.id] && <DoneLine>Options shared with {pf}.</DoneLine>}
          </Step>

          <Step n={5} title={`Record ${pf}’s decision`} state={out ? 'done' : s.rshare[P.id] ? 'now' : 'later'}>
            {s.rshare[P.id] && !out && <div className="stack gap12">{outs.map((o) => <button key={o} className="btn-o" onClick={() => { put('rout', P.id, o); toast('Decision recorded.', () => unset('rout', P.id)); }}>{o}</button>)}</div>}
            {out && <DoneLine onUndo={() => unset('rout', P.id)}>{out}. We use outcomes to check the warning signs are right.</DoneLine>}
          </Step>
        </>
      )}

      <More title="Current insurer and its rules">
        <span>Current insurer: <b>{P.car}</b></span>
        <span className="pill wrap self-start" style={{ background: it.tbg, color: it.tfg }}>{incTxt}</span>
        <span className="small muted">Customer for {P.yrs} years · {P.pol} {P.pol === 1 ? 'policy' : 'policies'} with us · {P.cl} claims in 12 months</span>
      </More>
      <More title="Contact history">
        {hist.length === 0 && <span className="muted">No contact yet.</span>}
        {hist.map((h) => <span key={h}>• {h}</span>)}
        {P.v.risk.length > 0 && <span className="small muted">Warning signs are based on this year’s 1,007 renewals in the data pack.</span>}
      </More>
    </div>
  );
}
