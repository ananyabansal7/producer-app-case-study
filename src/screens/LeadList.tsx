import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { ago, mshort, C } from '../logic/rules';
import type { LeadRow } from '../logic/views';
import { Icon, Pill, Seg, ShowMore, matches } from '../components/ui';
import ListControls from '../components/ListControls';
import { filt } from './filters';

export default function LeadList() {
  const { d, ui, setUi, setF } = useStore();
  const fl = ui.fl;
  const lbase: LeadRow[] = fl.stage === 'new' ? d.newLeads : fl.stage === 'sub' ? d.subLeads.filter((l) => l.sub && l.qv.stage === 'open') : d.newLeads.concat(d.subLeads);
  const lf = filt(lbase, fl).filter((l) => matches(fl.q, l.co, l.id, l.ct));
  const ltest: Record<string, (l: LeadRow) => boolean> = {
    all: () => true,
    att: (l) => !l.sub && !!l.v.att,
    crit: (l) => l.v.crit.length > 0,
    ready: (l) => !l.sub && l.v.ready,
    inc: (l) => l.v.intake < 70,
  };
  const shows = [
    { key: 'all', label: 'All leads' }, { key: 'att', label: 'Need you' }, { key: 'crit', label: 'Missing must-have details' },
    { key: 'ready', label: 'Ready to submit' }, { key: 'inc', label: 'Less than 70% complete' },
  ].map((c) => ({ ...c, count: lf.filter(ltest[c.key]).length }));
  const lshow = lf.filter(ltest[fl.chip] || ltest.all).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  return (
    <div className="page">
      <h1 className="h1">Leads</h1>
      <Seg label="Lead stage" value={fl.stage} onPick={(k) => setF('fl', 'stage', k)} options={[{ key: 'allst', label: 'All' }, { key: 'new', label: 'New' }, { key: 'sub', label: 'Submitted' }]} />
      <ListControls q={fl.q} onQ={(v) => setF('fl', 'q', v)} show={fl.chip} onShow={(v) => setF('fl', 'chip', v)} shows={shows}
        bt={fl.bt} st={fl.st} onBt={(v) => setF('fl', 'bt', v)} onSt={(v) => setF('fl', 'st', v)} placeholder="Search name or lead ID" />
      <span className="muted">{lshow.length} lead{lshow.length === 1 ? '' : 's'} · newest first</span>
      {lshow.length === 0 && <p className="p muted">No leads match. Try “All leads” or clear the search.</p>}
      {lshow.slice(0, ui.limit).map((l) => {
        const flag = l.sub ? { kind: 'navy' as const, t: 'Submitted' } : l.v.att ? { kind: 'red' as const, t: 'Needs you' } : { kind: 'green' as const, t: 'Ready to submit' };
        return (
          <Link key={l.id + (l.sub ? 's' : 'n')} to={'/leads/' + l.id} className="card">
            <span className="stack gap8">
              <span className="stack gap4"><span className="who">{l.ct}</span><span className="lid">Lead {l.id}</span><span className="biz">Business: {l.co}</span></span>
              <Pill kind={flag.kind}>{flag.t}</Pill>
            </span>
            <span className="muted">{l.bt} · {l.st} · {mshort(l.rev)} sales · received {ago(l.date)}</span>
            <span className="stack gap4">
              <span style={{ fontWeight: 600 }}>Application {l.v.intake}% complete</span>
              <span className="bar"><span style={{ width: l.v.intake + '%', background: l.v.intake < 70 ? '#B42318' : C.navy }} /></span>
            </span>
            {!l.sub && l.v.att && <span className="next row start" style={{ alignItems: 'flex-start' }}>Next: {l.v.att.next} <Icon name="arrow" size={20} /></span>}
            {!l.sub && !l.v.att && <span className="next row start">Next: Choose insurers and submit <Icon name="arrow" size={20} /></span>}
            {l.sub && <span className="next row start">See replies in Quotes <Icon name="arrow" size={20} /></span>}
          </Link>
        );
      })}
      <ShowMore show={lshow.length > ui.limit} onClick={() => setUi({ limit: ui.limit + 20 })} />
    </div>
  );
}
