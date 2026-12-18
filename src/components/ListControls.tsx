import { More, OPT_BT, OPT_ST, SearchBox, Select } from './ui';

// Search by name or ID, a single "Show" dropdown with counts, and optional type/state filters.
export default function ListControls({ q, onQ, show, onShow, shows, bt, st, onBt, onSt, placeholder }: {
  q: string; onQ: (v: string) => void;
  show: string; onShow: (v: string) => void; shows: { key: string; label: string; count: number }[];
  bt: string; st: string; onBt: (v: string) => void; onSt: (v: string) => void; placeholder: string;
}) {
  const filtered = bt !== 'All types' || st !== 'All states';
  return (
    <div className="stack gap12">
      <SearchBox value={q} onChange={onQ} placeholder={placeholder} />
      <Select label="Show" value={show} onChange={onShow} options={shows.map((x) => ({ value: x.key, label: `${x.label} (${x.count})` }))} />
      <More plain title={filtered ? `Filtered: ${bt} · ${st}` : 'Filter by business type or state'}>
        <div className="grid2">
          <Select label="Business type" value={bt} options={OPT_BT} onChange={onBt} />
          <Select label="State" value={st} options={OPT_ST} onChange={onSt} />
        </div>
        {filtered && <button className="link" onClick={() => { onBt('All types'); onSt('All states'); }}>Clear filters</button>}
      </More>
    </div>
  );
}
