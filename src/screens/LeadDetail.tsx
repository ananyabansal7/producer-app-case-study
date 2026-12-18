import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { C, dday, firstName, money } from '../logic/rules';
import type { Chan } from '../logic/views';
import type { Sub } from '../logic/data';
import { BackLink, DoneLine, ELIG, Help, Icon, More, NextBox, Pill, Seg, Step, Tick } from '../components/ui';
import MarketCard from '../components/MarketCard';

export function askListFor(crit: string[], left: string[]): string[] {
  return (crit.length ? crit : left).slice(0, 3);
}

const AI_SRC: Record<string, string> = {
  'Years in business': 'state business registry', 'Square footage': 'county property records', 'Employee count': 'the lead form',
  'Building age': 'county property records', 'Business address': 'the lead form', 'Hours of operation': 'the company website',
  Website: 'a web search for the business name', 'Operations description': 'the company website', 'Mailing address': 'state business registry',
  'Contact phone': 'the lead form', Ownership: 'state business registry',
};

export default function LeadDetail() {
  const { id = '' } = useParams();
  const { d, s, put, unset, confirm, toast } = useStore();
  const nav = useNavigate();
  const L = d.newLeads.concat(d.subLeads).find((l) => l.id === id);
  if (!L) return <Navigate to="/leads" replace />;

  const v = L.v, first = firstName(L.ct), ch: Chan = s.chan[L.id] || 'text';
  const aiVal = (f: string): string => f === 'Years in business' ? L.yrs + (L.yrs === 1 ? ' year' : ' years') : f === 'Employee count' ? L.emp + ' staff' : '';
  let sel = s.sel[L.id];
  if (!sel) { sel = {}; v.mk.filter((m) => m.e.s === 'eligible').slice(0, 4).forEach((m) => { sel![m.m] = true; }); }
  const subM: Record<string, Sub> = {};
  if (L.sub) L.subs.forEach((x) => { subM[x.m] = x; });

  const canFill = !s.filled[L.id] && v.aiF.length > 0 && !L.sub;
  const anyMissing = v.crit.length + v.left.length > 0;
  const asked = s.asked[L.id];
  const askList = askListFor(v.crit, v.left).join(', ').toLowerCase();
  const msgs: Record<Chan, string> = {
    text: 'Hi ' + first + ', it’s Dave at Renegade Insurance. To get ' + L.co + ' quotes from more insurers, I need: ' + askList + '. Reply here or tap the link to answer in 2 minutes.',
    email: 'Subject: A few details for your ' + L.co + ' quote\n\nHi ' + first + ',\n\nInsurers turn down applications with gaps. These details will get you more quotes: ' + askList + '.\n\nReply to this email or use the secure link. Happy to call if easier.\n\nDave, Renegade Insurance',
    call: 'Call script\n1. Thank ' + first + ' for the enquiry.\n2. “To get you more quotes, I need: ' + askList + '.”\n3. Offer to request loss runs from the current insurer.\n4. Agree when you’ll follow up.',
  };
  const draftKey = L.id + ':' + ch;
  const draft = s.draft[draftKey] ?? msgs[ch];
  const sendLabel = ch === 'call' ? 'I called ' + first + ' — log it' : ch === 'email' ? 'Send email to ' + first : 'Send text to ' + first;

  const elig = v.mk.filter((m) => m.e.s === 'eligible'), rev = v.mk.filter((m) => m.e.s === 'review'), inel = v.mk.filter((m) => m.e.s === 'ineligible');
  const chosen = v.mk.filter((m) => sel![m.m]);
  const chosenInel = chosen.filter((m) => m.e.s === 'ineligible');
  const canSend = chosen.length > 0 && !L.sub;
  const pct = v.intake + '%', barc = v.intake < 70 ? '#B42318' : C.navy;
  const other = v.left.filter((f) => v.crit.indexOf(f) < 0);

  const card = (m: (typeof v.mk)[number]) => {
    const on = !!sel![m.m], sx = subM[m.m], conf = s.conf[L.id + m.m];
    const subTxt = sx ? 'Sent ' + dday(sx.sd) + ' · ' + (sx.s === 'quoted' ? 'quote received' : sx.s === 'declined' ? 'said no' : sx.s === 'none' ? 'no reply' : 'waiting for insurer response') : '';
    return (
      <MarketCard key={m.m} m={m} bt={L.bt} on={on}>
        {sx && <span style={{ fontWeight: 700, color: 'var(--navy)' }}>{subTxt}</span>}
        {m.e.s === 'review' && !conf && <button className="btn-o amber" onClick={() => { put('conf', L.id + m.m); toast('Question sent to the rules team.', () => unset('conf', L.id + m.m)); }}>Ask the rules team to confirm</button>}
        {m.e.s === 'review' && conf && <DoneLine onUndo={() => unset('conf', L.id + m.m)}>Asked the rules team to confirm.</DoneLine>}
        {!sx && !L.sub && m.e.s === 'ineligible' && <span className="small" style={{ color: 'var(--red)', fontWeight: 600 }}>The recorded rules say no. Choose anyway only if you know something the rules don’t; the insurer may decline.</span>}
        {!sx && !L.sub && (
          <button className="opt" aria-pressed={on} onClick={() => put('sel', L.id, { ...sel, [m.m]: !on })}>
            <Tick on={on} />{on ? 'Chosen for this application' : m.e.s === 'eligible' ? 'Choose this insurer' : 'Choose anyway'}
          </button>
        )}
      </MarketCard>
    );
  };

  const submit = () => confirm({
    title: `Submit to ${chosen.length} insurer${chosen.length > 1 ? 's' : ''}?`,
    body: (
      <div className="stack gap8">
        <span>The assistant will send {L.ct}’s application (business: {L.co}) to:</span>
        <ul>{chosen.map((m) => <li key={m.m}>{m.name}</li>)}</ul>
        {chosenInel.length > 0 && <span style={{ color: 'var(--red)', fontWeight: 600 }}>You chose {chosenInel.map((m) => m.name).join(', ')} anyway, although the recorded rules say no.</span>}
        {v.crit.length > 0 && <span style={{ color: 'var(--amber)', fontWeight: 600 }}>Still missing: {v.crit.join(', ').toLowerCase()}. Some insurers may say no without it.</span>}
      </div>
    ),
    yes: `Yes, submit to ${chosen.length}`,
    onYes: () => {
      put('sent', L.id, chosen.map((m) => m.m));
      nav('/quotes/' + L.id);
      toast(`Submitted to ${chosen.length} insurers.`, () => { unset('sent', L.id); nav('/leads/' + L.id); });
    },
  });

  return (
    <div className="page detail">
      <BackLink to="/leads" label="Leads" />
      <div className="stack gap8">
        <h1 className="h1">{L.ct}</h1>
        <span className="lid" style={{ fontSize: 22 }}>Lead {L.id}</span>
        <span className="biz">Business: {L.co}</span>
        <Pill kind={L.sub ? 'navy' : v.att ? 'red' : 'green'} className="self-start">{L.sub ? 'Submitted' : v.att ? 'Needs you' : 'Ready to submit'}</Pill>
        <span className="muted">{L.bt} · {L.st} · {money(L.rev)} sales · {L.emp} staff · {L.yrs} {L.yrs === 1 ? "year" : "years"} in business</span>
      </div>

      {L.sub
        ? <Link to={'/quotes/' + L.id} className="btn">See replies from {L.subs.length} insurers <Icon name="arrow" /></Link>
        : <NextBox a={v.att} okText="All must-have details are in. Choose insurers and submit." />}

      <Step n={1} title="Complete the application" state={v.crit.length === 0 ? 'done' : 'now'}>
        <div className="card">
          <span className="row"><span style={{ fontSize: 20, fontWeight: 700, color: barc }}>{pct} complete</span><span className="muted">{25 - v.left.length} of 25 details</span></span>
          <div className="bar"><span style={{ width: pct, background: barc }} /></div>
          {v.crit.length > 0 ? (
            <div className="stack gap8">
              <b>Must-have details missing:</b>
              {v.crit.map((f) => <Pill key={f} kind="red" className="self-start">{f}</Pill>)}
            </div>
          ) : <span className="row start" style={{ color: 'var(--green)', fontWeight: 600 }}><Icon name="check" />All must-have details are in</span>}
          {canFill && (
            <div className="ai-box">
              <span className="row start" style={{ fontWeight: 700, alignItems: 'flex-start' }}><span className="ai-tag">AI</span>The assistant can fill {v.aiF.length} details</span>
              <ul className="ai-list">
                {v.aiF.map((f) => <li key={f}><b>{f}</b><span className="small muted">from {AI_SRC[f] || 'public records'}</span></li>)}
              </ul>
              <button className="btn" onClick={() => { put('filled', L.id); toast(`Assistant filled ${v.aiF.length} details. Check them below.`, () => put('filled', L.id, false)); }}>Fill these {v.aiF.length} details for me</button>
              <span className="small muted">You can check or undo each one afterwards.</span>
            </div>
          )}
          {!!s.filled[L.id] && v.aiF.length > 0 && (
            <div className="ai-box done">
              <span className="row start" style={{ fontWeight: 700, alignItems: 'flex-start' }}><span className="ai-tag">AI</span>Filled by the assistant · check before submitting</span>
              <ul className="ai-list">
                {v.aiF.map((f) => <li key={f}><span className="row start" style={{ gap: 6 }}><Icon name="check" color="var(--green)" size={20} /><span><b>{f}</b>{aiVal(f) ? ': ' + aiVal(f) : ''}</span></span><span className="small muted">Source: {AI_SRC[f] || 'public records'} · filled today</span></li>)}
              </ul>
              <button className="btn-o" onClick={() => { put('filled', L.id, false); toast('Assistant’s details removed.'); }}><Icon name="undo" />Undo all {v.aiF.length}</button>
            </div>
          )}
          {other.length > 0 && <More plain title={`See ${other.length} other missing details`}><span>{other.join(' · ')}</span></More>}
          <Help>
            <span><b>Must-have details</b> are the ones the possible insurers need before they will quote.</span>
            <span>The percentage is how many of the 25 standard details we have.</span>
          </Help>
        </div>
      </Step>

      {!L.sub && anyMissing && (
        <Step n={2} title={`Ask ${first} for missing details`} state={asked ? 'done' : 'now'}>
          {!asked && (
            <div className="card">
              <Seg label="How to contact" value={ch} onPick={(k) => put('chan', L.id, k as Chan)} options={[{ key: 'text', label: 'Text' }, { key: 'email', label: 'Email' }, { key: 'call', label: 'Call' }]} />
              <label className="field">Drafted by the assistant. Change anything you like.
                <textarea className="draft" value={draft} onChange={(e) => put('draft', draftKey, e.target.value)} rows={ch === 'text' ? 5 : 9} />
              </label>
              {s.draft[draftKey] !== undefined && s.draft[draftKey] !== msgs[ch] && <button className="link" onClick={() => unset('draft', draftKey)}>Go back to the original draft</button>}
              <button className="btn" onClick={() => { put('asked', L.id, ch); toast(ch === 'call' ? 'Call logged.' : 'Message sent to ' + first + '.', () => unset('asked', L.id)); }}>{sendLabel}</button>
            </div>
          )}
          {asked && (
            <>
              <DoneLine onUndo={() => unset('asked', L.id)}>{asked === 'call' ? 'Call logged by you.' : 'Sent by you. Answers fill the application as they arrive.'}</DoneLine>
              {s.custDone[L.id] && <span className="row start" style={{ fontWeight: 600 }}><Icon name="check" color="var(--green)" />{first} sent the answers back.</span>}
              <Link to={'/customer/' + L.id} className="btn-o">See what {first} sees</Link>
            </>
          )}
        </Step>
      )}

      <Step n={!L.sub && anyMissing ? 3 : 2} title={L.sub ? 'Insurers' : 'Choose insurers and submit'} state={L.sub ? 'done' : 'now'}>
        <div className="card">
          <span className="row start" style={{ alignItems: 'flex-start' }}><Icon name="check" color="var(--green)" /><span><b>{elig.length}</b> eligible under recorded rules</span></span>
          <span className="row start" style={{ alignItems: 'flex-start' }}><Icon name="alert" color="var(--amber)" /><span><b>{rev.length}</b> need confirmation</span></span>
          <span className="row start" style={{ alignItems: 'flex-start' }}><Icon name="x" color="var(--red)" /><span><b>{inel.length}</b> ineligible under recorded rules</span></span>
          {!L.sub && <span style={{ fontWeight: 700 }}>{chosen.length} chosen for this application{chosenInel.length ? ` (${chosenInel.length} chosen anyway)` : ''}</span>}
          <Help>
            <span>We check each insurer’s written rules: the type of business, the state and the size.</span>
            <span><b>{ELIG.eligible.label}</b>: the rules say yes. <b>{ELIG.review.label}</b>: the rule is old or informal, so ask first. <b>{ELIG.ineligible.label}</b>: the rules say no.</span>
            <span>Tap “Why? See the source” on any insurer to read the email or guide the rule came from.</span>
          </Help>
        </div>
        {elig.length > 0 && <More title={`See the ${elig.length} eligible insurers`}>{elig.map(card)}</More>}
        {rev.length > 0 && <More title={`See ${rev.length} that need confirmation`}>{rev.map(card)}</More>}
        {inel.length > 0 && (
          <More title={`See ${inel.length} ineligible insurers`}>
            {inel.map(card)}
          </More>
        )}
        {elig.length + rev.length === 0 && <div className="box red"><span>No insurer is eligible under recorded rules. A colleague will place this by hand; it is never dropped.</span></div>}
        {canSend && <button className="btn" onClick={submit}>Submit to {chosen.length} insurer{chosen.length > 1 ? 's' : ''}…</button>}
        {!L.sub && chosen.length === 0 && <span className="muted">Open the insurer list and choose at least one.</span>}
      </Step>
    </div>
  );
}
