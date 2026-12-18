import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { money, mshort } from '../logic/rules';
import type { QuoteRow } from '../logic/views';
import { AttLine, Chips, OPT_BT, OPT_SRC, OPT_ST, Pill, Select, ShowMore } from '../components/ui';
import { filt } from './filters';

export function quoteCounts(q: QuoteRow): string {
  const v = q.v;
  return q.subs.length + ' submitted · ' + v.nq + ' quote' + (v.nq === 1 ? '' : 's') + ' · ' + v.nw + ' pending · ' + v.nd + ' declined';
}

export default function QuoteList() {
  const { d, s, ui, setUi, setF } = useStore();
  const fq = ui.fq, qf = filt(d.quotes, fq);
  const qt: Record<string, (q: QuoteRow) => boolean> = {
    open: (q) => q.v.stage === 'open',
    att: (q) => !!q.v.att,
    norep: (q) => q.v.stage === 'open' && q.v.resp === 0,
    multi: (q) => q.v.resp >= 2,
    got: (q) => q.v.stage === 'open' && q.v.nq > 0,
    late: (q) => q.v.late > 0,
    review: (q) => q.v.stage === 'open' && q.v.nv > 0 && !s.shared[q.id],
    bound: (q) => q.v.stage === 'bound',
    lost: (q) => q.v.stage === 'lost',
  };
  const chips = [
    ['open', 'Open'], ['att', 'At risk'], ['norep', 'No market response'], ['got', 'Quote received'], ['multi', 'Multiple responses'],
    ['late', 'Follow-up overdue'], ['review', 'Ready for customer review'], ['bound', 'Bound'], ['lost', 'Lost'],
  ].map(([key, label]) => ({ key, label, count: qf.filter(qt[key]).length }));
  const qshow = qf.filter(qt[fq.chip] || qt.open).sort((a, b) => {
    if (!!a.isNew !== !!b.isNew) return a.isNew ? -1 : 1;
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });

  return (
    <div className="page">
      <h1 className="h1">Quotes</h1>
      <Chips value={fq.chip} onPick={(k) => setF('fq', 'chip', k)} defs={chips} />
      <div className="row">
        <span className="small muted">{qshow.length} leads · one row per lead · newest first</span>
        <button className="link" onClick={() => setUi({ more: !ui.more })}>{ui.more ? 'Hide filters' : 'More filters'}</button>
      </div>
      {ui.more && (
        <div className="card grid2" style={{ padding: 12, display: 'grid' }}>
          <Select label="Business type" value={fq.bt} options={OPT_BT} onChange={(v) => setF('fq', 'bt', v)} />
          <Select label="State" value={fq.st} options={OPT_ST} onChange={(v) => setF('fq', 'st', v)} />
          <Select label="Lead source" value={fq.src} options={OPT_SRC} onChange={(v) => setF('fq', 'src', v)} wide />
        </div>
      )}
      {qshow.length === 0 && <p className="p muted">No quotes match these filters.</p>}
      {qshow.slice(0, ui.limit).map((q) => {
        const v = q.v;
        const kind = v.stage === 'bound' ? 'green' : v.stage === 'lost' ? 'grey' : v.att ? (v.att.kind === 'amber' ? 'amber' : 'red') : 'navy';
        return (
          <Link key={q.id} to={'/quotes/' + q.id} className="card" style={{ gap: 5 }}>
            <span className="row top"><span className="co">{q.co}</span><Pill kind={kind}>{v.stage === 'bound' ? 'Bound' : v.stage === 'lost' ? 'Lost' : v.att ? 'Needs you' : 'In market'}</Pill></span>
            <span style={{ fontSize: 15, color: 'var(--ink2)' }}>{q.ct} · {q.bt} · {q.st} · {mshort(q.rev)} sales</span>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{quoteCounts(q)}</span>
            <AttLine a={v.att} />
            <span className="tiny muted">{(q.isNew ? 'Submitted today' : 'First submitted ' + v.el + ' days ago') + (v.best ? ' · lowest ' + money(v.best) : '')}</span>
          </Link>
        );
      })}
      <ShowMore show={qshow.length > ui.limit} onClick={() => setUi({ limit: ui.limit + 20 })} />
    </div>
  );
}
