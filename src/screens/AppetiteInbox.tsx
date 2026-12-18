import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { ev, type TagKind } from '../logic/rules';
import { BackLink, DoneLine, Help, More, Pill } from '../components/ui';

// Appetite inbox (for the appetite owner). Copy from the earlier prototype board, restyled to the brand.
export const appetiteItems: {
  key: string; short: string; tag: string; kind: TagKind; title: string; lines: { b?: string; t: string }[]; note: string;
  yes: string; no: string; yesText: string; noText: string; src?: string; marketHint?: string;
}[] = [
  {
    key: 'meridian', short: 'New Meridian rule', tag: 'New rule', kind: 'navy', title: 'Meridian Wholesale',
    lines: [{ t: 'Email from Meridian’s marketing team · 9 Nov 2026' }, { b: 'Rule found:', t: 'contractors (most trades), auto repair, restaurants · FL, GA, NC, TX · up to $15M · send through their online form' }],
    note: 'Matches what they quote: 26 of 91 contractors.', src: 'A022',
    yes: 'Confirm the rule', no: 'Edit it first',
    yesText: 'Verified. Meridian now shows for contractor, auto repair and restaurant risks in its four states.',
    noText: 'Opened for editing. Nothing changes until you save.',
  },
  {
    key: 'granite', short: 'Granite conflict', tag: 'Rule and results disagree', kind: 'amber', title: 'Granite Mutual · contractors',
    lines: [{ b: 'Rule says yes:', t: 'June 2024 guide lists contractors.' }, { b: 'Outcomes say no:', t: 'quoted 2 of 98 contractors this year. Two producers said so in the team chat on 28 Oct.' }],
    note: 'Suggested: pause contractors until the underwriter confirms. The 2024 rule stays on file.', src: 'A016',
    yes: 'Pause contractors', no: 'Keep for now',
    yesText: 'Paused. Granite won’t be suggested for contractors, and a question went to its underwriter.',
    noText: 'Kept, marked low confidence. Producers will see the conflict on each pick.',
  },
  {
    key: 'ironclad', short: 'Ironclad re-check overdue', tag: 'Check overdue', kind: 'red', title: 'Ironclad Specialty',
    lines: [{ t: 'Rule comes from call notes on 9 Oct. Call notes are re-checked after 60 days (8 Dec). Roofing was never confirmed.' }],
    note: 'Still in use, marked overdue. Its quotes back it up: 34 of 86 contractors.', src: 'A020',
    yes: 'Ask Sam (underwriter)', no: 'Remind me in 2 weeks',
    yesText: 'Draft question ready for you to send to Sam.',
    noText: 'Snoozed to 29 Dec. Still shown as overdue on each pick.',
  },
];

export default function AppetiteInbox() {
  const { s, put, unset, d, toast } = useStore();
  const left = appetiteItems.filter((i) => !s.inbox[i.key]).length;

  // Producers' "Ask the rules team to confirm" taps from lead screens land here too.
  const requests: { key: string; market: string; lead: string; leadId: string }[] = [];
  Object.keys(s.conf).forEach((k) => {
    if (!s.conf[k]) return;
    const leadId = k.slice(0, -3), m = k.slice(-3);
    const l = d.newLeads.concat(d.subLeads).find((x) => x.id === leadId);
    if (l && DATA.mn[m]) requests.push({ key: k, market: DATA.mn[m], lead: l.co, leadId });
  });

  return (
    <div className="page detail">
      <BackLink to="/" label="Today" />
      <h1 className="h1">Insurer rules to confirm</h1>
      <p className="lead-text">{left ? `${left} need${left === 1 ? 's' : ''} a quick decision.` : 'All done. Nothing waiting.'}</p>
      <Help>
        <span>The assistant reads insurer guides, emails and notes, turns them into dated rules, and compares them with what each insurer actually quotes.</span>
        <span>When a rule is new, old or contradicted, it lands here for a person to decide.</span>
      </Help>

      {appetiteItems.map((i) => {
        const v = s.inbox[i.key];
        const E = ev(i.src);
        return (
          <div key={i.key} className="card">
            <Pill kind={i.kind} className="self-start">{i.tag}</Pill>
            <span className="co">{i.title}</span>
            {i.lines.map((ln, n) => <span key={n} className={n === 0 && !ln.b ? 'muted' : ''}>{ln.b && <b>{ln.b} </b>}{ln.t}</span>)}
            <span style={{ fontWeight: 600 }}>{i.note}</span>
            {E.line && <More plain title="See the source"><span className="small">{E.line}</span><span className="small italic">{E.x}</span></More>}
            {!v && (
              <div className="stack gap12">
                <button className="btn" onClick={() => { put('inbox', i.key, 'yes'); toast(i.yesText, () => unset('inbox', i.key)); }}>{i.yes}</button>
                <button className="btn-o" onClick={() => { put('inbox', i.key, 'edit'); toast(i.noText, () => unset('inbox', i.key)); }}>{i.no}</button>
              </div>
            )}
            {v && <DoneLine onUndo={() => unset('inbox', i.key)}>{v === 'yes' ? i.yesText : i.noText}</DoneLine>}
          </div>
        );
      })}

      {requests.length > 0 && (
        <More title={`Questions from producers (${requests.length})`} open>
          {requests.map((r) => (
            <div key={r.key} className="stack gap4">
              <b>{r.market}</b>
              <span>Asked by Dave for <Link to={'/leads/' + r.leadId}>{r.lead}</Link>. Stays “needs confirmation” until the insurer replies.</span>
            </div>
          ))}
        </More>
      )}

      <More title="Recently confirmed">
        <span><b>Keystone Casualty:</b> no new contractors, renewals only · underwriter email, 21 Aug 2026</span>
        <span><b>Coastal Shield:</b> Florida restaurants open again; replaces the 2 May pause · email, 20 Jun 2026</span>
      </More>
      <p className="p small muted">Prototype: decisions here are recorded for the walk-through but don’t change the rules on lead screens.</p>
    </div>
  );
}
