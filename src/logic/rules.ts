// Appetite rules, eligibility and helpers. Ported 1:1 from reference/app-logic.js.
// Do not change rules, thresholds or numbers here without updating the case study.
import { DATA, type MarketId } from './data';

export interface Rule {
  bt: string[];
  st: string[];
  max: number;
  src: string;
  req?: string[];
  reqSrc?: string;
  closed?: Record<string, { why: string; src: string }>;
  note?: string;
  review?: string;
  reviewBt?: Record<string, { why: string; src: string }>;
}

// ---------- appetite rules (from Market_Appetite_Sources) ----------
export const RULES: Record<MarketId, Rule> = {
  M01: { bt: ['Restaurant', 'Retail', 'Office'], st: ['TX', 'AZ'], max: 5000000, src: 'A002' },
  M02: { bt: ['Restaurant', 'Retail', 'Office', 'Auto Repair'], st: ['FL', 'GA', 'NC'], max: 3000000, src: 'A005' },
  M03: { bt: ['Restaurant', 'Contractor', 'Auto Repair'], st: ['TX', 'FL', 'GA', 'AZ', 'NC'], max: 10000000, src: 'A007', req: ['Loss runs (3 years)', 'Years in business', 'Payroll by class'], reqSrc: 'A006' },
  M04: { bt: ['Retail', 'Office'], st: ['TX', 'GA', 'NC'], max: 4000000, src: 'A008', closed: { Contractor: { why: 'Closed to new contractor accounts, renewals only', src: 'A009' } }, note: 'Retail and office confirmed in A009' },
  M05: { bt: ['Restaurant'], st: ['FL', 'GA', 'TX'], max: 6000000, src: 'A010', review: 'Rule comes from a producer’s webinar notes, and the size limit is a guess (“~6m … i think?”).' },
  M06: { bt: ['Auto Repair', 'Contractor'], st: ['TX', 'AZ', 'NC'], max: 5000000, src: 'A011' },
  M07: { bt: ['Office', 'Retail'], st: ['TX', 'FL', 'GA', 'AZ', 'NC'], max: 8000000, src: 'A012' },
  M08: { bt: ['Restaurant', 'Contractor', 'Retail', 'Office', 'Auto Repair'], st: ['TX', 'FL', 'GA', 'AZ', 'NC'], max: 20000000, src: 'A014', req: ['Revenue breakdown', 'Current insurer'], reqSrc: 'A013' },
  M09: { bt: ['Office', 'Contractor'], st: ['FL', 'AZ', 'NC', 'TX'], max: 3000000, src: 'A015', review: 'Guide is from June 2024, past its 12-month check.', reviewBt: { Contractor: { why: 'Guide lists contractors, but Granite quoted 2 of 98 this year and producers report declines. Signals, not a rule: needs confirmation.', src: 'A016' } } },
  M10: { bt: ['Restaurant', 'Retail'], st: ['AZ', 'TX', 'FL'], max: 4000000, src: 'A018', review: 'Rule comes from a text message to one producer, not written guidance.' },
  M11: { bt: ['Retail', 'Office'], st: ['FL', 'NC', 'GA'], max: 6000000, src: 'A019' },
  M12: { bt: ['Contractor'], st: ['TX', 'GA', 'AZ'], max: 7000000, src: 'A020', review: 'Rule comes from call notes (9 Oct); its 60-day check is overdue and roofing was never confirmed.' },
  M13: { bt: ['Restaurant', 'Auto Repair', 'Retail'], st: ['TX', 'AZ'], max: 3000000, src: 'A021' },
  M14: { bt: ['Contractor', 'Auto Repair', 'Restaurant'], st: ['FL', 'GA', 'NC', 'TX'], max: 15000000, src: 'A022' },
  M15: { bt: ['Office', 'Retail', 'Restaurant'], st: ['GA', 'NC', 'FL'], max: 5000000, src: 'A023' },
};

export const CRIT: Record<string, string[]> = {
  Restaurant: ['Liquor or specialty sales', 'Revenue breakdown', 'Current insurer'],
  Contractor: ['Payroll by class', 'Subcontractor costs', 'Current insurer'],
  Retail: ['Revenue breakdown', 'Square footage', 'Current insurer'],
  Office: ['Revenue breakdown', 'Employee count', 'Current insurer'],
  'Auto Repair': ['Vehicle count', 'Revenue breakdown', 'Current insurer'],
};

export const FIELDS = ['Payroll by class', 'Loss runs (3 years)', 'Current insurer', 'Years in business', 'FEIN', 'Square footage', 'Revenue breakdown', 'Employee count', 'Building age', 'Sprinklers', 'Subcontractor costs', 'Prior claims detail', 'Business address', 'Ownership', 'Hours of operation', 'Safety program', 'Vehicle count', 'Contract types', 'Website', 'Operations description', 'Requested limits', 'Effective date', 'Mailing address', 'Contact phone', 'Liquor or specialty sales'];

export const AIFILL: Record<string, 1> = { 'Years in business': 1, 'Square footage': 1, 'Employee count': 1, 'Building age': 1, 'Business address': 1, 'Hours of operation': 1, Website: 1, 'Operations description': 1, 'Mailing address': 1, 'Contact phone': 1, Ownership: 1 };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const C = { navy: '#242B3E', tan: '#B08D5E', tant: '#7A5A2E', ltan: '#F3ECE2', slate: '#5A6577', bg: '#FBFBF9', line: '#E4E0D8' };

