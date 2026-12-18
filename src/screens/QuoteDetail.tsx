import { Link, Navigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { addDays, bdays, dday, elig, ev, firstName, marketsFor, money, tag, type TagKind } from '../logic/rules';
import { AttBox, BackLink, Lock, Pill, Tick } from '../components/ui';
import { quoteCounts } from './QuoteList';
import { SIM_REPLIES } from '../logic/views';

export default function QuoteDetail() {
  const { id = '' } = useParams();
  const { d, s, put } = useStore();
  const Q = d.quotes.find((q) => q.id === id);
  if (!Q) return <Navigate to="/quotes" replace />;

  const v2 = Q.v, qf1 = firstName(Q.ct), isOpen = v2.stage === 'open';
  const stageKind: TagKind = v2.stage === 'bound' ? 'green' : v2.stage === 'lost' ? 'grey' : 'navy';
  const lost = Q.lr || (v2.nq === 0 ? 'No market quoted' : 'Customer did not go ahead');

  const subs = Q.subs.map((x) => {
    const k = Q.id + x.m, bd = bdays(x.sd), ver = !!s.verified[k], fol = s.follow[k];
    let st: string, kind: TagKind;
    const hist: string[] = [dday(x.sd) + ' · submitted by producer'];
    if (x.el >= 3 && (x.s === 'wait' || x.s === 'none' || (x.d && x.d > 3))) hist.push(dday(addDays(x.sd, 3)) + ' · follow-up sent by the assistant');
    if (x.s === 'quoted') { hist.push(dday(addDays(x.sd, x.d as number)) + ' · quote received ' + money(x.p as number)); st = ver ? 'Quote verified · ' + money(x.p as number) : 'Quote received · verification pending'; kind = ver ? 'green' : 'amber'; }
    else if (x.s === 'declined') { hist.push(dday(addDays(x.sd, x.d as number)) + ' · declined'); st = 'Declined · reason not recorded'; kind = 'grey'; }
    else if (x.s === 'none') { st = 'No response after 10 days'; kind = 'grey'; }
    else { st = bd >= 3 && !fol ? 'Awaiting response · follow-up due' : 'Awaiting response · ' + bd + ' business days'; kind = bd >= 5 && !fol ? 'red' : 'navy'; }
    if (fol) hist.push('Today · follow-up sent by you');
    if (ver) hist.push('Today · verified by you');
    const e = elig(x.m, Q.bt, Q.st, Q.rev);
    const ap = 'Appetite: ' + (e.s === 'eligible' ? 'eligible' : e.s === 'review' ? 'needs review' : 'ineligible') + ' · ' + ev(e.src).line;
    return { x, k, st, kind, hist, ap, canFol: isOpen && x.s === 'wait' && bd >= 3 && !fol, canVer: isOpen && x.s === 'quoted' && !ver };
  });

  const subbed: Record<string, 1> = {};
  Q.subs.forEach((x) => { subbed[x.m] = 1; });
  const ready = isOpen ? marketsFor(Q.bt, Q.st, Q.rev, null).filter((m) => m.e.s === 'eligible' && !subbed[m.m]) : [];

  const ver = Q.subs.filter((x) => x.s === 'quoted' && s.verified[Q.id + x.m]).sort((a, b) => (a.p as number) - (b.p as number));
  const shr = s.share[Q.id] || {};
  const nShr = ver.filter((x) => shr[x.m]);
  const shared = s.shared[Q.id];
  const cmp = ver.length > 1
    ? 'Lowest verified: ' + DATA.mn[ver[0].m] + ' at ' + money(ver[0].p as number) + '. Check that limits and exclusions match before you recommend one.'
    : 'One verified quote so far. You can share it now or wait for pending markets.';
  const canShare = nShr.length > 0 && !!s.shareAck[Q.id] && !shared;
  const dec = s.decision[Q.id];
  const accepted = !!dec && dec !== 'none' && !s.bound[Q.id];
  const accName = dec && dec !== 'none' ? DATA.mn[dec] : '';
  const canBind = !!s.bindAck[Q.id] && !!(s.polno[Q.id] || '').trim();

  return (
    <div className="page detail">
      <BackLink to="/quotes" label="Quotes" />
      <div className="stack gap4">
        <div className="row top"><h1 className="h1 detail">{Q.co}</h1><Pill kind={stageKind} lg className="" >{v2.stage === 'bound' ? 'Bound' : v2.stage === 'lost' ? 'Lost' : 'Open'}</Pill></div>
        <p className="p" style={{ fontSize: 16, color: 'var(--ink2)' }}>{Q.ct} · {Q.bt} · {Q.st} · {money(Q.rev)} sales</p>
        <p className="p small muted">Lead {Q.id} · {Q.src} · producer {Q.pr}</p>
        <p className="p" style={{ fontSize: 16, fontWeight: 700 }}>{quoteCounts(Q)}</p>
        <Link to={'/leads/' + Q.id} className="link">Open lead record ›</Link>
      </div>
      <AttBox a={v2.att} />
      {v2.stage === 'lost' && <p className="note" style={{ background: '#EEECE8' }}>Lost: {lost}</p>}

      <span className="eyebrow">Market by market</span>
      {subs.map((o) => {
        const t = tag(o.kind);
        return (
          <div key={o.k} className="card" style={{ padding: '12px 14px' }}>
            <div className="row"><span style={{ fontSize: 16, fontWeight: 700 }}>{DATA.mn[o.x.m]}</span><span style={{ fontSize: 16, fontWeight: 700 }}>{o.x.s === 'quoted' ? money(o.x.p as number) : ''}</span></div>
            <span className="pill self-start" style={{ background: t.tbg, color: t.tfg, fontSize: 13, padding: '3px 9px' }}>{o.st}</span>
            {o.hist.map((h) => <span key={h} className="tiny muted">• {h}</span>)}
            <span className="tiny muted">{o.ap}</span>
            {o.canVer && <button className="btn sm" onClick={() => put('verified', o.k)}>Verify quote: premium, limits, exclusions</button>}
            {o.canFol && <button className="btn-o" onClick={() => put('follow', o.k)}>Send follow-up to underwriter</button>}
          </div>
        );
      })}
      {Q.isNew && isOpen && !s.simq[Q.id] && v2.nq === 0 && (
        <div className="box" style={{ background: 'var(--amberbg)', gap: 8 }}>
          <span className="small" style={{ color: 'var(--amber)' }}><b>Prototype shortcut.</b> Markets usually reply within 5 business days. Skip ahead to see {Math.min(SIM_REPLIES, Q.subs.length)} example replies.</span>
          <button className="btn-o amber" onClick={() => put('simq', Q.id)}>Simulate market replies</button>
        </div>
      )}
      {Q.isNew && !!s.simq[Q.id] && <span className="tiny" style={{ color: 'var(--amber)', background: 'var(--amberbg)', borderRadius: 8, padding: '6px 10px' }}>Example quotes for the prototype; amounts are illustrative.</span>}
      {ready.map((m) => (
        <div key={m.m} className="card dashed">
          <div className="row"><span style={{ fontSize: 16, fontWeight: 700 }}>{m.name}</span><Pill kind="grey">Ready to submit · not selected</Pill></div>
          <span className="tiny muted">Eligible: {m.e.reason}</span>
          <button className="btn-o" onClick={() => put('extra', Q.id, [...(s.extra[Q.id] || []), m.m])}>Submit to this market</button>
        </div>
      ))}

      {isOpen && ver.length > 0 && (
        <>
          <div className="box tan">
            <span className="pill self-start" style={{ background: '#fff', color: 'var(--tant)', fontSize: 13, padding: '3px 9px' }}>Assistant · comparison, not coverage advice</span>
            <span style={{ fontSize: 15 }}>{cmp}</span>
          </div>
          <div className="card strong">
            <div className="row" style={{ justifyContent: 'flex-start' }}><Lock /><h2 className="h2" style={{ margin: 0, fontSize: 17 }}>Licensed producer only</h2></div>
            <span className="small muted">Dave Miller · licence on file. The assistant can’t take these steps.</span>
            <span style={{ fontSize: 15, fontWeight: 700 }}>1 · Share verified quotes with {qf1}</span>
            {ver.map((x) => {
              const on = !!shr[x.m];
              return (
                <button key={x.m} className={'opt' + (on ? ' on' : '')} aria-pressed={on} disabled={!!shared}
                  onClick={() => { if (shared) return; put('share', Q.id, { ...shr, [x.m]: !on }); }}>
                  <Tick on={on} />{DATA.mn[x.m]} · {money(x.p as number)}
                </button>
              );
            })}
            {!shared && (
              <>
                <label className="check"><input type="checkbox" checked={!!s.shareAck[Q.id]} onChange={() => put('shareAck', Q.id, !s.shareAck[Q.id])} /><span>I’ve reviewed these quotes and approve sharing them with {qf1}.</span></label>
                {canShare && <button className="btn" onClick={() => put('shared', Q.id, nShr.map((x) => x.m))}>Share with {qf1}</button>}
                {!(nShr.length > 0 && s.shareAck[Q.id]) && <span className="tiny muted">Pick at least one verified quote and tick the box.</span>}
              </>
            )}
            {shared && (
              <>
                <p role="status" className="status-ok">Shared by you with {qf1}: {shared.map((m) => DATA.mn[m]).join(', ')}</p>
                <span style={{ fontSize: 15, fontWeight: 700 }}>2 · Record {qf1}’s decision</span>
                {!dec && (
                  <>
                    {shared.map((m) => <button key={m} className="btn-o lg" onClick={() => put('decision', Q.id, m)}>{qf1} accepted {DATA.mn[m]}</button>)}
                    <button className="link muted" onClick={() => put('decision', Q.id, 'none')}>Customer declined all</button>
                  </>
                )}
                {dec === 'none' && <span className="small muted">Recorded: customer declined. Reason will be asked for the lost-lead report.</span>}
                {accepted && (
                  <>
                    <span className="small">Accepted: <b>{accName}</b>. Accepting is not binding.</span>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>3 · Record the bind</span>
                    <label className="field">Policy number from {accName}
                      <input value={s.polno[Q.id] || ''} onChange={(e) => put('polno', Q.id, e.target.value)} placeholder="e.g. KC-2026-118734" />
                    </label>
                    <label className="check"><input type="checkbox" checked={!!s.bindAck[Q.id]} onChange={() => put('bindAck', Q.id, !s.bindAck[Q.id])} /><span>I’m the licensed producer and {accName} has confirmed this policy is bound.</span></label>
                    {canBind && <button className="btn green" onClick={() => put('bound', Q.id)}>Record bind and create renewal</button>}
                    {!canBind && <span className="tiny muted">Enter the policy number and tick the box.</span>}
                  </>
                )}
              </>
            )}
          </div>
        </>
      )}
      {!!s.bound[Q.id] && (
        <div role="status" className="box green" style={{ padding: 14, gap: 6, borderRadius: 14 }}>
          <span style={{ fontSize: 17, fontWeight: 700 }}>Bind recorded · {s.polno[Q.id] || ''}</span>
          <span className="small">Logged with your name, licence and time. A renewal record now exists.</span>
          <Link to={'/renewals/' + Q.id} className="btn-o greenline">Open renewal record ›</Link>
        </div>
      )}
      {v2.stage === 'bound' && !s.bound[Q.id] && <p className="note" style={{ background: 'var(--greenbg)', color: 'var(--green)' }}>Bound (bind event on record).</p>}
    </div>
  );
}
