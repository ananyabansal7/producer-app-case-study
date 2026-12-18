import { Link, Navigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { addDays, bdays, dday, elig, ev, firstName, marketsFor, money, type TagKind } from '../logic/rules';
import { SIM_REPLIES } from '../logic/views';
import { BackLink, DoneLine, ELIG, Help, Icon, More, NextBox, Pill, Step, Tick, type IconName } from '../components/ui';
import { quoteFlag } from './QuoteList';

export default function QuoteDetail() {
  const { id = '' } = useParams();
  const { d, s, put, unset, confirm, toast } = useStore();
  const Q = d.quotes.find((q) => q.id === id);
  if (!Q) return <Navigate to="/quotes" replace />;

  const v2 = Q.v, first = firstName(Q.ct), isOpen = v2.stage === 'open', f = quoteFlag(Q);
  const lost = Q.lr || (v2.nq === 0 ? 'No insurer quoted' : 'Customer did not go ahead');

  const subs = Q.subs.map((x) => {
    const k = Q.id + x.m, bd = bdays(x.sd), ver = !!s.verified[k], fol = s.follow[k];
    let st: string, kind: TagKind, icon: IconName;
    const hist: string[] = [dday(x.sd) + ' · sent by you'];
    if (x.el >= 3 && (x.s === 'wait' || x.s === 'none' || (x.d && x.d > 3))) hist.push(dday(addDays(x.sd, 3)) + ' · reminder sent by the assistant');
    if (x.s === 'quoted') { hist.push(dday(addDays(x.sd, x.d as number)) + ' · quote received ' + money(x.p as number)); st = ver ? 'Checked by you' : 'Not yet checked'; kind = ver ? 'green' : 'amber'; icon = ver ? 'check' : 'alert'; }
    else if (x.s === 'declined') { hist.push(dday(addDays(x.sd, x.d as number)) + ' · said no'); st = 'Said no · reason not given'; kind = 'grey'; icon = 'x'; }
    else if (x.s === 'none') { st = 'No reply after 10 days'; kind = 'grey'; icon = 'x'; }
    else { st = bd >= 3 && !fol ? 'Waiting for insurer response · reminder due' : 'Waiting for insurer response · ' + bd + ' business days'; kind = bd >= 5 && !fol ? 'red' : 'navy'; icon = 'clock'; }
    if (fol) hist.push('Today · reminder sent by you');
    if (ver) hist.push('Today · checked by you');
    const e = elig(x.m, Q.bt, Q.st, Q.rev);
    return { x, k, st, kind, icon, hist, e, ver, canFol: isOpen && x.s === 'wait' && bd >= 3 && !fol, fol: !!fol, canVer: isOpen && x.s === 'quoted' && !ver };
  });
  const quoted = subs.filter((o) => o.x.s === 'quoted');
  const reminders = subs.filter((o) => o.canFol || (o.fol && o.x.s === 'wait'));

  const subbed: Record<string, 1> = {};
  Q.subs.forEach((x) => { subbed[x.m] = 1; });
  const ready = isOpen ? marketsFor(Q.bt, Q.st, Q.rev, null).filter((m) => m.e.s === 'eligible' && !subbed[m.m]) : [];

  const ver = Q.subs.filter((x) => x.s === 'quoted' && s.verified[Q.id + x.m]).sort((a, b) => (a.p as number) - (b.p as number));
  const shr = s.share[Q.id] || {};
  const nShr = ver.filter((x) => shr[x.m]);
  const shared = s.shared[Q.id];
  const canShare = nShr.length > 0 && !!s.shareAck[Q.id] && !shared;
  const dec = s.decision[Q.id];
  const accepted = !!dec && dec !== 'none' && !s.bound[Q.id];
  const accName = dec && dec !== 'none' ? DATA.mn[dec] : '';
  const polno = s.polno[Q.id] || '';
  const canBind = !!s.bindAck[Q.id] && !!polno.trim();
  const cmp = ver.length > 1
    ? 'Lowest checked price: ' + DATA.mn[ver[0].m] + ' at ' + money(ver[0].p as number) + '. Make sure limits and exclusions match before you recommend one.'
    : 'One checked quote so far. You can share it now or wait for the others.';

  const shareIt = () => confirm({
    title: `Share ${nShr.length} quote${nShr.length > 1 ? 's' : ''} with ${first}?`,
    body: <div className="stack gap8"><ul>{nShr.map((x) => <li key={x.m}>{DATA.mn[x.m]} · {money(x.p as number)}</li>)}</ul><span>{first} will get them by email. This can’t be unsent.</span></div>,
    yes: 'Yes, share with ' + first,
    onYes: () => { put('shared', Q.id, nShr.map((x) => x.m)); toast('Shared with ' + first + '.'); },
  });
  const bindIt = () => confirm({
    title: 'Confirm the policy is in force?',
    body: <div className="stack gap8"><span><b>{accName}</b> · policy number <b>{polno}</b></span><span>This is recorded with your name, licence and the time, and creates the renewal record.</span></div>,
    yes: 'Yes, record the policy',
    onYes: () => { put('bound', Q.id); toast('Policy recorded. Renewal record created.'); },
  });

  const stepCheck = quoted.length === 0 ? 'later' : quoted.every((o) => o.ver) ? 'done' : 'now';

  return (
    <div className="page detail">
      <BackLink to="/quotes" label="Quotes" />
      <div className="stack gap8">
        <h1 className="h1">{Q.ct}</h1>
        <span className="lid" style={{ fontSize: 22 }}>Lead {Q.id}</span>
        <span className="biz">Business: {Q.co}</span>
        <Pill kind={f.kind} icon={f.icon} className="self-start">{f.t}</Pill>
        <span className="muted">{Q.bt} · {Q.st} · {money(Q.rev)} sales</span>
      </div>
      <div className="grid3">
        {[[v2.nq, 'quotes'], [v2.nw, 'waiting'], [v2.nd, 'said no']].map(([n, l]) => (
          <div key={l} className="card" style={{ padding: 12, gap: 0, alignItems: 'center' }}><span style={{ fontSize: 26, fontWeight: 800 }}>{n}</span><span className="muted">{l}</span></div>
        ))}
      </div>
      <NextBox a={v2.att} />
      {v2.stage === 'lost' && <div className="box grey"><span className="row start"><Icon name="x" /><b>Lost:</b>&nbsp;{lost}</span></div>}
      {v2.stage === 'bound' && !s.bound[Q.id] && <div className="box green"><span className="row start"><Icon name="check" />Policy confirmed (bind on record).</span></div>}

      {isOpen && (
        <>
          <Step n={1} title="Check the quotes" state={stepCheck}>
            {quoted.length === 0 && <span>No quotes yet. Insurers usually reply within 5 business days.</span>}
            {quoted.map((o) => (
              <div key={o.k} className="card">
                <span className="row"><span style={{ fontSize: 24, fontWeight: 800 }}>{money(o.x.p as number)}</span><Pill kind={o.kind} icon={o.icon}>{o.st}</Pill></span>
                <span>From <b>{DATA.mn[o.x.m]}</b> · a year</span>
                {o.canVer && <button className="btn" onClick={() => { put('verified', o.k); toast('Quote marked as checked.', () => unset('verified', o.k)); }}>I’ve checked price, limits and exclusions</button>}
                {o.ver && !shared && <button className="link" onClick={() => unset('verified', o.k)}>Undo check</button>}
              </div>
            ))}
            {reminders.map((o) => (
              <div key={o.k} className="card">
                <span className="row top"><b style={{ fontSize: 18 }}>{DATA.mn[o.x.m]}</b></span>
                <Pill kind={o.kind} icon={o.icon} wrap className="self-start">{o.st}</Pill>
                {o.canFol && <button className="btn-o" onClick={() => { put('follow', o.k); toast('Reminder sent to ' + DATA.mn[o.x.m] + '.', () => unset('follow', o.k)); }}>Send a reminder to the insurer</button>}
                {o.fol && <DoneLine onUndo={() => unset('follow', o.k)}>Reminder sent by you today.</DoneLine>}
              </div>
            ))}
            {Q.isNew && !s.simq[Q.id] && v2.nq === 0 && (
              <div className="box amber">
                <span style={{ color: 'var(--amber)' }}><b>Prototype shortcut.</b> Skip ahead and see {Math.min(SIM_REPLIES, Q.subs.length)} example replies.</span>
                <button className="btn-o amber" onClick={() => put('simq', Q.id)}>Show example replies</button>
              </div>
            )}
            {Q.isNew && !!s.simq[Q.id] && <span className="small" style={{ color: 'var(--amber)' }}>Example quotes for the prototype; amounts are made up.</span>}
            <Help>
              <span>A quote stays “not yet checked” until you compare the price, the limits and the exclusions with what {first} needs.</span>
              <span>Only checked quotes can be shared.</span>
            </Help>
          </Step>

          <Step n={2} title={`Share with ${first}`} state={shared ? 'done' : ver.length ? 'now' : 'later'}>
            {!ver.length && <span className="muted">Check at least one quote first.</span>}
            {ver.length > 0 && !shared && (
              <div className="card strong">
                <span className="row start" style={{ fontWeight: 700 }}><Icon name="lock" />Only you, as the licensed producer, can do this</span>
                <div className="box tan"><span className="small" style={{ fontWeight: 700, color: 'var(--tant)' }}>Assistant comparison, not advice</span><span>{cmp}</span></div>
                <b>Choose which quotes to share:</b>
                {ver.map((x) => {
                  const on = !!shr[x.m];
                  return <button key={x.m} className={'opt' + (on ? ' on' : '')} aria-pressed={on} onClick={() => put('share', Q.id, { ...shr, [x.m]: !on })}><Tick on={on} />{DATA.mn[x.m]} · {money(x.p as number)}</button>;
                })}
                <label className="check"><input type="checkbox" checked={!!s.shareAck[Q.id]} onChange={() => put('shareAck', Q.id, !s.shareAck[Q.id])} /><span>I’ve reviewed these quotes and approve sharing them with {first}.</span></label>
                <button className="btn" disabled={!canShare} onClick={shareIt}>Share with {first}…</button>
                {!canShare && <span className="small muted">Choose at least one quote and tick the box.</span>}
              </div>
            )}
            {shared && <DoneLine>Shared by you: {shared.map((m) => DATA.mn[m]).join(', ')}</DoneLine>}
          </Step>

          <Step n={3} title={`Record ${first}’s answer`} state={dec ? 'done' : shared ? 'now' : 'later'}>
            {shared && !dec && (
              <div className="stack gap12">
                {shared.map((m) => <button key={m} className="btn-o" onClick={() => { put('decision', Q.id, m); toast(first + ' said yes to ' + DATA.mn[m] + '.', () => unset('decision', Q.id)); }}>{first} said yes to {DATA.mn[m]}</button>)}
                <button className="btn-o" style={{ borderColor: 'var(--slate)', color: 'var(--slate)' }} onClick={() => { put('decision', Q.id, 'none'); toast('Recorded: ' + first + ' said no to all.', () => unset('decision', Q.id)); }}>{first} said no to all</button>
              </div>
            )}
            {dec === 'none' && <DoneLine onUndo={() => unset('decision', Q.id)}>{first} said no. We’ll ask why for the lost-lead report.</DoneLine>}
            {dec && dec !== 'none' && <DoneLine onUndo={!s.bound[Q.id] ? () => unset('decision', Q.id) : undefined}>{first} said yes to {accName}.</DoneLine>}
          </Step>

          <Step n={4} title="Record the policy number" state={accepted ? 'now' : 'later'}>
            {accepted && (
              <div className="card strong">
                <span className="row start" style={{ fontWeight: 700 }}><Icon name="lock" />Only you, as the licensed producer, can do this</span>
                <span>A customer saying yes doesn’t start cover. Cover starts when {accName} confirms and you record their policy number.</span>
                <label className="field">Policy number from {accName}
                  <input value={polno} onChange={(e) => put('polno', Q.id, e.target.value)} placeholder="e.g. KC-2026-118734" autoCapitalize="characters" />
                </label>
                <label className="check"><input type="checkbox" checked={!!s.bindAck[Q.id]} onChange={() => put('bindAck', Q.id, !s.bindAck[Q.id])} /><span>{accName} has confirmed this policy is in force.</span></label>
                <button className="btn green" disabled={!canBind} onClick={bindIt}>Record the policy…</button>
                {!canBind && <span className="small muted">Enter the policy number and tick the box.</span>}
              </div>
            )}
          </Step>
        </>
      )}

      {!!s.bound[Q.id] && (
        <div role="status" className="box green">
          <span className="row start" style={{ fontSize: 20, fontWeight: 700 }}><Icon name="check" />Policy recorded · {polno}</span>
          <span>Logged with your name, licence and the time. A renewal record now exists.</span>
          <Link to={'/renewals/' + Q.id} className="btn-o green">Open the renewal record</Link>
        </div>
      )}

      <More title="Full history, insurer by insurer">
        {subs.map((o) => (
          <div key={o.k} className="stack gap4" style={{ paddingBottom: 12, borderBottom: '1px solid #EEECE8' }}>
            <span className="row"><b>{DATA.mn[o.x.m]}</b>{o.x.s === 'quoted' && <b>{money(o.x.p as number)}</b>}</span>
            <Pill kind={o.kind} icon={o.icon} wrap className="self-start">{o.x.s === 'quoted' ? 'Quote · ' + o.st.toLowerCase() : o.st}</Pill>
            {o.hist.map((h) => <span key={h} className="small">• {h}</span>)}
            <span className="small muted">Rules: {ELIG[o.e.s].label.toLowerCase()} · {ev(o.e.src).line}</span>
          </div>
        ))}
      </More>
      {ready.length > 0 && (
        <More title={`Add another insurer (${ready.length} eligible)`}>
          {ready.map((m) => (
            <div key={m.m} className="stack gap8" style={{ paddingBottom: 12, borderBottom: '1px solid #EEECE8' }}>
              <b>{m.name}</b>
              <span className="small">{m.e.reason}</span>
              <button className="btn-o" onClick={() => confirm({
                title: 'Send the application to ' + m.name + '?', yes: 'Yes, send it',
                onYes: () => { put('extra', Q.id, [...(s.extra[Q.id] || []), m.m]); toast('Sent to ' + m.name + '.'); },
              })}>Send to {m.name}…</button>
            </div>
          ))}
        </More>
      )}
      <Link to={'/leads/' + Q.id} className="link">Open the lead record</Link>
    </div>
  );
}
