// ---------- appetite rules (from Market_Appetite_Sources) ----------
var RULES = {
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
M15: { bt: ['Office', 'Retail', 'Restaurant'], st: ['GA', 'NC', 'FL'], max: 5000000, src: 'A023' }
};
var CRIT = { Restaurant: ['Liquor or specialty sales', 'Revenue breakdown', 'Current insurer'], Contractor: ['Payroll by class', 'Subcontractor costs', 'Current insurer'], Retail: ['Revenue breakdown', 'Square footage', 'Current insurer'], Office: ['Revenue breakdown', 'Employee count', 'Current insurer'], 'Auto Repair': ['Vehicle count', 'Revenue breakdown', 'Current insurer'] };
var FIELDS = ['Payroll by class', 'Loss runs (3 years)', 'Current insurer', 'Years in business', 'FEIN', 'Square footage', 'Revenue breakdown', 'Employee count', 'Building age', 'Sprinklers', 'Subcontractor costs', 'Prior claims detail', 'Business address', 'Ownership', 'Hours of operation', 'Safety program', 'Vehicle count', 'Contract types', 'Website', 'Operations description', 'Requested limits', 'Effective date', 'Mailing address', 'Contact phone', 'Liquor or specialty sales'];
var AIFILL = { 'Years in business': 1, 'Square footage': 1, 'Employee count': 1, 'Building age': 1, 'Business address': 1, 'Hours of operation': 1, 'Website': 1, 'Operations description': 1, 'Mailing address': 1, 'Contact phone': 1, 'Ownership': 1 };
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var C = { navy: '#242B3E', tan: '#B08D5E', tant: '#7A5A2E', ltan: '#F3ECE2', slate: '#5A6577', bg: '#FBFBF9', line: '#E4E0D8' };

function money(v) { return '$' + Math.round(v).toLocaleString('en-US'); }
function mshort(v) { return v >= 1000000 ? '$' + (v / 1000000).toFixed(1).replace('.0', '') + 'M' : '$' + Math.round(v / 1000) + 'k'; }
function dshort(s) { var p = s.split('-'); return parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1] + ' ' + p[0]; }
function dday(s) { var p = s.split('-'); return parseInt(p[2], 10) + ' ' + MON[parseInt(p[1], 10) - 1]; }
function dt(s) { return new Date(s + 'T00:00:00Z'); }
function addDays(s, n) { var d = dt(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function ago(s) { var n = Math.round((dt(DATA.T) - dt(s)) / 86400000); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; }
function bdays(s) { var d = dt(s), e = dt(DATA.T), n = 0; while (d < e) { d.setUTCDate(d.getUTCDate() + 1); var w = d.getUTCDay(); if (w !== 0 && w !== 6) n++; } return n; }
function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 100003; } return h; }
function chip(on) { return on ? { bg: C.navy, fg: '#FFFFFF', bd: C.navy } : { bg: '#FFFFFF', fg: C.navy, bd: '#CFC8BC' }; }
function tag(k) {
  return k === 'red' ? { tbg: '#FDE8E7', tfg: '#9B1C1C' } : k === 'amber' ? { tbg: '#FDF3DC', tfg: '#7A4E0B' } : k === 'green' ? { tbg: '#E3F4E8', tfg: '#1E5E34' } : k === 'tan' ? { tbg: C.ltan, tfg: C.tant } : k === 'navy' ? { tbg: '#E6E8EE', tfg: C.navy } : { tbg: '#EEECE8', tfg: '#4A4F5C' };
}
function ev(id) { var e = DATA.ev[id]; return e ? { line: e.type + ' · ' + e.frm + ' · received ' + dshort(e.date), x: '“' + e.x + '”' } : { line: '', x: '' }; }
function qrate(m, bt) { var x = (DATA.qr[m] || {})[bt]; return x ? x : [0, 0]; }
function fieldsMissing(l) { var n = Math.round(25 * (1 - l.intake / 100)); return FIELDS.slice().sort(function (a, b) { return hash(l.id + a) - hash(l.id + b); }).slice(0, n); }
function reqFor(m, bt) { var r = (CRIT[bt] || []).slice(); (RULES[m].req || []).forEach(function (f) { if (r.indexOf(f) < 0) r.push(f); }); return r; }

