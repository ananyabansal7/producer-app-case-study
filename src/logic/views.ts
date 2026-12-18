// Derived views: lead / quote / renewal status. Ported 1:1 from reference/app-logic.js
// (leadView, allQuotes, quoteView, allRen, renView). Same rules, thresholds and copy.
import { DATA, type Lead, type Quote, type Renewal, type MarketId } from './data';
import { A, AIFILL, CRIT, RULES, bdays, dday, fieldsMissing, hash, marketsFor, mshort, firstName, type Attention, type MarketMatch } from './rules';

export type Chan = 'text' | 'email' | 'call';

// Everything the producer has done in this session. Keys are lead / quote / policy ids
// (or id + market id for per-market actions), exactly as in the original prototype.
export interface FlowState {
  filled: Record<string, boolean>;
  asked: Record<string, Chan | false>;
  chan: Record<string, Chan>;
  sel: Record<string, Record<MarketId, boolean>>;
  sent: Record<string, MarketId[]>;
  conf: Record<string, boolean>;
  follow: Record<string, boolean>;
  verified: Record<string, boolean>;
  extra: Record<string, MarketId[]>;
  share: Record<string, Record<MarketId, boolean>>;
  shareAck: Record<string, boolean>;
  shared: Record<string, MarketId[]>;
  decision: Record<string, MarketId | 'none'>;
  polno: Record<string, string>;
  bindAck: Record<string, boolean>;
  bound: Record<string, boolean>;
  rmsg: Record<string, Chan>;
  rchan: Record<string, Chan>;
  rsel: Record<string, Record<MarketId, boolean>>;
  rsent: Record<string, MarketId[]>;
  rver: Record<string, boolean>;
  rack: Record<string, boolean>;
  rshare: Record<string, MarketId[]>;
  rout: Record<string, string>;
  // Appetite inbox decisions and customer form answers (screens outside app-logic.js).
  inbox: Record<string, 'yes' | 'edit'>;
  custDone: Record<string, boolean>;
  // Overnight follow-ups the producer chose to stop from the activity log (quote id + market id).
  stopChase: Record<string, boolean>;
  // Prototype shortcut: simulated market replies on a lead submitted in this session.
  simq: Record<string, boolean>;
  // Edited message drafts (id + channel) and customer form answers, so typing is never lost.
  draft: Record<string, string>;
  cust: Record<string, Record<string, string>>;
}

export const emptyFlow = (): FlowState => ({
  filled: {}, asked: {}, chan: {}, sel: {}, sent: {}, conf: {},
  follow: {}, verified: {}, extra: {}, share: {}, shareAck: {}, shared: {}, decision: {}, polno: {}, bindAck: {}, bound: {},
  rmsg: {}, rchan: {}, rsel: {}, rsent: {}, rver: {}, rack: {}, rshare: {}, rout: {},
  inbox: {}, custDone: {}, stopChase: {}, simq: {}, draft: {}, cust: {},
});

// ---------- leads ----------
export interface LeadView {
  miss: string[]; aiF: string[]; left: string[]; intake: number; mk: MarketMatch[]; cand: MarketMatch[];
  crit: string[]; assess: number; nElig: number; att: Attention | null; ready: boolean;
}

