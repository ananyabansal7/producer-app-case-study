import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { dshort, money } from '../logic/rules';
import type { RenRow } from '../logic/views';
import { Icon, Pill, Select, ShowMore, matches } from '../components/ui';
import ListControls from '../components/ListControls';
import { filt } from './filters';

export function renFlag(p: RenRow, decided: boolean) {
  return p.isNew ? { kind: 'green' as const, t: 'New policy', icon: 'check' as const }
    : decided ? { kind: 'navy' as const, t: 'Decision recorded', icon: 'check' as const }
      : p.v.att ? { kind: 'red' as const, t: 'Needs you', icon: 'alert' as const }
        : p.v.risk.length ? { kind: 'amber' as const, t: 'At risk of leaving', icon: 'alert' as const }
          : { kind: 'grey' as const, t: 'On track', icon: 'check' as const };
}

export default function RenewalList() {
  const { d, s, ui, setUi, setF } = useStore();
  const fr = ui.fr, rf = filt(d.ren, fr).filter((p) => matches(fr.q, p.co, p.id, p.ct));
  const rt: Record<string, (p: RenRow) => boolean> = {
    all: () => true,
    att: (p) => !!p.v.att,
    risk: (p) => p.v.risk.length > 0,
    soon: (p) => !p.isNew && p.dtr <= 45,
    inc: (p) => p.inc >= 10,
    nc: (p) => !p.v.contacted,
    rem: (p) => !!s.rsent[p.id] && !s.rout[p.id],
    done: (p) => !!s.rout[p.id],
    newp: (p) => !!p.isNew,
  };
  const shows = [
    ['att', 'Need you'], ['all', 'All renewals'], ['risk', 'At risk of leaving'], ['soon', 'Renewing in 45 days or less'], ['inc', 'Price up 10% or more'],
    ['nc', 'Not contacted yet'], ['rem', 'Being shopped'], ['done', 'Decision recorded'], ['newp', 'New policies'],
  ].map(([key, label]) => ({ key, label, count: rf.filter(rt[key]).length }));
  const rshow = rf.filter(rt[fr.chip] || rt.all).sort((a, b) => (fr.sort === 'inc' ? b.inc - a.inc : a.dtr - b.dtr));

  return (
    <div className="page">
      <h1 className="h1">Renewals</h1>
      <ListControls q={fr.q} onQ={(v) => setF('fr', 'q', v)} show={fr.chip} onShow={(v) => setF('fr', 'chip', v)} shows={shows}
        bt={fr.bt} st={fr.st} onBt={(v) => setF('fr', 'bt', v)} onSt={(v) => setF('fr', 'st', v)} placeholder="Search name or policy ID" />
      <Select label="Order" value={fr.sort} onChange={(v) => setF('fr', 'sort', v)} options={[{ value: 'soon', label: 'Renewing soonest first' }, { value: 'inc', label: 'Biggest price rise first' }]} />
      <span className="muted">{rshow.length} polic{rshow.length === 1 ? 'y' : 'ies'}</span>
      {rshow.length === 0 && <p className="p muted">Nothing matches. Try “All renewals” or clear the search.</p>}
      {rshow.slice(0, ui.limit).map((p) => {
        const f = renFlag(p, !!s.rout[p.id]);
        const np = p.prem * (1 + p.inc / 100);
        return (
          <Link key={p.id} to={'/renewals/' + p.id} className="card">
            <span className="stack gap8">
              <span className="stack gap4"><span className="who">{p.ct}</span><span className="lid">Policy {p.id}</span><span className="biz">Business: {p.co}</span></span>
              <Pill kind={f.kind} icon={f.icon}>{f.t}</Pill>
            </span>
            <span className="muted">{p.isNew ? 'Started today · renews 30 Nov 2027' : 'Renews ' + dshort(p.rd) + ' · ' + p.dtr + ' days left'}</span>
            <span style={{ fontWeight: 600 }}>{p.isNew ? money(p.prem) + ' a year' : 'Price ' + money(p.prem) + ' → ' + money(np) + ' (' + (p.inc >= 0 ? '+' : '') + p.inc + '%)'}</span>
            {p.v.att && <span className="next row start" style={{ alignItems: 'flex-start' }}>Next: {p.v.att.next} <Icon name="arrow" size={20} /></span>}
          </Link>
        );
      })}
      <ShowMore show={rshow.length > ui.limit} onClick={() => setUi({ limit: ui.limit + 20 })} />
    </div>
  );
}
