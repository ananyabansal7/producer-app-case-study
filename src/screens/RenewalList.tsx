import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { dshort, money } from '../logic/rules';
import type { RenRow } from '../logic/views';
import { AttLine, Chips, OPT_BT, OPT_ST, Pill, Select, ShowMore } from '../components/ui';
import { filt } from './filters';

export default function RenewalList() {
  const { d, s, ui, setUi, setF } = useStore();
  const fr = ui.fr, rf = filt(d.ren, fr);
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
  const chips = [
    ['all', 'All'], ['att', 'Needs you'], ['risk', 'Retention risk'], ['soon', 'Expiring ≤45 days'], ['inc', 'Premium up 10%+'],
    ['nc', 'Not contacted'], ['rem', 'Re-marketing'], ['done', 'Decision recorded'], ['newp', 'New policies'],
  ].map(([key, label]) => ({ key, label, count: rf.filter(rt[key]).length }));
  const rshow = rf.filter(rt[fr.chip] || rt.all).sort((a, b) => (fr.sort === 'inc' ? b.inc - a.inc : a.dtr - b.dtr));

  return (
    <div className="page">
      <h1 className="h1">Renewals</h1>
      <Chips value={fr.chip} onPick={(k) => setF('fr', 'chip', k)} defs={chips} />
      <div className="row">
        <span className="small muted">{rshow.length} policies</span>
        <select className="sort" aria-label="Sort" value={fr.sort} onChange={(e) => setF('fr', 'sort', e.target.value)} style={{ fontSize: 14 }}>
          <option value="soon">Nearest expiry first</option>
          <option value="inc">Biggest increase first</option>
        </select>
        <button className="link" onClick={() => setUi({ more: !ui.more })}>{ui.more ? 'Hide filters' : 'More filters'}</button>
      </div>
      {ui.more && (
        <div className="card grid2" style={{ padding: 12, display: 'grid' }}>
          <Select label="Business type" value={fr.bt} options={OPT_BT} onChange={(v) => setF('fr', 'bt', v)} />
          <Select label="State" value={fr.st} options={OPT_ST} onChange={(v) => setF('fr', 'st', v)} />
        </div>
      )}
      {rshow.length === 0 && <p className="p muted">No policies match these filters.</p>}
      {rshow.slice(0, ui.limit).map((p) => {
        const kind = p.isNew ? 'green' : s.rout[p.id] ? 'navy' : p.v.att ? 'red' : p.v.risk.length ? 'amber' : 'grey';
        const np = p.prem * (1 + p.inc / 100);
        return (
          <Link key={p.id} to={'/renewals/' + p.id} className="card" style={{ gap: 5 }}>
            <span className="row top"><span className="co">{p.co}</span><Pill kind={kind}>{p.isNew ? 'New policy' : s.rout[p.id] ? 'Decision recorded' : p.v.att ? 'Needs you' : p.v.risk.length ? 'Retention risk' : 'On track'}</Pill></span>
            <span style={{ fontSize: 15, color: 'var(--ink2)' }}>{p.ct} · {p.bt} · {p.st} · {p.lob} · {p.car}</span>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{p.isNew ? money(p.prem) + ' a year' : money(p.prem) + ' → ' + money(np) + ' (' + (p.inc >= 0 ? '+' : '') + p.inc + '%)'}</span>
            <AttLine a={p.v.att} color="var(--red)" />
            <span className="tiny muted">{p.isNew ? 'Bound today · renews 30 Nov 2027' : 'Expires ' + dshort(p.rd) + ' · ' + p.dtr + ' days left'}</span>
          </Link>
        );
      })}
      <ShowMore show={rshow.length > ui.limit} onClick={() => setUi({ limit: ui.limit + 20 })} />
    </div>
  );
}