export function leadView(s: FlowState, l: Lead): LeadView {
  const miss = fieldsMissing(l), filled = !!s.filled[l.id];
  const aiF = miss.filter((f) => AIFILL[f]);
  const left = filled ? miss.filter((f) => !AIFILL[f]) : miss;
  const intake = Math.round(100 * (25 - left.length) / 25);
  const mk = marketsFor(l.bt, l.st, l.rev, left);
  const cand = mk.filter((m) => m.e.s !== 'ineligible');
  const critSet: Record<string, 1> = {};
  (CRIT[l.bt] || []).forEach((f) => { critSet[f] = 1; });
  cand.forEach((m) => { (RULES[m.m].req || []).forEach((f) => { critSet[f] = 1; }); });
  const crit = left.filter((f) => critSet[f]);
  const assess = cand.filter((m) => m.gaps.length === 0).length;
  const nElig = mk.filter((m) => m.e.s === 'eligible').length;
  let att: Attention | null = null;
  if (nElig + cand.length === 0) att = A('No insurer can take this under recorded rules', '15 insurers checked for ' + l.bt.toLowerCase() + ' in ' + l.st + ' at ' + mshort(l.rev) + ' sales', 'Place it by hand or ask a wholesaler');
  else if (crit.length) att = A(crit.length + ' must-have detail' + (crit.length > 1 ? 's' : '') + ' missing', crit.join(', ') + ': needed by ' + (cand.length - assess) + ' of ' + cand.length + ' possible insurers', 'Ask ' + firstName(l.ct) + ' for the missing details');
  else if (nElig === 0) att = A('Every possible insurer needs confirming first', 'No insurer is eligible on written, current rules', 'Ask an insurer to confirm');
  return { miss, aiF, left, intake, mk, cand, crit, assess, nElig, att, ready: crit.length === 0 && nElig > 0 };
}

// ---------- quotes ----------
// Prototype only: average quoted premium by business type in the data pack, used to make
// illustrative replies when the producer taps "Simulate market replies" on a new submission.
const AVG_PREM: Record<string, number> = (() => {
  const t: Record<string, [number, number]> = {};
  DATA.quotes.forEach((q) => q.subs.forEach((x) => { if (x.s === 'quoted' && x.p) { const a = t[q.bt] || [0, 0]; a[0] += x.p; a[1]++; t[q.bt] = a; } }));
  const o: Record<string, number> = {};
  Object.keys(t).forEach((k) => { o[k] = t[k][0] / t[k][1]; });
  return o;
})();
const SIM_FAC = [0.88, 0.93, 0.97, 1.02, 1.05];
export const SIM_REPLIES = 2;

export function allQuotes(s: FlowState): Quote[] {
  const out: Quote[] = DATA.quotes.slice();
  DATA.leads.forEach((l) => {
    const x = s.sent[l.id];
    if (x) {
      const sim = !!s.simq[l.id], base = AVG_PREM[l.bt] || 5000;
      out.unshift({ ...l, stage: 'open', lr: '', fel: 0, isNew: true, subs: x.map((m, i) => (sim && i < SIM_REPLIES
        ? { m, sd: DATA.T, el: 0, s: 'quoted' as const, p: Math.round(base * SIM_FAC[(hash(l.id) + 2 * i) % 5]), d: 0 }
        : { m, sd: DATA.T, el: 0, s: 'wait' as const, p: null, d: null })) });
    }
  });
  return out.map((q) => {
    const ex = s.extra[q.id];
    return ex ? { ...q, subs: q.subs.concat(ex.map((m) => ({ m, sd: DATA.T, el: 0, s: 'wait' as const, p: null, d: null }))) } : q;
  });
}

export interface QuoteView {
  nq: number; nd: number; nw: number; nv: number; unver: number; late: number; best: number | null;
  stage: 'open' | 'lost' | 'bound'; el: number; att: Attention | null; resp: number;
}

