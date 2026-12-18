import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { ago, mshort, C } from '../logic/rules';
import type { LeadRow } from '../logic/views';
import { AttLine, Chips, OPT_BT, OPT_SRC, OPT_ST, Pill, Select, ShowMore } from '../components/ui';
import { filt } from './filters';

export default function LeadList() {
  const { d, ui, setUi, setF } = useStore();
  const fl = ui.fl;
  const lbase: LeadRow[] = fl.stage === 'new' ? d.newLeads : fl.stage === 'sub' ? d.subLeads.filter((l) => l.sub && l.qv.stage === 'open') : d.newLeads.concat(d.subLeads);
  const lf = filt(lbase, fl);
  const ltest: Record<string, (l: LeadRow) => boolean> = {
    all: () => true,
    att: (l) => !l.sub && !!l.v.att,
    crit: (l) => l.v.crit.length > 0,
    ready: (l) => !l.sub && l.v.ready,
    inc: (l) => l.v.intake < 70,
  };
  const chips = [
    { key: 'all', label: 'All' }, { key: 'att', label: 'At risk' }, { key: 'crit', label: 'Critical fields missing' },
    { key: 'ready', label: 'Ready to submit' }, { key: 'inc', label: 'Incomplete (<70%)' },
  ].map((c) => ({ ...c, count: lf.filter(ltest[c.key]).length }));
  const lshow = lf.filter(ltest[fl.chip] || ltest.all).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return (
    <div className="page">
      <h1 className="h1">Leads</h1>
      <Chips seg value={fl.stage} onPick={(k) => setF('fl', 'stage', k)} defs={[{ key: 'new', label: 'New' }, { key: 'sub', label: 'Submitted' }, { key: 'allst', label: 'All stages' }]} />
      <Chips value={fl.chip} onPick={(k) => setF('fl', 'chip', k)} defs={chips} />
      <div className="row">
        <span className="small muted">{lshow.length} leads · newest first</span>
        <button className="link" onClick={() => setUi({ more: !ui.more })}>{ui.more ? 'Hide filters' : 'More filters'}</button>
      </div>
      {ui.more && (
        <div className="card grid2" style={{ padding: 12, display: 'grid' }}>
          <Select label="Business type" value={fl.bt} options={OPT_BT} onChange={(v) => setF('fl', 'bt', v)} />
          <Select label="State" value={fl.st} options={OPT_ST} onChange={(v) => setF('fl', 'st', v)} />
          <Select label="Lead source" value={fl.src} options={OPT_SRC} onChange={(v) => setF('fl', 'src', v)} wide />
        </div>
      )}
      {lshow.length === 0 && <p className="p muted">No leads match these filters.</p>}
      {lshow.slice(0, ui.limit).map((l) => {
        const kind = l.sub ? 'navy' : l.v.att ? 'red' : 'green';
        return (
          <Link key={l.id + (l.sub ? 's' : 'n')} to={'/leads/' + l.id} className="card">
            <span className="row top"><span className="co">{l.co}</span><Pill kind={kind}>{l.sub ? 'Submitted · ' + l.subs.length + ' markets' : l.v.att ? 'At risk' : 'Ready to submit'}</Pill></span>
            <span style={{ fontSize: 15, color: 'var(--ink2)' }}>{l.ct} · {l.bt} · {l.st} · {mshort(l.rev)} sales</span>
            <span className="bar"><span style={{ width: l.v.intake + '%', background: l.v.intake < 70 ? '#B42318' : C.navy }} /></span>
            <span className="small" style={{ fontWeight: 600 }}>{l.v.intake}% complete · {l.v.crit.length} critical missing · {l.v.assess} markets assessable</span>
            {!l.sub && <AttLine a={l.v.att} color="var(--red)" />}
            <span className="tiny muted">{l.src} · received {ago(l.date)} · {l.pr}</span>
          </Link>
        );
      })}
      <ShowMore show={lshow.length > ui.limit} onClick={() => setUi({ limit: ui.limit + 20 })} />
    </div>
  );
}
