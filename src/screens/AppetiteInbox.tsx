import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { DATA } from '../logic/data';
import { ev, type TagKind } from '../logic/rules';
import { BackLink, Pill } from '../components/ui';

// Appetite inbox (for the appetite owner). Copy from the earlier prototype board, restyled to the brand.
export const appetiteItems: {
  key: string; short: string; tag: string; kind: TagKind; title: string; lines: { b?: string; t: string }[]; note: string;
  yes: string; no: string; yesText: string; noText: string; src?: string; marketHint?: string;
}[] = [
  {
    key: 'meridian', short: 'New Meridian rule', tag: 'New source', kind: 'navy', title: 'Meridian Wholesale',
    lines: [{ t: 'Email from Meridian’s marketing team · 9 Nov 2026' }, { b: 'Rule found:', t: 'contractors (most trades), auto repair, restaurants · FL, GA, NC, TX · up to $15M · send through their online form' }],
    note: 'Matches what they quote: 26 of 91 contractors.', src: 'A022',
    yes: 'Verify rule', no: 'Edit first',
    yesText: 'Verified. Meridian now shows for contractor, auto repair and restaurant risks in its four states.',
    noText: 'Opened for editing. Nothing changes until you save.',
  },
  {
    key: 'granite', short: 'Granite conflict', tag: 'Conflict', kind: 'amber', title: 'Granite Mutual · contractors',
    lines: [{ b: 'Rule says yes:', t: 'June 2024 guide lists contractors.' }, { b: 'Outcomes say no:', t: 'quoted 2 of 98 contractors this year. Two producers said so in the team chat on 28 Oct.' }],
    note: 'Suggested: pause contractors until the underwriter confirms. The 2024 rule stays on file.', src: 'A016',
    yes: 'Pause it', no: 'Keep for now',
    yesText: 'Paused. Granite won’t be suggested for contractors, and a question went to its underwriter.',
    noText: 'Kept, marked low confidence. Producers will see the conflict on each pick.',
  },
  {
    key: 'ironclad', short: 'Ironclad re-check overdue', tag: 'Re-check due', kind: 'red', title: 'Ironclad Specialty',
    lines: [{ t: 'Rule comes from call notes on 9 Oct. Call notes are re-checked after 60 days (8 Dec). Roofing was never confirmed.' }],
    note: 'Still in use, marked overdue. Its quotes back it up: 34 of 86 contractors.', src: 'A020',
    yes: 'Ask Sam', no: 'Snooze 2 weeks',
    yesText: 'Draft question ready for you to send to Sam.',
    noText: 'Snoozed to 29 Dec. Still shown as overdue on each pick.',
  },
];

export default function AppetiteInbox() {
  const { s, put, unset, d } = useStore();
  const left = appetiteItems.filter((i) => !s.inbox[i.key]).length;

  // Producers' "Request confirmation" taps from lead screens land here too.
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
      <div className="stack gap4">
        <h1 className="h1 detail">Appetite inbox</h1>
        <p className="p" style={{ fontSize: 16, color: 'var(--ink2)' }}>For the appetite owner · {left} need{left === 1 ? 's' : ''} you</p>
      </div>
      <div className="box tan" style={{ gap: 6 }}>
        <span className="pill self-start" style={{ background: '#fff', color: 'var(--tant)', fontSize: 13, padding: '3px 9px' }}>Assistant</span>
        <span style={{ fontSize: 15 }}>Reads every guide, email, portal page and note as it arrives, turns it into a dated rule, and checks it against what each market actually quotes. You verify anything new or conflicting.</span>
      </div>

      {appetiteItems.map((i) => {
        const v = s.inbox[i.key];
        const E = ev(i.src);
        return (
          <div key={i.key} className="card" style={{ gap: 8 }}>
            <Pill kind={i.kind} className="self-start">{i.tag}</Pill>
            <span style={{ fontSize: 19, fontWeight: 700 }}>{i.title}</span>
            {i.lines.map((ln, n) => <span key={n} style={{ fontSize: 15 }} className={n === 0 && !ln.b ? 'muted' : ''}>{ln.b && <b>{ln.b} </b>}{ln.t}</span>)}
            <span style={{ fontSize: 15, color: 'var(--ink2)' }}>{i.note}</span>
            {E.line && <span className="tiny muted"><b>Source:</b> {E.line}</span>}
            {!v && (
              <div className="grid2" style={{ gap: 8, paddingTop: 4 }}>
                <button className="btn" onClick={() => put('inbox', i.key, 'yes')}>{i.yes}</button>
                <button className="btn-o" style={{ minHeight: 52, fontSize: 16 }} onClick={() => put('inbox', i.key, 'edit')}>{i.no}</button>
              </div>
            )}
            {v && (
              <div className="row" style={{ background: 'var(--greenbg)', borderRadius: 10, padding: '4px 4px 4px 12px' }}>
                <span role="status" style={{ fontSize: 15, fontWeight: 700, color: 'var(--green)' }}>{v === 'yes' ? i.yesText : i.noText}</span>
                <button className="link" style={{ flex: 'none', padding: '0 8px' }} onClick={() => unset('inbox', i.key)}>Undo</button>
              </div>
            )}
          </div>
        );
      })}

      {requests.length > 0 && (
        <>
          <h2 className="eyebrow" style={{ margin: '6px 0 0' }}>Confirmation requests from producers</h2>
          {requests.map((r) => (
            <div key={r.key} className="card">
              <span style={{ fontSize: 16, fontWeight: 700 }}>{r.market}</span>
              <span className="small">Asked by Dave for <Link to={'/leads/' + r.leadId}>{r.lead}</Link>. The rule stays “needs review” until the market confirms.</span>
            </div>
          ))}
        </>
      )}

      <h2 className="eyebrow" style={{ margin: '6px 0 0', color: 'var(--slate)' }}>Recently verified</h2>
      <div className="card" style={{ gap: 10 }}>
        <span style={{ fontSize: 15 }}><b>Keystone Casualty:</b> closed to new contractors, renewals only · underwriter email, 21 Aug 2026</span>
        <span style={{ fontSize: 15 }}><b>Coastal Shield:</b> FL restaurants open again; replaces the 2 May pause · BDM email, 20 Jun 2026</span>
      </div>
      <p className="p tiny muted">Decisions here are recorded for the walk-through. In this prototype they don’t change the market rules used on lead screens.</p>
    </div>
  );
}