export function quoteView(s: FlowState, q: Quote): QuoteView {
  let nq = 0, nd = 0, nw = 0, nv = 0, unver = 0, best: number | null = null;
  const late: Quote['subs'] = [];
  q.subs.forEach((x) => {
    const k = q.id + x.m;
    if (x.s === 'quoted') { nq++; if (s.verified[k]) nv++; else unver++; if (best === null || (x.p as number) < best) best = x.p; }
    else if (x.s === 'declined') nd++;
    else if (x.s === 'wait') { nw++; if (bdays(x.sd) >= 5 && !s.follow[k]) late.push(x); }
  });
  const stage = s.bound[q.id] ? 'bound' : q.stage;
  const dec = s.decision[q.id];
  let att: Attention | null = null;
  if (stage === 'open') {
    // Plain wording, no insurer names: names appear only when the producer opens the detail.
    if (late.length) att = A('No reply from ' + (late.length > 1 ? late.length + ' insurers' : 'an insurer') + ' after 5 business days', 'Sent ' + dday(late[0].sd) + ', ' + bdays(late[0].sd) + ' business days ago, and no answer yet', 'Send a reminder', 'red');
    else if (unver) att = A(unver + ' quote' + (unver > 1 ? 's' : '') + ' to check', 'A quote stays “not yet checked” until you review the price, limits and exclusions', 'Check the quote' + (unver > 1 ? 's' : ''), 'amber');
    else if (nv && !s.shared[q.id]) att = A('Checked quotes not yet sent to ' + firstName(q.ct), nv + ' checked quote' + (nv > 1 ? 's' : '') + ' ready to share', 'Share with ' + firstName(q.ct), 'amber');
    else if (dec && dec !== 'none' && !s.bound[q.id]) att = A(firstName(q.ct) + ' said yes; policy not confirmed yet', 'Saying yes does not start cover. The policy starts when you record the insurer’s policy number.', 'Record the policy number', 'amber');
  }
  return { nq, nd, nw, nv, unver, late: late.length, best, stage, el: q.fel, att, resp: nq + nd };
}

// ---------- renewals ----------
export function allRen(s: FlowState): Renewal[] {
  const out: Renewal[] = DATA.ren.slice();
  allQuotes(s).forEach((q) => {
    if (s.bound[q.id]) {
      const m = s.decision[q.id] as MarketId, sub = q.subs.filter((x) => x.m === m)[0];
      out.unshift({ id: q.id, co: q.co, ct: q.ct, bt: q.bt, st: q.st, lob: 'New policy', car: DATA.mn[m], pr: q.pr, prem: sub && sub.p ? sub.p : 0, inc: 0, yrs: 0, pol: 1, cl: q.cl, rd: '2027-11-30', dtr: 365, ct2: true, fc: null, isNew: true, polno: s.polno[q.id] || '' });
    }
  });
  return out;
}

export interface RenView { risk: string[]; att: Attention | null; contacted: boolean }

export function renView(s: FlowState, p: Renewal): RenView {
  const risk: string[] = [];
  if (p.isNew) return { risk: [], att: null, contacted: true };
  if (p.car === 'Kestrel Insurance') risk.push('This insurer isn’t on our list, so we can’t check its rules. Kestrel lost 7 of 7 renewals this year.');
  if (p.pol === 1 && p.inc >= 15) risk.push('Only one policy with us and the price is up 15% or more: 50.3% of these customers left this year (169 cases).');
  if (p.inc >= 20) risk.push('Price up 20% or more: 31.7% of these customers were lost.');
  if (p.inc >= 10 && !p.ct2) risk.push('Price up 10% or more and nobody has called yet: 27.6% of these were lost (63 of 228).');
  const contacted = p.ct2 || !!s.rmsg[p.id];
  const att = risk.length && !contacted && p.dtr <= 60 ? A('Renews in ' + p.dtr + ' days; price up ' + p.inc + '%', risk[0], 'Call ' + firstName(p.ct) + ' and look at other insurers') : null;
  return { risk, att, contacted };
}

// ---------- everything derived, in one place ----------
export type LeadRow = (Lead & { v: LeadView; sub: false }) | (Quote & { v: LeadView; qv: QuoteView; sub: true });
export type QuoteRow = Quote & { v: QuoteView };
export type RenRow = Renewal & { v: RenView };

export function derive(s: FlowState) {
  const newLeads: LeadRow[] = DATA.leads.filter((l) => !s.sent[l.id]).map((l) => ({ ...l, v: leadView(s, l), sub: false as const }));
  const quotes: QuoteRow[] = allQuotes(s).map((q) => ({ ...q, v: quoteView(s, q) }));
  const subLeads: LeadRow[] = quotes.map((q) => ({ ...q, v: leadView(s, q), qv: q.v, sub: true as const }));
  const ren: RenRow[] = allRen(s).map((p) => ({ ...p, v: renView(s, p) }));
  const qOpen = quotes.filter((q) => q.v.stage === 'open');
  return { newLeads, quotes, subLeads, ren, qOpen };
}
export type Derived = ReturnType<typeof derive>;