// eligibility of one market for one risk: eligible | review | ineligible
function elig(m, bt, st, rev) {
  var r = RULES[m], name = DATA.mn[m];
  if (r.closed && r.closed[bt]) return { s: 'ineligible', reason: r.closed[bt].why, src: r.closed[bt].src, next: 'Exclude' };
  if (r.bt.indexOf(bt) < 0) return { s: 'ineligible', reason: 'Doesn’t write ' + bt.toLowerCase() + ' risks', src: r.src, next: 'Exclude' };
  if (r.st.indexOf(st) < 0) return { s: 'ineligible', reason: 'Doesn’t write in ' + st + ' (' + r.st.join(', ') + ' only)', src: r.src, next: 'Exclude' };
  if (rev && rev > r.max) return { s: 'ineligible', reason: 'Over its ' + mshort(r.max) + ' sales limit', src: r.src, next: 'Exclude' };
  var size = rev ? ', ' + mshort(rev) + ' is under its ' + mshort(r.max) + ' limit' : '';
  var ok = 'Writes ' + bt.toLowerCase() + ' in ' + st + size;
  if (r.reviewBt && r.reviewBt[bt]) return { s: 'review', reason: r.reviewBt[bt].why, src: r.src, src2: r.reviewBt[bt].src, next: 'Request confirmation' };
  if (r.review) return { s: 'review', reason: ok + '. ' + r.review, src: r.src, next: 'Request confirmation' };
  return { s: 'eligible', reason: ok, src: r.src, next: 'Submit' };
}
function marketsFor(bt, st, rev, missing) {
  return Object.keys(RULES).map(function (m) {
    var e = elig(m, bt, st, rev), q = qrate(m, bt), req = reqFor(m, bt);
    var gaps = missing ? req.filter(function (f) { return missing.indexOf(f) >= 0; }) : [];
    return { m: m, name: DATA.mn[m], e: e, q: q, rate: q[1] ? q[0] / q[1] : 0, gaps: gaps };
  }).sort(function (a, b) { var o = { eligible: 0, review: 1, ineligible: 2 }; return o[a.e.s] - o[b.e.s] || b.rate - a.rate; });
}
function A(why, evd, next, kind) { return { why: why, ev: evd, next: next, kind: kind || 'red' }; }

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      tab: 'dash', open: null, more: false, limit: 20,
      fl: { chip: 'all', stage: 'new', bt: 'All types', st: 'All states', src: 'All sources' },
      fq: { chip: 'open', bt: 'All types', st: 'All states', src: 'All sources' },
      fr: { chip: 'all', bt: 'All types', st: 'All states', sort: 'soon' },
      filled: {}, asked: {}, chan: {}, sel: {}, sent: {}, conf: {},
      follow: {}, verified: {}, extra: {}, share: {}, shareAck: {}, shared: {}, decision: {}, polno: {}, bindAck: {}, bound: {},
      rmsg: {}, rchan: {}, rsel: {}, rsent: {}, rver: {}, rack: {}, rshare: {}, rout: {}
    };
  }
  go(tab, chip) {
    var s = { tab: tab, open: null, more: false, limit: 20 };
    var key = { leads: 'fl', quotes: 'fq', ren: 'fr' }[tab];
    if (key && chip) s[key] = Object.assign({}, this.state[key], { chip: chip });
    this.setState(s); if (this.scroller) this.scroller.scrollTop = 0;
  }
  setF(key, field, val) { var f = Object.assign({}, this.state[key]); f[field] = val; this.setState({ [key]: f, limit: 20 }); }
  openItem(tab, id) { this.setState({ tab: tab, open: id }); if (this.scroller) this.scroller.scrollTop = 0; }
  put(key, id, val) { var o = Object.assign({}, this.state[key]); o[id] = val === undefined ? true : val; this.setState({ [key]: o }); }

  // ---------- leads ----------
  leadView(l) {
    var s = this.state, miss = fieldsMissing(l), filled = !!s.filled[l.id];
    var aiF = miss.filter(function (f) { return AIFILL[f]; });
    var left = filled ? miss.filter(function (f) { return !AIFILL[f]; }) : miss;
    var intake = Math.round(100 * (25 - left.length) / 25);
    var mk = marketsFor(l.bt, l.st, l.rev, left);
    var cand = mk.filter(function (m) { return m.e.s !== 'ineligible'; });
    var critSet = {}; (CRIT[l.bt] || []).forEach(function (f) { critSet[f] = 1; }); cand.forEach(function (m) { (RULES[m.m].req || []).forEach(function (f) { critSet[f] = 1; }); });
    var crit = left.filter(function (f) { return critSet[f]; });
    var assess = cand.filter(function (m) { return m.gaps.length === 0; }).length;
    var nElig = mk.filter(function (m) { return m.e.s === 'eligible'; }).length;
    var att = null;
    if (nElig + cand.length === 0) att = A('No market eligible under recorded rules', '15 markets checked for ' + l.bt.toLowerCase() + ' in ' + l.st + ' at ' + mshort(l.rev), 'Place by hand or ask a wholesaler');
    else if (crit.length) att = A(crit.length + ' critical field' + (crit.length > 1 ? 's' : '') + ' missing', crit.join(', ') + ': needed by ' + (cand.length - assess) + ' of ' + cand.length + ' candidate markets', 'Request information from the customer');
    else if (nElig === 0) att = A('Only needs-review markets', 'No market is eligible on written, current rules', 'Request confirmation from a market');
    return { miss: miss, aiF: aiF, left: left, intake: intake, mk: mk, cand: cand, crit: crit, assess: assess, nElig: nElig, att: att, ready: crit.length === 0 && nElig > 0 };
  }
  // ---------- quotes ----------
  allQuotes() {
    var s = this.state, out = DATA.quotes.slice();
    DATA.leads.forEach(function (l) {
      var x = s.sent[l.id];
      if (x) out.unshift(Object.assign({}, l, { stage: 'open', lr: '', fel: 0, isNew: true, subs: x.map(function (m) { return { m: m, sd: DATA.T, el: 0, s: 'wait', p: null, d: null }; }) }));
    });
    return out.map(function (q) {
      var ex = s.extra[q.id];
      return ex ? Object.assign({}, q, { subs: q.subs.concat(ex.map(function (m) { return { m: m, sd: DATA.T, el: 0, s: 'wait', p: null, d: null }; })) }) : q;
    });
  }
  quoteView(q) {
    var s = this.state, nq = 0, nd = 0, nw = 0, nv = 0, late = [], unver = 0, best = null;
    q.subs.forEach(function (x) {
      var k = q.id + x.m;
      if (x.s === 'quoted') { nq++; if (s.verified[k]) nv++; else unver++; if (best === null || x.p < best) best = x.p; }
      else if (x.s === 'declined') nd++;
      else if (x.s === 'wait') { nw++; if (bdays(x.sd) >= 5 && !s.follow[k]) late.push(x); }
    });
    var stage = s.bound[q.id] ? 'bound' : q.stage;
    var dec = s.decision[q.id];
    var att = null;
    if (stage === 'open') {
      if (late.length) att = A('No market response after 5 business days', DATA.mn[late[0].m] + ' submitted ' + dday(late[0].sd) + ', ' + bdays(late[0].sd) + ' business days ago' + (late.length > 1 ? ' (+' + (late.length - 1) + ' more)' : ''), 'Review or send a follow-up');
      else if (unver) att = A(unver + ' quote' + (unver > 1 ? 's' : '') + ' received, not verified', 'Quotes stay unverified until you check premium, limits and exclusions', 'Verify the quotes', 'amber');
      else if (nv && !s.shared[q.id]) att = A('Verified quotes not yet with the customer', nv + ' verified quote' + (nv > 1 ? 's' : '') + ' ready', 'Review and share with ' + q.ct.split(' ')[0], 'amber');
      else if (dec && dec !== 'none' && !s.bound[q.id]) att = A('Customer accepted; bind not recorded', q.ct.split(' ')[0] + ' accepted ' + DATA.mn[dec], 'Record the bind', 'amber');
    }
    return { nq: nq, nd: nd, nw: nw, nv: nv, unver: unver, late: late.length, best: best, stage: stage, el: q.fel, att: att, resp: nq + nd };
  }
  // ---------- renewals ----------
  allRen() {
    var s = this.state, out = DATA.ren.slice();
    this.allQuotes().forEach(function (q) {
      if (s.bound[q.id]) { var m = s.decision[q.id], sub = q.subs.filter(function (x) { return x.m === m; })[0];
        out.unshift({ id: q.id, co: q.co, ct: q.ct, bt: q.bt, st: q.st, lob: 'New policy', car: DATA.mn[m], pr: q.pr, prem: sub && sub.p ? sub.p : 0, inc: 0, yrs: 0, pol: 1, cl: q.cl, rd: '2027-11-30', dtr: 365, ct2: true, fc: null, isNew: true, polno: s.polno[q.id] || '' }); }
    });
    return out;
  }
  renView(p) {
    var s = this.state, risk = [];
    if (p.isNew) return { risk: [], att: null, contacted: true };
    if (p.car === 'Kestrel Insurance') risk.push('Carrier isn’t in our market list, so its appetite can’t be checked. Kestrel lost 7 of 7 renewals this year.');
    if (p.pol === 1 && p.inc >= 15) risk.push('One policy with us and a 15%+ increase: 50.3% of these left this year (n=169).');
    if (p.inc >= 20) risk.push('Premium up 20% or more: 31.7% of these were lost.');
    if (p.inc >= 10 && !p.ct2) risk.push('Premium up 10%+ with no contact yet: 27.6% were lost (63 of 228).');
    var contacted = p.ct2 || !!s.rmsg[p.id];
    var att = risk.length && !contacted && p.dtr <= 60 ? A('Renews in ' + p.dtr + ' days; premium ' + (p.inc >= 0 ? '+' : '') + p.inc + '%', risk[0], 'Contact ' + p.ct.split(' ')[0] + ' and explore alternatives') : null;
    return { risk: risk, att: att, contacted: contacted };
  }
  filt(list, f) { return list.filter(function (x) { return (f.bt === 'All types' || x.bt === f.bt) && (f.st === 'All states' || x.st === f.st) && (!f.src || f.src === 'All sources' || !x.src || x.src === f.src); }); }
  sel(key, field) { var self = this; return { val: this.state[key][field], change: function (e) { self.setF(key, field, e.target.value); } }; }
  chips(key, defs) { var self = this, f = this.state[key]; return defs.map(function (d) { var c = chip(f.chip === d[0]); return { label: d[1] + ' · ' + d[2], bg: c.bg, fg: c.fg, bd: c.bd, on: f.chip === d[0] ? 'true' : 'false', pick: function () { self.setF(key, 'chip', d[0]); } }; }); }
  attOut(a) { if (!a) return { has: false, why: '', ev: '', next: '', tbg: '', tfg: '' }; var t = tag(a.kind); return { has: true, why: a.why, ev: a.ev, next: a.next, tbg: t.tbg, tfg: t.tfg }; }
  mkCard(m, opts) {
    var e = m.e, k = e.s === 'eligible' ? 'green' : e.s === 'review' ? 'amber' : 'grey', t = tag(k), E1 = ev(e.src), E2 = e.src2 ? ev(e.src2) : null;
    var lbl = e.s === 'eligible' ? 'Eligible under recorded rules' : e.s === 'review' ? 'Needs review' : 'Ineligible under recorded rules';
    return Object.assign({ name: m.name, stat: lbl, tbg: t.tbg, tfg: t.tfg, reason: e.reason, evLine: E1.line, evX: E1.x, has2: !!E2, ev2Line: E2 ? E2.line : '', ev2X: E2 ? E2.x : '',
      rate: m.q[1] ? 'History: quoted ' + m.q[0] + ' of ' + m.q[1] + ' ' + (opts.bt || '').toLowerCase() + ' submissions' : 'History: no past submissions of this type', next: 'Next: ' + e.next,
      gaps: m.gaps && m.gaps.length ? 'Can’t assess yet: needs ' + m.gaps.join(', ').toLowerCase() : '', hasGaps: !!(m.gaps && m.gaps.length) }, opts.extra || {});
  }

  renderVals() {
    var s = this.state, self = this, tab = s.tab, open = s.open;
    var V = { scrollRef: function (el) { self.scroller = el; }, logo: '/_blob/2f10a35f77cb5e33716faad35c100edc' };
    V.nav = [['dash', 'Today'], ['leads', 'Leads'], ['quotes', 'Quotes'], ['ren', 'Renewals']].map(function (n) { var on = tab === n[0]; return { label: n[1], fg: on ? C.navy : C.slate, w: on ? '700' : '500', bar: on ? C.tan : 'transparent', cur: on ? 'page' : 'false', go: function () { self.go(n[0]); } }; });

    var newLeads = DATA.leads.filter(function (l) { return !s.sent[l.id]; }).map(function (l) { return Object.assign({}, l, { v: self.leadView(l), sub: false }); });
    var quotes = this.allQuotes().map(function (q) { return Object.assign({}, q, { v: self.quoteView(q) }); });
    var subLeads = quotes.map(function (q) { return Object.assign({}, q, { v: self.leadView(q), qv: q.v, sub: true }); });
    var ren = this.allRen().map(function (p) { return Object.assign({}, p, { v: self.renView(p) }); });
    var qOpen = quotes.filter(function (q) { return q.v.stage === 'open'; });

    // ---------- Today ----------
    V.isDash = tab === 'dash';
    var lAtt = newLeads.filter(function (l) { return l.v.att; }), qAtt = qOpen.filter(function (q) { return q.v.att; }), rAtt = ren.filter(function (p) { return p.v.att; });
    var overdue = qOpen.filter(function (q) { return q.v.late > 0; });
    V.attLeads = lAtt.length; V.attQuotes = qAtt.length; V.attRen = rAtt.length; V.overdue = overdue.length;
    V.goLeads = function () { self.go('leads', 'att'); }; V.goQuotes = function () { self.go('quotes', 'att'); }; V.goRen = function () { self.go('ren', 'att'); }; V.goOver = function () { self.go('quotes', 'late'); };
    var pri = [];
    rAtt.slice().sort(function (a, b) { return a.dtr - b.dtr; }).slice(0, 1).forEach(function (p) { pri.push({ kind: 'Renewal', co: p.co, a: p.v.att, go: function () { self.openItem('ren', p.id); } }); });
    overdue.slice(0, 1).forEach(function (q) { pri.push({ kind: 'Quote', co: q.co, a: q.v.att, go: function () { self.openItem('quotes', q.id); } }); });
    lAtt.slice(0, 1).forEach(function (l) { pri.push({ kind: 'Lead', co: l.co, a: l.v.att, go: function () { self.openItem('leads', l.id); } }); });
    V.pri = pri.map(function (x) { return { kind: x.kind, co: x.co, why: x.a.why, ev: x.a.ev, next: x.a.next, go: x.go }; });
    V.nNew = newLeads.length; V.nOpen = qOpen.length; V.nRen = ren.filter(function (p) { return !p.isNew; }).length;
    var chased = 0; qOpen.forEach(function (q) { q.subs.forEach(function (x) { if (x.s === 'wait' && x.el >= 3) chased++; }); }); V.aiChased = chased;

    // ---------- Leads list ----------
    var fl = s.fl, lbase = fl.stage === 'new' ? newLeads : fl.stage === 'sub' ? subLeads.filter(function (l) { return l.qv.stage === 'open'; }) : newLeads.concat(subLeads);
    var lf = this.filt(lbase, fl);
    var ltest = { all: function () { return true; }, att: function (l) { return !l.sub && l.v.att; }, crit: function (l) { return l.v.crit.length > 0; }, ready: function (l) { return !l.sub && l.v.ready; }, inc: function (l) { return l.v.intake < 70; } };
    V.lchips = this.chips('fl', [['all', 'All', lf.length], ['att', 'At risk', lf.filter(ltest.att).length], ['crit', 'Critical fields missing', lf.filter(ltest.crit).length], ['ready', 'Ready to submit', lf.filter(ltest.ready).length], ['inc', 'Incomplete (<70%)', lf.filter(ltest.inc).length]]);
    var lshow = lf.filter(ltest[fl.chip]).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    V.stages = [['new', 'New'], ['sub', 'Submitted'], ['allst', 'All stages']].map(function (x) { var on = fl.stage === x[0], c = chip(on); return { label: x[1], bg: c.bg, fg: c.fg, bd: c.bd, on: on ? 'true' : 'false', pick: function () { self.setF('fl', 'stage', x[0]); } }; });
    V.showLeadList = tab === 'leads' && !open; V.lcount = lshow.length;
    V.lrows = lshow.slice(0, s.limit).map(function (l) {
      var a = self.attOut(l.sub ? null : l.v.att), st = l.sub ? tag('navy') : l.v.att ? tag('red') : tag('green');
      return { co: l.co, ct: l.ct, meta: l.bt + ' · ' + l.st + ' · ' + mshort(l.rev) + ' sales', sub: l.src + ' · received ' + ago(l.date) + ' · ' + l.pr,
        intake: l.v.intake + '% complete · ' + l.v.crit.length + ' critical missing · ' + l.v.assess + ' markets assessable', bar: l.v.intake + '%', barc: l.v.intake < 70 ? '#B42318' : C.navy,
        flag: l.sub ? 'Submitted · ' + l.subs.length + ' markets' : l.v.att ? 'At risk' : 'Ready to submit', tbg: st.tbg, tfg: st.tfg, a: a, open: function () { self.openItem('leads', l.id); } };
    });
    V.lmore = lshow.length > s.limit; V.showMore = function () { self.setState({ limit: s.limit + 20 }); };
    V.back = function () { self.setState({ open: null }); };

    // ---------- Lead detail ----------
    var L = tab === 'leads' && open ? newLeads.concat(subLeads).filter(function (l) { return l.id === open; })[0] : null;
    V.showLeadDetail = !!L;
    if (L) {
      var v = L.v, first = L.ct.split(' ')[0], ch = s.chan[L.id] || 'text', sel = s.sel[L.id];
      if (!sel) { sel = {}; v.mk.filter(function (m) { return m.e.s === 'eligible'; }).slice(0, 4).forEach(function (m) { sel[m.m] = true; }); }
      var subM = {}; if (L.sub) L.subs.forEach(function (x) { subM[x.m] = x; });
      V.L = { co: L.co, ct: L.ct, first: first, meta: L.bt + ' · ' + L.st + ' · ' + money(L.rev) + ' sales · ' + L.emp + ' employees', sub: 'Lead ' + L.id + ' · ' + L.src + ' · received ' + dshort(L.date) + ' · producer ' + L.pr,
        facts: L.yrs + ' years in business · ' + L.cl + ' claims in 3 years', pct: v.intake + '%', bar: v.intake + '%', barc: v.intake < 70 ? '#B42318' : C.navy,
        nCrit: v.crit.length, critTxt: v.crit.length ? v.crit.join(' · ') : 'None', hasCrit: v.crit.length > 0, assess: v.assess + ' of ' + v.cand.length,
        nLeft: v.left.length, other: v.left.filter(function (f) { return v.crit.indexOf(f) < 0; }).slice(0, 6).join(' · '), hasOther: v.left.length > v.crit.length,
        canFill: !s.filled[L.id] && v.aiF.length > 0 && !L.sub, nAi: v.aiF.length, filled: !!s.filled[L.id],
        fill: function () { self.put('filled', L.id); }, unfill: function () { self.put('filled', L.id, false); },
        isSub: !!L.sub, notSub: !L.sub, nSub: L.sub ? L.subs.length : 0, goQ: function () { self.openItem('quotes', L.id); },
        needAsk: v.crit.length + v.left.length > 0 && !s.asked[L.id] && !L.sub, asked: !!s.asked[L.id] };
      V.L.a = this.attOut(L.sub ? null : v.att);
      var askList = (v.crit.length ? v.crit : v.left).slice(0, 3).join(', ').toLowerCase();
      var msgs = { text: 'Hi ' + first + ', it’s Dave at Renegade Insurance. To get ' + L.co + ' quotes from more insurers, I need: ' + askList + '. Reply here or tap the link to answer in 2 minutes.',
        email: 'Subject: A few details for your ' + L.co + ' quote\n\nHi ' + first + ',\n\nInsurers turn down applications with gaps. These details will get you more quotes: ' + askList + '.\n\nReply to this email or use the secure link. Happy to call if easier.\n\nDave, Renegade Insurance',
        call: 'Call script\n1. Thank ' + first + ' for the enquiry.\n2. “To get you more quotes, I need: ' + askList + '.”\n3. Offer to request loss runs from the current insurer.\n4. Agree when you’ll follow up.' };
      V.L.chans = [['text', 'Text'], ['email', 'Email'], ['call', 'Call script']].map(function (c) { var k = chip(ch === c[0]); return { label: c[1], bg: k.bg, fg: k.fg, bd: k.bd, on: ch === c[0] ? 'true' : 'false', pick: function () { self.put('chan', L.id, c[0]); } }; });
      V.L.msg = msgs[ch]; V.L.sendLabel = ch === 'call' ? 'Call ' + first + ' and log it' : ch === 'email' ? 'Send email to ' + first : 'Send text to ' + first;
      V.L.ask = function () { self.put('asked', L.id, ch); }; V.L.askedTxt = s.asked[L.id] === 'call' ? 'Call logged by you.' : 'Sent by you. Answers fill the application as they arrive.';
      var cards = function (st) {
        return v.mk.filter(function (m) { return m.e.s === st; }).map(function (m) {
          var on = !!sel[m.m], sx = subM[m.m], conf = s.conf[L.id + m.m];
          var c = self.mkCard(m, { bt: L.bt, extra: { on: on ? 'true' : 'false', bd: on ? C.navy : C.line, tick: on ? C.navy : '#FFFFFF',
            submitted: !!sx, subTxt: sx ? 'Submitted ' + dday(sx.sd) + ' · ' + (sx.s === 'quoted' ? 'quote received' : sx.s === 'declined' ? 'declined' : sx.s === 'none' ? 'no response' : 'awaiting response') : '',
            canPick: !sx && !L.sub, toggle: function () { var x = Object.assign({}, sel); x[m.m] = !on; self.put('sel', L.id, x); },
            canConf: st === 'review' && !conf, confd: !!conf, askConf: function () { self.put('conf', L.id + m.m); } } });
          return c;
        });
      };
      V.L.elig = cards('eligible'); V.L.rev = cards('review'); V.L.inel = v.mk.filter(function (m) { return m.e.s === 'ineligible'; }).map(function (m) { var E = ev(m.e.src); return { name: m.name, reason: m.e.reason, src: E.line }; });
      V.L.nElig = V.L.elig.length; V.L.nRev = V.L.rev.length; V.L.nInel = V.L.inel.length; V.L.hasRev = V.L.nRev > 0; V.L.none = V.L.nElig + V.L.nRev === 0;
      V.L.showInel = !!s.more; V.L.toggleInel = function () { self.setState({ more: !s.more }); }; V.L.inelLbl = (s.more ? 'Hide' : 'Show') + ' ' + V.L.nInel + ' ineligible markets';
      var chosen = v.mk.filter(function (m) { return sel[m.m] && m.e.s !== 'ineligible'; });
      V.L.nSel = chosen.length; V.L.canSend = chosen.length > 0 && !L.sub;
      V.L.send = function () { self.put('sent', L.id, chosen.map(function (m) { return m.m; })); self.setState({ open: null, tab: 'quotes' }); self.setState({ open: L.id }); };
    }

    // ---------- Quotes list ----------
    var fq = s.fq, qf = this.filt(quotes, fq);
    var qt = { open: function (q) { return q.v.stage === 'open'; }, att: function (q) { return !!q.v.att; }, norep: function (q) { return q.v.stage === 'open' && q.v.resp === 0; }, multi: function (q) { return q.v.resp >= 2; },
      got: function (q) { return q.v.stage === 'open' && q.v.nq > 0; }, late: function (q) { return q.v.late > 0; }, review: function (q) { return q.v.stage === 'open' && q.v.nv > 0 && !s.shared[q.id]; }, bound: function (q) { return q.v.stage === 'bound'; }, lost: function (q) { return q.v.stage === 'lost'; } };
    V.qchips = this.chips('fq', [['open', 'Open', qf.filter(qt.open).length], ['att', 'At risk', qf.filter(qt.att).length], ['norep', 'No market response', qf.filter(qt.norep).length], ['got', 'Quote received', qf.filter(qt.got).length],
      ['multi', 'Multiple responses', qf.filter(qt.multi).length], ['late', 'Follow-up overdue', qf.filter(qt.late).length], ['review', 'Ready for customer review', qf.filter(qt.review).length], ['bound', 'Bound', qf.filter(qt.bound).length], ['lost', 'Lost', qf.filter(qt.lost).length]]);
    var qshow = qf.filter(qt[fq.chip]).sort(function (a, b) { if (!!a.isNew !== !!b.isNew) return a.isNew ? -1 : 1; return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    V.showQuoteList = tab === 'quotes' && !open; V.qcount = qshow.length;
    V.qrows = qshow.slice(0, s.limit).map(function (q) {
      var v = q.v, k = v.stage === 'bound' ? 'green' : v.stage === 'lost' ? 'grey' : v.att ? (v.att.kind === 'amber' ? 'amber' : 'red') : 'navy', t = tag(k);
      return { co: q.co, ct: q.ct, meta: q.bt + ' · ' + q.st + ' · ' + mshort(q.rev) + ' sales', counts: q.subs.length + ' submitted · ' + v.nq + ' quote' + (v.nq === 1 ? '' : 's') + ' · ' + v.nw + ' pending · ' + v.nd + ' declined',
        sub: (q.isNew ? 'Submitted today' : 'First submitted ' + v.el + ' days ago') + (v.best ? ' · lowest ' + money(v.best) : ''), flag: v.stage === 'bound' ? 'Bound' : v.stage === 'lost' ? 'Lost' : v.att ? 'Needs you' : 'In market', tbg: t.tbg, tfg: t.tfg,
        a: self.attOut(v.att), open: function () { self.openItem('quotes', q.id); } };
    });
    V.qmore = qshow.length > s.limit;

    // ---------- Quote detail ----------
    var Q = tab === 'quotes' && open ? quotes.filter(function (q) { return q.id === open; })[0] : null;
    V.showQuoteDetail = !!Q;
    if (Q) {
      var v2 = Q.v, qf1 = Q.ct.split(' ')[0], t2 = tag(v2.stage === 'bound' ? 'green' : v2.stage === 'lost' ? 'grey' : 'navy'), isOpen = v2.stage === 'open';
      V.Q = { co: Q.co, ct: Q.ct, first: qf1, meta: Q.bt + ' · ' + Q.st + ' · ' + money(Q.rev) + ' sales', sub: 'Lead ' + Q.id + ' · ' + Q.src + ' · producer ' + Q.pr,
        stage: v2.stage === 'bound' ? 'Bound' : v2.stage === 'lost' ? 'Lost' : 'Open', tbg: t2.tbg, tfg: t2.tfg,
        counts: Q.subs.length + ' submitted · ' + v2.nq + ' quote' + (v2.nq === 1 ? '' : 's') + ' · ' + v2.nw + ' pending · ' + v2.nd + ' declined',
        isLost: v2.stage === 'lost', lost: Q.lr || (v2.nq === 0 ? 'No market quoted' : 'Customer did not go ahead'), isBound: v2.stage === 'bound', isOpen: isOpen,
        recBound: v2.stage === 'bound' && !s.bound[Q.id], justBound: !!s.bound[Q.id], polno: s.polno[Q.id] || '', goRen: function () { self.openItem('ren', Q.id); }, goLead: function () { self.openItem('leads', Q.id); } };
      V.Q.a = this.attOut(v2.att);
      V.Q.subs = Q.subs.map(function (x) {
        var k = Q.id + x.m, bd = bdays(x.sd), ver = !!s.verified[k], fol = s.follow[k], st, kind, hist = [];
        hist.push({ h: dday(x.sd) + ' · submitted by producer' });
        if (x.el >= 3 && (x.s === 'wait' || x.s === 'none' || (x.d && x.d > 3))) hist.push({ h: dday(addDays(x.sd, 3)) + ' · follow-up sent by the assistant' });
        if (x.s === 'quoted') { hist.push({ h: dday(addDays(x.sd, x.d)) + ' · quote received ' + money(x.p) }); st = ver ? 'Quote verified · ' + money(x.p) : 'Quote received · verification pending'; kind = ver ? 'green' : 'amber'; }
        else if (x.s === 'declined') { hist.push({ h: dday(addDays(x.sd, x.d)) + ' · declined' }); st = 'Declined · reason not recorded'; kind = 'grey'; }
        else if (x.s === 'none') { st = 'No response after 10 days'; kind = 'grey'; }
        else { st = bd >= 3 && !fol ? 'Awaiting response · follow-up due' : 'Awaiting response · ' + bd + ' business days'; kind = bd >= 5 && !fol ? 'red' : 'navy'; }
        if (fol) hist.push({ h: 'Today · follow-up sent by you' });
        if (ver) hist.push({ h: 'Today · verified by you' });
        var t = tag(kind), m = { m: x.m, name: DATA.mn[x.m], e: elig(x.m, Q.bt, Q.st, Q.rev), q: qrate(x.m, Q.bt) };
        var E = ev(m.e.src);
        return { name: m.name, st: st, tbg: t.tbg, tfg: t.tfg, prem: x.s === 'quoted' ? money(x.p) : '', hist: hist, ap: 'Appetite: ' + (m.e.s === 'eligible' ? 'eligible' : m.e.s === 'review' ? 'needs review' : 'ineligible') + ' · ' + E.line,
          canFol: isOpen && x.s === 'wait' && bd >= 3 && !fol, fol: function () { self.put('follow', k); },
          canVer: isOpen && x.s === 'quoted' && !ver, ver: function () { self.put('verified', k); } };
      });
      var subbed = {}; Q.subs.forEach(function (x) { subbed[x.m] = 1; });
      V.Q.ready = isOpen ? marketsFor(Q.bt, Q.st, Q.rev, null).filter(function (m) { return m.e.s === 'eligible' && !subbed[m.m]; }).map(function (m) {
        return { name: m.name, why: m.e.reason, add: function () { var x = (s.extra[Q.id] || []).concat([m.m]); self.put('extra', Q.id, x); } }; }) : [];
      V.Q.hasReady = V.Q.ready.length > 0;
      var ver = Q.subs.filter(function (x) { return x.s === 'quoted' && s.verified[Q.id + x.m]; }).sort(function (a, b) { return a.p - b.p; });
      var shr = s.share[Q.id] || {};
      V.Q.hasVer = isOpen && ver.length > 0; V.Q.nVer = ver.length;
      V.Q.cmp = ver.length > 1 ? 'Lowest verified: ' + DATA.mn[ver[0].m] + ' at ' + money(ver[0].p) + '. Check that limits and exclusions match before you recommend one.' : 'One verified quote so far. You can share it now or wait for pending markets.';
      V.Q.vopts = ver.map(function (x) { var on = !!shr[x.m]; return { label: DATA.mn[x.m] + ' · ' + money(x.p), on: on ? 'true' : 'false', tick: on ? C.navy : '#FFFFFF', bd: on ? C.navy : C.line,
        pick: function () { if (s.shared[Q.id]) return; var y = Object.assign({}, shr); y[x.m] = !on; self.put('share', Q.id, y); } }; });
      var nShr = ver.filter(function (x) { return shr[x.m]; });
      V.Q.notShared = !s.shared[Q.id]; V.Q.shareAckTog = function () { self.put('shareAck', Q.id, !s.shareAck[Q.id]); };
      V.Q.canShare = nShr.length > 0 && !!s.shareAck[Q.id] && !s.shared[Q.id]; V.Q.shareHint = !(nShr.length > 0 && s.shareAck[Q.id]) && !s.shared[Q.id];
      V.Q.share = function () { self.put('shared', Q.id, nShr.map(function (x) { return x.m; })); };
      V.Q.isShared = !!s.shared[Q.id] && isOpen;
      V.Q.sharedTxt = s.shared[Q.id] ? 'Shared by you with ' + qf1 + ': ' + s.shared[Q.id].map(function (m) { return DATA.mn[m]; }).join(', ') : '';
      var dec = s.decision[Q.id];
      V.Q.decOpts = (s.shared[Q.id] || []).map(function (m) { return { label: qf1 + ' accepted ' + DATA.mn[m], pick: function () { self.put('decision', Q.id, m); } }; });
      V.Q.noDec = !dec; V.Q.decNone = function () { self.put('decision', Q.id, 'none'); };
      V.Q.declined = dec === 'none';
      V.Q.accepted = !!dec && dec !== 'none' && !s.bound[Q.id]; V.Q.accName = dec && dec !== 'none' ? DATA.mn[dec] : '';
      V.Q.setPol = function (e) { self.put('polno', Q.id, e.target.value); }; V.Q.bindTog = function () { self.put('bindAck', Q.id, !s.bindAck[Q.id]); };
      V.Q.canBind = !!s.bindAck[Q.id] && !!(s.polno[Q.id] || '').trim(); V.Q.bindHint = !V.Q.canBind;
      V.Q.bind = function () { self.put('bound', Q.id); };
    }

    // ---------- Renewals list ----------
    var fr = s.fr, rf = this.filt(ren, fr);
    var rt = { all: function () { return true; }, att: function (p) { return !!p.v.att; }, risk: function (p) { return p.v.risk.length > 0; }, soon: function (p) { return !p.isNew && p.dtr <= 45; }, inc: function (p) { return p.inc >= 10; },
      nc: function (p) { return !p.v.contacted; }, rem: function (p) { return !!s.rsent[p.id] && !s.rout[p.id]; }, done: function (p) { return !!s.rout[p.id]; }, newp: function (p) { return !!p.isNew; } };
    V.rchips = this.chips('fr', [['all', 'All', rf.length], ['att', 'Needs you', rf.filter(rt.att).length], ['risk', 'Retention risk', rf.filter(rt.risk).length], ['soon', 'Expiring ≤45 days', rf.filter(rt.soon).length], ['inc', 'Premium up 10%+', rf.filter(rt.inc).length],
      ['nc', 'Not contacted', rf.filter(rt.nc).length], ['rem', 'Re-marketing', rf.filter(rt.rem).length], ['done', 'Decision recorded', rf.filter(rt.done).length], ['newp', 'New policies', rf.filter(rt.newp).length]]);
    var rshow = rf.filter(rt[fr.chip]).sort(function (a, b) { return fr.sort === 'inc' ? b.inc - a.inc : a.dtr - b.dtr; });
    V.showRenList = tab === 'ren' && !open; V.rcount = rshow.length;
    V.rsort = this.sel('fr', 'sort');
    V.rrows = rshow.slice(0, s.limit).map(function (p) {
      var k = p.isNew ? 'green' : s.rout[p.id] ? 'navy' : p.v.att ? 'red' : p.v.risk.length ? 'amber' : 'grey', t = tag(k);
      var np = p.prem * (1 + p.inc / 100);
      return { co: p.co, ct: p.ct, meta: p.bt + ' · ' + p.st + ' · ' + p.lob + ' · ' + p.car, sub: p.isNew ? 'Bound today · renews 30 Nov 2027' : 'Expires ' + dshort(p.rd) + ' · ' + p.dtr + ' days left',
        price: p.isNew ? money(p.prem) + ' a year' : money(p.prem) + ' → ' + money(np) + ' (' + (p.inc >= 0 ? '+' : '') + p.inc + '%)',
        flag: p.isNew ? 'New policy' : s.rout[p.id] ? 'Decision recorded' : p.v.att ? 'Needs you' : p.v.risk.length ? 'Retention risk' : 'On track', tbg: t.tbg, tfg: t.tfg, a: self.attOut(p.v.att), open: function () { self.openItem('ren', p.id); } };
    });
    V.rmore = rshow.length > s.limit;

    // ---------- Renewal detail ----------
    var P = tab === 'ren' && open ? ren.filter(function (p) { return p.id === open; })[0] : null;
    V.showRenDetail = !!P;
    if (P) {
      var pf = P.ct.split(' ')[0], np2 = Math.round(P.prem * (1 + P.inc / 100)), rch = s.rchan[P.id] || 'call';
      var incM = Object.keys(DATA.mn).filter(function (m) { return P.car.indexOf(DATA.mn[m].split(' ')[0]) === 0; })[0];
      var inc = incM ? elig(incM, P.bt, P.st, 0) : null, incTxt, incK;
      if (!incM) { incTxt = 'No appetite record for ' + P.car + '. Ask the carrier to confirm it will renew.'; incK = 'red'; }
      else if (incM === 'M04' && P.bt === 'Contractor') { incTxt = 'Keystone renews existing contractor policies but writes no new ones (underwriter email, 21 Aug 2026).'; incK = 'amber'; }
      else if (inc.s === 'eligible') { incTxt = P.car + ' still writes ' + P.bt.toLowerCase() + ' in ' + P.st + ' · ' + ev(inc.src).line; incK = 'green'; }
      else if (inc.s === 'review') { incTxt = 'Needs review: ' + inc.reason; incK = 'amber'; }
      else { incTxt = 'Recorded rules: ' + inc.reason.toLowerCase() + '. Confirm the incumbent will renew.'; incK = 'red'; }
      var it = tag(incK);
      var hist = [];
      if (P.fc !== null && P.fc !== undefined && P.ct2) hist.push({ h: dday(addDays(P.rd, -P.fc)) + ' · first contact by producer' });
      if (s.rmsg[P.id]) hist.push({ h: 'Today · ' + (s.rmsg[P.id] === 'call' ? 'call logged' : s.rmsg[P.id] + ' sent') + ' by you' });
      if (s.rsent[P.id]) hist.push({ h: 'Today · re-marketed to ' + s.rsent[P.id].length + ' markets' });
      if (s.rshare[P.id]) hist.push({ h: 'Today · options shared with ' + pf });
      if (s.rout[P.id]) hist.push({ h: 'Today · decision recorded: ' + s.rout[P.id] });
      var nextAct = s.rout[P.id] ? 'Done: outcome recorded' : s.rshare[P.id] ? 'Record ' + pf + '’s decision' : s.rsent[P.id] ? 'Verify returned quotes' : P.v.contacted ? 'Re-market if the price is a concern' : 'Contact ' + pf + ' and explore alternatives';
      V.P = { co: P.co, ct: P.ct, first: pf, meta: P.bt + ' · ' + P.st + ' · ' + P.lob, sub: 'Policy ' + P.id + ' · producer ' + P.pr + ' · customer ' + P.yrs + ' years · ' + P.pol + (P.pol === 1 ? ' policy' : ' policies') + ' with us · ' + P.cl + ' claims in 12 months',
        rd: dshort(P.rd), dtr: P.isNew ? 'in 1 year' : P.dtr + ' days left', old: money(P.prem), nw: money(np2), inc: (P.inc >= 0 ? '+' : '') + P.inc + '%', car: P.car, incTxt: incTxt, itbg: it.tbg, itfg: it.tfg,
        isNew: !!P.isNew, notNew: !P.isNew, polno: P.polno || '', hasPol: !!P.polno, risks: P.v.risk.map(function (r) { return { r: r }; }), atRisk: P.v.risk.length > 0, ok: P.v.risk.length === 0 && !P.isNew,
        hist: hist, noHist: hist.length === 0, nextAct: nextAct };
      var why2 = P.inc >= 10 ? P.car + ' has raised the premium ' + P.inc + '%' : 'your policy renews soon';
      var rm = { call: 'Call script\n1. “Hi ' + pf + ', it’s Dave at Renegade Insurance. Your ' + P.lob + ' expires on ' + dshort(P.rd) + '.”\n2. Explain: ' + why2 + ', to ' + money(np2) + '.\n3. “I’m checking other insurers so you have options.”\n4. Ask about changes: staff, revenue, claims.\n5. Agree a time to go through the options.',
        text: 'Hi ' + pf + ', it’s Dave at Renegade Insurance. Your ' + P.lob + ' expires on ' + dshort(P.rd) + ' and ' + why2 + '. I’m checking other insurers for you. Can I call this week?',
        email: 'Subject: Your ' + P.lob + ' renewal, ' + dshort(P.rd) + '\n\nHi ' + pf + ',\n\nYour policy with ' + P.car + ' renews on ' + dshort(P.rd) + ' at ' + money(np2) + ' (' + V.P.inc + ').\n\nI’m checking other insurers so you have options before you decide. Could we talk this week?\n\nDave, Renegade Insurance' };
      V.P.chans = [['call', 'Call script'], ['text', 'Text'], ['email', 'Email']].map(function (c) { var k = chip(rch === c[0]); return { label: c[1], bg: k.bg, fg: k.fg, bd: k.bd, on: rch === c[0] ? 'true' : 'false', pick: function () { self.put('rchan', P.id, c[0]); } }; });
      V.P.msg = rm[rch]; V.P.sendLabel = rch === 'call' ? 'Call ' + pf + ' and log it' : rch === 'email' ? 'Send email to ' + pf : 'Send text to ' + pf;
      V.P.sendMsg = function () { self.put('rmsg', P.id, rch); }; V.P.msgOpen = !s.rmsg[P.id]; V.P.msgSent = !!s.rmsg[P.id];
      var alts = marketsFor(P.bt, P.st, 0, null).filter(function (m) { return m.m !== incM && m.e.s !== 'ineligible'; }), rs = s.rsel[P.id];
      if (!rs) { rs = {}; alts.filter(function (m) { return m.e.s === 'eligible'; }).slice(0, 3).forEach(function (m) { rs[m.m] = true; }); }
      V.P.alt = alts.map(function (m) { var on = !!rs[m.m]; return self.mkCard(m, { bt: P.bt, extra: { on: on ? 'true' : 'false', bd: on ? C.navy : C.line, tick: on ? C.navy : '#FFFFFF', toggle: function () { if (s.rsent[P.id]) return; var x = Object.assign({}, rs); x[m.m] = !on; self.put('rsel', P.id, x); } } }); });
      V.P.sizeNote = 'Size not checked: the renewal record has no revenue.';
      var rsl = alts.filter(function (m) { return rs[m.m]; });
      V.P.nAlt = rsl.length; V.P.canRem = rsl.length > 0 && !s.rsent[P.id]; V.P.remarket = function () { self.put('rsent', P.id, rsl.map(function (m) { return m.m; })); };
      V.P.rsent = !!s.rsent[P.id];
      var fac = [0.88, 0.93, 0.97, 1.02, 1.05];
      var rq = (s.rsent[P.id] || []).slice(0, 2).map(function (m, i) { return { m: m, p: Math.round(np2 * fac[(hash(P.id) + 2 * i) % 5]) }; });
      V.P.rq = rq.map(function (x) { var vk = P.id + x.m, vv = !!s.rver[vk]; var t = tag(vv ? 'green' : 'amber'); return { name: DATA.mn[x.m], prem: money(x.p), st: vv ? 'Verified' : 'Verification pending', tbg: t.tbg, tfg: t.tfg, canVer: !vv, ver: function () { self.put('rver', vk); } }; });
      V.P.nWait = Math.max(0, (s.rsent[P.id] || []).length - 2); V.P.cur = P.car + ' renewal: ' + money(np2);
      var nver = rq.filter(function (x) { return s.rver[P.id + x.m]; });
      V.P.anyVer = nver.length > 0; V.P.ackTog = function () { self.put('rack', P.id, !s.rack[P.id]); };
      V.P.canShare = nver.length > 0 && !!s.rack[P.id] && !s.rshare[P.id]; V.P.shareHint = !V.P.canShare && !s.rshare[P.id];
      V.P.share = function () { self.put('rshare', P.id, nver.map(function (x) { return x.m; })); }; V.P.shared = !!s.rshare[P.id]; V.P.notShared = !s.rshare[P.id];
      V.P.outs = [['Renewed with ' + P.car]].concat((s.rshare[P.id] || []).map(function (m) { return ['Moved to ' + DATA.mn[m]]; })).concat([['Lost to another agency']]).map(function (o) { return { label: o[0], pick: function () { self.put('rout', P.id, o[0]); } }; });
      V.P.noOut = !s.rout[P.id]; V.P.outTxt = s.rout[P.id] || ''; V.P.hasOut = !!s.rout[P.id];
      V.P.a = this.attOut(P.v.att);
    }
    V.toggleMore = function () { self.setState({ more: !s.more }); }; V.more = s.more; V.moreLabel = s.more ? 'Hide filters' : 'More filters';
    V.flBt = this.sel('fl', 'bt'); V.flSt = this.sel('fl', 'st'); V.flSrc = this.sel('fl', 'src');
    V.fqBt = this.sel('fq', 'bt'); V.fqSt = this.sel('fq', 'st'); V.fqSrc = this.sel('fq', 'src');
    V.frBt = this.sel('fr', 'bt'); V.frSt = this.sel('fr', 'st');
    var E = { L: ['chans', 'elig', 'rev', 'inel'], Q: ['subs', 'ready', 'vopts', 'decOpts'], P: ['chans', 'alt', 'rq', 'outs', 'risks', 'hist'] };
    Object.keys(E).forEach(function (k) { if (!V[k]) V[k] = {}; E[k].forEach(function (f) { if (!V[k][f]) V[k][f] = []; }); if (!V[k].a) V[k].a = { has: false }; });
    return V;
  }
}
