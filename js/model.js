/* Water and power of the campus. Every number that is not published is an assumption and is listed on the Guide page. */
(function (root) {
'use strict';
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], sum = a => a.reduce((x, y) => x + y, 0);
const RAIN = [17.4, 18.6, 28.4, 65, 221.8, 241.2, 422.6, 429.4, 293.1, 177, 78, 34.2]; /* mm, PAGASA normals, Clark */
const EVAP = [117, 126, 158, 171, 149, 117, 108, 104, 104, 113, 108, 108]; /* mm from open water, assumed */
const SUN = [0.98, 1.12, 1.22, 1.26, 1.1, 0.95, 0.86, 0.82, 0.86, 0.93, 0.94, 0.96]; /* share of the yearly mean, assumed */
const K = {
  fabGross: 4.75 * 3.785 / 0.35, /* million liters a day through one large fab: 4.75 million gallons of city water at 65 % recycling */
  packGross: 4, wue: 1.8, person: 60, fabMW: 200, packMW: 25, pue: 1.3, personKW: 0.5, rackKW: 136, gpu: 72,
  soak: 50, runoff: 0.6, roofRun: 0.9, sy: 0.15, roofHa: { fab: 6.5, pack: 2.2, dc: 1.2, rest: 8 }, pvHa: 2.1, floatHa: 1.2,
  co2: { gas: 0.37, grid: 0.7 }, gasGJ: 6.6, eff: 0.88, site: 1618.74, bcda: { lo: 65, hi: 90, mw: 3000 }, bangut: 51.6
};
const DEF = { ha: 500, fabs: 1, packs: 6, dc: 24, wet: true, pop: 40000, rec: 80, safe: true, wells: 4, lps: 20, hrs: 20, rech: 10.6, tm: 800, pond: 4, depth: 12, catch: 700, river: 0, use: 65, pvout: 3.8, float: 0, ground: 500, batt: 1200, gas: 350, smr: 0, grid: 100 };
function need(p) {
  const r = 1 - p.rec / 100, w = { fab: p.fabs * K.fabGross * r, pack: p.packs * K.packGross * r, dc: p.wet ? p.dc * 24 * K.wue / 1000 : 0, pop: p.pop * K.person / 1e6 }; w.all = w.fab + w.pack + w.dc + w.pop;
  w.gross = p.fabs * K.fabGross + p.packs * K.packGross + w.dc + w.pop; w.lo = K.bcda.lo * p.ha / K.site; w.hi = K.bcda.hi * p.ha / K.site; return w;
}
function roofs(p) { const h = K.roofHa, a = { fab: p.fabs * h.fab, pack: p.packs * h.pack, dc: p.dc > 0 ? h.dc : 0, rest: h.rest }; a.all = a.fab + a.pack + a.dc + a.rest; return a; }
/* one well: drawdown inside it, with its neighbours 250 m apart in a double row (Thiem) */
function well(p, Qd) { const R = 1000, T = Math.max(20, p.tm), q = Qd / Math.max(1, p.wells), f = q / (2 * Math.PI * T); let s = f * Math.log(R / 0.2); for (let i = 1; i < p.wells; i++) { const d = 250 * Math.hypot(i >> 1, i & 1); if (d < R) s += f * Math.log(R / d); } return s; }
function water(p) {
  const n = need(p), ro = roofs(p), cap = p.wells * p.lps * p.hrs * 3.6 / 1000, rec = p.ha * 1e4 * sum(RAIN) / 1000 * p.rech / 100 / 365 / 1000; /* MLD */
  const vol = p.pond * 1e6, area = vol / p.depth, dem = n.all * 1000; let S = vol * 0.6; const L = [], G = [], got = { rain: 0, river: 0, evap: 0, spill: 0, wells: 0, pond: 0, short: 0 };
  for (let y = 0; y < 60; y++) { const S0 = S; L.length = G.length = 0; for (const k in got) got[k] = 0; for (let m = 0; m < 12; m++) for (let k = 0; k < DAYS[m]; k++) {
    const mm = RAIN[m] / DAYS[m], run = Math.max(0, RAIN[m] - K.soak) * K.runoff / DAYS[m] / 1000, land = Math.max(0, p.catch * 1e4 - area - ro.all * 1e4), inn = land * run + (Math.min(ro.all * 1e4, p.catch * 1e4) * K.roofRun + area) * mm / 1000, riv = K.bangut * 1e6 * run * p.river / 100, ev = Math.min(S, area * (S > 0 ? 1 : 0) * EVAP[m] / DAYS[m] / 1000);
    S += inn + riv - ev; const w = Math.min(dem, (p.safe ? Math.min(cap, rec) : cap) * 1000), want = dem - w, out = Math.min(want, Math.max(0, S)); S -= out; const sp = Math.max(0, S - vol); S -= sp;
    L.push(vol ? S / vol : 0); G.push(want - out); got.rain += inn; got.river += riv; got.evap += ev; got.spill += sp; got.wells += w; got.pond += out; got.short += want - out;
  } if (Math.abs(S - S0) <= vol * 1e-4) break; } /* run year after year until it repeats */
  const o = { need: n, roofs: ro, cap, rec, area: area / 1e4, L, G, got, days: G.filter(x => x > dem * 0.001).length, min: Math.min(...L) }; o.wellMLD = got.wells / 365 / 1000; o.pondMLD = got.pond / 365 / 1000; o.shortMLD = got.short / 365 / 1000; o.cover = dem ? 1 - got.short / (dem * 365) : 1;
  o.over = o.wellMLD / rec; o.fall = Math.max(0, (o.wellMLD - rec) * 365000 / (p.ha * 1e4 * K.sy)); o.s = well(p, o.wellMLD * 1000); o.lift = 25 + o.s; o.kwh = o.wellMLD * 1000 * 9.81 * (o.lift + 25) / 3600 / 0.65 + (o.pondMLD * 0.6 + o.need.all * 2 + (o.need.gross - o.need.all) * 1.5) * 1000; o.mw = o.kwh / 24000; return o;
}
function load(p, w) { const l = { fab: p.fabs * K.fabMW, pack: p.packs * K.packMW, dc: p.dc * K.pue, pop: p.pop * K.personKW / 1000, water: w.mw }; l.all = l.fab + l.pack + l.dc + l.pop + l.water; l.bcda = K.bcda.mw * p.ha / K.site; return l; }
const SH = (() => { const a = Array.from({ length: 24 }, (_, h) => Math.pow(Math.max(0, Math.sin((h + 0.5 - 6) / 12 * Math.PI)), 1.2)), s = sum(a); return a.map(x => x / s); })();
function sunAt(p, m, h) { const x = Math.pow(Math.max(0, Math.sin((h - 6) / 12 * Math.PI)), 1.2); return p.pvout * SUN[m] * x / sum(Array.from({ length: 24 }, (_, q) => Math.pow(Math.max(0, Math.sin((q + 0.5 - 6) / 12 * Math.PI)), 1.2))); }
function pv(p, w) { const roof = w.roofs.all * p.use / 100 * K.pvHa, fl = w.area * p.float / 100 * K.floatHa; return { roof, float: fl, ground: p.ground, all: roof + fl + p.ground }; }
/* a day of the month, hour by hour. Solar first, then nuclear, battery, gas and grid. The battery starts where the last day left it */
function day(p, w, l, m) {
  const c = pv(p, w), smr = p.smr * 300, H = []; let B = 0; for (let r = 0; r < 4; r++) for (let h = 0; h < 24; h++) {
    const y = p.pvout * SUN[m] * SH[h], roof = c.roof * y, fl = c.float * y, gr = c.ground * y, s = roof + fl + gr; let left = l.all, n = Math.min(left, smr); left -= n; const us = Math.min(left, s); left -= us; const ex = s - us + 0, ch = Math.min(ex, Math.max(0, p.batt - B) / K.eff, p.batt / 3); B += ch * K.eff; let dis = 0; if (left > 0) { dis = Math.min(left, B, p.batt / 3); B -= dis; left -= dis; } const g = Math.min(left, p.gas); left -= g; const e = Math.min(left, p.grid); left -= e;
    if (r === 3) { const k = s ? us / s : 0; H.push({ h, roof: roof * k, float: fl * k, ground: gr * k, smr: n, batt: dis, gas: g, grid: e, off: left, ch, curt: ex - ch, soc: p.batt ? B / p.batt : 0, load: l.all, sun: s }); }
  } return H;
}
function power(p, w) {
  const l = load(p, w), c = pv(p, w), Y = { roof: 0, float: 0, ground: 0, smr: 0, batt: 0, gas: 0, grid: 0, off: 0, curt: 0, load: 0 }, M = []; for (let m = 0; m < 12; m++) { const H = day(p, w, l, m); M.push(H); for (const k in Y) Y[k] += sum(H.map(x => x[k])) * DAYS[m] / 1000; } /* GWh */
  const o = { load: l, pv: c, Y, M }; o.roofGWh = c.roof * p.pvout * sum(SUN.map((s, i) => s * DAYS[i])) / 1000; o.roofShare = Y.load ? o.roofGWh / Y.load : 0; o.sunShare = Y.load ? (Y.roof + Y.float + Y.ground + Y.batt) / Y.load : 0; o.co2 = (Y.gas * K.co2.gas + Y.grid * K.co2.grid) / 1000; o.gasPJ = Y.gas * K.gasGJ / 1000; o.firm = l.all - p.smr * 300 - p.gas - p.grid; o.onlySun = Y.load * 1000 / (p.pvout * 365) / 0.93; return o; /* Mt, MW */
}
function calc(p) { const w = water(p), e = power(p, w); return { w, e, racks: Math.floor(p.dc * 1000 / K.rackKW), gpus: Math.floor(p.dc * 1000 / K.rackKW) * K.gpu }; }
/* smallest pond that never runs dry, in million cubic meters. 0 when none can */
function pondFor(p) { const t = v => water(Object.assign({}, p, { pond: v })).days === 0; let lo = 0.1, hi = 60; if (!t(hi)) { let b = 0; for (let v = 1; v <= 60; v += 1) if (t(v)) { b = v; break; } if (!b) return 0; hi = b; } for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (t(m)) hi = m; else lo = m; } return hi; }
root.Pax = { K, DEF, RAIN, EVAP, SUN, DAYS, need, roofs, water, well, load, pv, day, power, calc, pondFor, sunAt, cl };
if (typeof module !== 'undefined') module.exports = root.Pax;
})(typeof self !== 'undefined' ? self : globalThis);
