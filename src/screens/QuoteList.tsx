import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { money, mshort } from '../logic/rules';
import type { QuoteRow } from '../logic/views';
import { Icon, Pill, ShowMore, matches } from '../components/ui';
import ListControls from '../components/ListControls';
import { filt } from './filters';

export function quoteCounts(q: QuoteRow): string {
  const v = q.v;
  return v.nq + ' quote' + (v.nq === 1 ? '' : 's') + ' · ' + v.nw + ' waiting · ' + v.nd + ' said no';
}

export function quoteFlag(q: QuoteRow) {
  const v = q.v;
  return v.stage === 'bound' ? { kind: 'green' as const, t: 'Policy confirmed', icon: 'check' as const }
    : v.stage === 'lost' ? { kind: 'grey' as const, t: 'Lost', icon: 'x' as const }
      : v.att ? { kind: v.att.kind === 'amber' ? 'amber' as const : 'red' as const, t: 'Needs you', icon: 'alert' as const }
        : { kind: 'navy' as const, t: 'Waiting for insurers', icon: 'clock' as const };
}

export default function QuoteList() {
  const { d, s, ui, setUi, setF } = useStore();
  const fq = ui.fq, qf = filt(d.quotes, fq).filter((q) => matches(fq.q, q.co, q.id, q.ct));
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
  const shows = [
    ['open', 'Open'], ['att', 'Need you'], ['late', 'Insurer reply overdue'], ['got', 'Quote received'], ['norep', 'No insurer has replied'],
    ['review', 'Ready to share with customer'], ['multi', 'Two or more replies'], ['bound', 'Policy confirmed'], ['lost', 'Lost'],
  ].map(([key, label]) => ({ key, label, count: qf.filter(qt[key]).length }));
  const qshow = qf.filter(qt[fq.chip] || qt.open).sort((a, b) => {
    if (!!a.isNew !== !!b.isNew) return a.isNew ? -1 : 1;
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });

  return (
    <div className="page">
      <h1 className="h1">Quotes</h1>
      <ListControls q={fq.q} onQ={(v) => setF('fq', 'q', v)} show={fq.chip} onShow={(v) => setF('fq', 'chip', v)} shows={shows}
        bt={fq.bt} st={fq.st} onBt={(v) => setF('fq', 'bt', v)} onSt={(v) => setF('fq', 'st', v)} placeholder="Search name or lead ID" />
      <span className="muted">{qshow.length} customer{qshow.length === 1 ? '' : 's'} · newest first</span>
      {qshow.length === 0 && <p className="p muted">Nothing matches. Try “Open” or clear the search.</p>}
      {qshow.slice(0, ui.limit).map((q) => {
        const v = q.v, f = quoteFlag(q);
        return (
          <Link key={q.id} to={'/quotes/' + q.id} className="card">
            <span className="stack gap8">
              <span className="stack gap4"><span className="who">{q.ct}</span><span className="lid">Lead {q.id}</span><span className="biz">Business: {q.co}</span></span>
              <Pill kind={f.kind} icon={f.icon}>{f.t}</Pill>
            </span>
            <span className="muted">{q.bt} · {q.st} · {mshort(q.rev)} sales · {q.isNew ? 'sent today' : 'sent ' + v.el + ' days ago'}</span>
            <span style={{ fontWeight: 600 }}>{quoteCounts(q)}{v.best ? ' · lowest ' + money(v.best) : ''}</span>
            {v.att && <span className="next row start" style={{ alignItems: 'flex-start' }}>Next: {v.att.next} <Icon name="arrow" size={20} /></span>}
          </Link>
        );
      })}
      <ShowMore show={qshow.length > ui.limit} onClick={() => setUi({ limit: ui.limit + 20 })} />
    </div>
  );
}