// ---------- formatting ----------
export function money(v: number): string { return '$' + Math.round(v).toLocaleString('en-US'); }
export function mshort(v: number): string { return v >= 1000000 ? '$' + (v / 1000000).toFixed(1).replace('.0', '') + 'M' : '$' + Math.round(v / 1000) + 'k'; }
export function dshort(s: string): string { const p = s.split('-'); return parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1] + ' ' + p[0]; }
export function dday(s: string): string { const p = s.split('-'); return parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1]; }
function dt(s: string): Date { return new Date(s + 'T00:00:00Z'); }
export function addDays(s: string, n: number): string { const d = dt(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function ago(s: string): string { const n = Math.round((dt(DATA.T).getTime() - dt(s).getTime()) / 86400000); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; }
export function bdays(s: string): number { const d = dt(s), e = dt(DATA.T); let n = 0; while (d < e) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) n++; } return n; }
export function hash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 100003; } return h; }
export function firstName(full: string): string { return full.split(' ')[0]; }

export type TagKind = 'red' | 'amber' | 'green' | 'tan' | 'navy' | 'grey';
export function tag(k: TagKind): { tbg: string; tfg: string } {
  return k === 'red' ? { tbg: '#FDE8E7', tfg: '#9B1C1C' } : k === 'amber' ? { tbg: '#FDF3DC', tfg: '#7A4E0B' } : k === 'green' ? { tbg: '#E3F4E8', tfg: '#1E5E34' } : k === 'tan' ? { tbg: C.ltan, tfg: C.tant } : k === 'navy' ? { tbg: '#E6E8EE', tfg: C.navy } : { tbg: '#EEECE8', tfg: '#4A4F5C' };
}

export function ev(id: string | undefined): { line: string; x: string } {
  const e = id ? DATA.ev[id] : undefined;
  return e ? { line: e.type + ' · ' + e.frm + ' · received ' + dshort(e.date), x: '“' + e.x + '”' } : { line: '', x: '' };
}
export function qrate(m: MarketId, bt: string): [number, number] { const x = (DATA.qr[m] || {})[bt]; return x ? x : [0, 0]; }
export function fieldsMissing(l: { id: string; intake: number }): string[] {
  const n = Math.round(25 * (1 - l.intake / 100));
  return FIELDS.slice().sort((a, b) => hash(l.id + a) - hash(l.id + b)).slice(0, n);
}
export function reqFor(m: MarketId, bt: string): string[] {
  const r = (CRIT[bt] || []).slice();
  (RULES[m].req || []).forEach((f) => { if (r.indexOf(f) < 0) r.push(f); });
  return r;
}

// ---------- eligibility of one market for one risk ----------
export type EligStatus = 'eligible' | 'review' | 'ineligible';
export interface Elig { s: EligStatus; reason: string; src: string; src2?: string; next: string }

export function elig(m: MarketId, bt: string, st: string, rev: number): Elig {
  const r = RULES[m];
  if (r.closed && r.closed[bt]) return { s: 'ineligible', reason: r.closed[bt].why, src: r.closed[bt].src, next: 'Exclude' };
  if (r.bt.indexOf(bt) < 0) return { s: 'ineligible', reason: 'Doesn’t write ' + bt.toLowerCase() + ' risks', src: r.src, next: 'Exclude' };
  if (r.st.indexOf(st) < 0) return { s: 'ineligible', reason: 'Doesn’t write in ' + st + ' (' + r.st.join(', ') + ' only)', src: r.src, next: 'Exclude' };
  if (rev && rev > r.max) return { s: 'ineligible', reason: 'Over its ' + mshort(r.max) + ' sales limit', src: r.src, next: 'Exclude' };
  const size = rev ? ', ' + mshort(rev) + ' is under its ' + mshort(r.max) + ' limit' : '';
  const ok = 'Writes ' + bt.toLowerCase() + ' in ' + st + size;
  if (r.reviewBt && r.reviewBt[bt]) return { s: 'review', reason: r.reviewBt[bt].why, src: r.src, src2: r.reviewBt[bt].src, next: 'Request confirmation' };
  if (r.review) return { s: 'review', reason: ok + '. ' + r.review, src: r.src, next: 'Request confirmation' };
  return { s: 'eligible', reason: ok, src: r.src, next: 'Submit' };
}

export interface MarketMatch { m: MarketId; name: string; e: Elig; q: [number, number]; rate: number; gaps: string[] }

export function marketsFor(bt: string, st: string, rev: number, missing: string[] | null): MarketMatch[] {
  const order: Record<EligStatus, number> = { eligible: 0, review: 1, ineligible: 2 };
  return Object.keys(RULES).map((m) => {
    const e = elig(m, bt, st, rev), q = qrate(m, bt), req = reqFor(m, bt);
    const gaps = missing ? req.filter((f) => missing.indexOf(f) >= 0) : [];
    return { m, name: DATA.mn[m], e, q, rate: q[1] ? q[0] / q[1] : 0, gaps };
  }).sort((a, b) => order[a.e.s] - order[b.e.s] || b.rate - a.rate);
}

export interface Attention { why: string; ev: string; next: string; kind: TagKind }
export function A(why: string, evd: string, next: string, kind?: TagKind): Attention { return { why, ev: evd, next, kind: kind || 'red' }; }
