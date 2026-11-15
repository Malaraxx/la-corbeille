// Équilibrage de la Saison 4 (cahier des charges v3, §8) : six bots de stratégie, 300 parties chacun, format Standard (20 ans), secteur Commerce.
//   npm run balance:s4                  (300 parties par bot)
//   npm run balance:s4 -- --n=60        (plus rapide)
//   node saison4/tests/run.mjs --balance --seed=42
// Mondes appariés : la partie n° i de chaque bot rejoue la même graine (même économie, mêmes aléas de départ).
// Sortie : un tableau lisible et saison4/tests/balance-s4.json.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

function med(L) { const a = [...L].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }
function q(L, p) { const a = [...L].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : 0; }
function share(L, f) { return L.length ? L.filter(f).length / L.length : 0; }
const k = x => (Math.abs(x) >= 1e6 ? (x / 1e6).toFixed(2).replace('.', ',') + ' M€' : Math.round(x / 1000) + ' k€');
const pc = x => Math.round(x * 100) + ' %';
const rx = x => '×' + (Number.isFinite(x) ? x.toFixed(2).replace('.', ',') : '∞');
const PRODS = ['cafe', 'cosm', 'vet'], CITIES = ['lille', 'lyon', 'paris', 'bordeaux', 'marseille', 'toulouse', 'nantes'], STARTS = ['com', 'alt', 'ing', 'auto'];

export const BOTS = {
  // Prix proche du marché, promo modérée (presse locale puis réseaux sociaux), stock ajusté, réinvestit 60 % (40 % en dividendes).
  // Fait une étude de marché, change de produit s'il plaît mal, grandit zone après zone, ajoute les places de marché puis les revendeurs et un 2e produit.
  raisonnable: { pos: 'milieu', sup: 'eu', px: 1, promo: .025, promoMin: 1200, pch: { local: 'presse', far: 'reseaux' }, order: 1.1, hire: .95, zones: 'prudent', div: .4, pay: 'adapt', bank: .5, study: true, react: true, mp: 'region', rev: 'france', lines: 'prudent' },
  // Casse les prix, promo forte (influence), s'endette, ouvre tout vite.
  agressif: { pos: 'milieu', sup: 'eu', px: .95, promo: .035, promoMin: 2000, pch: { local: 'reseaux', far: 'reseaux' }, order: 1.1, hire: .9, zones: 'vite', div: 0, pay: 'adapt', bank: 1, borrow: true, mp: 'ville', rev: 'region', lines: 'vite' },
  // Prix haut, qualité haute, petit volume, boutiques et référencement.
  premium: { pos: 'premium', sup: 'fr', px: 1.08, promo: .05, promoMin: 1500, pch: { local: 'presse', far: 'seo' }, order: 1.05, hire: .95, zones: 'prudent', div: .4, pay: 'adapt', bank: .5, study: true, react: true, shops: true, lines: 'prudent' },
  // Aucune promo, coûts au minimum, places de marché, tout en dividendes.
  radin: { pos: 'entree', sup: 'as', px: 1, promo: 0, promoMin: 0, pch: { local: 'reseaux', far: 'reseaux' }, order: 1, hire: 2, zones: 'jamais', div: 1, pay: 'min', bank: 0, mp: 'ville' },
  // Pilote automatique seul.
  auto: { auto: true, bank: .5 },
  // Réglages aléatoires.
  idiot: { idiot: true }
};

// Le positionnement avec la même gestion (demande de Flo du 14 novembre 2026) : le bot raisonnable en entrée de gamme, en milieu
// de gamme (c'est lui) et en premium (fournisseur français). Mêmes mondes que le bot raisonnable.
const RAIS = () => BOTS.raisonnable;
export const POS_BOTS = { 'pos:entree': () => ({ ...RAIS(), pos: 'entree' }), 'pos:premium': () => ({ ...RAIS(), pos: 'premium', sup: 'fr' }) };
export function botOf(b) { return BOTS[b] || (POS_BOTS[b] && POS_BOTS[b]()); }

export function makePlayer(T, rnd) {
  const S = () => T.ST;
  let prod = 'cafe';
  const lastOpen = {}, reacted = new WeakSet();
  function create(bot, first) {
    const s = S(), b = botOf(bot);
    if (b.idiot) return T.createBiz({ name: 'Test', prod, pos: ['entree', 'milieu', 'premium'][Math.floor(rnd() * 3)], sup: ['fr', 'eu', 'as'][Math.floor(rnd() * 3)], put: s.cash * rnd(), honor: rnd() * 10000, bank: rnd() * 30000, study: rnd() < .3 });
    const put = Math.max(0, s.cash - (first ? 0 : 1500 * s.cpi)), honor = 10000 * s.cpi;
    return T.createBiz({ name: 'Test', prod, pos: b.pos || 'milieu', sup: b.sup || 'eu', put, honor, bank: (b.bank || 0) * 2 * (put + honor), study: !!b.study && first });
  }
  const zIdx = z => T.SECTORS.commerce.zoneOrder.indexOf(z);
  function quarter(bot) {
    const s = S(), B = s.biz, b = botOf(bot);
    if (!B) return null;
    // événement d’entreprise du trimestre : prudent, risqué (agressif) ou au hasard (idiot)
    if (s.qev) T.qevAuto(b.idiot ? 'random' : bot === 'agressif' ? ('risky') : 'safe');
    // trésorerie au-delà du découvert : apport en compte courant (sauf le pilote automatique et l'idiot)
    if (!b.auto && !b.idiot && B.cash < -.7 * T.odLimit(B) && s.cash > 0) T.bizCca(Math.min(s.cash * .8, -B.cash));
    if (b.auto) return T.autoDec(B);
    const d = JSON.parse(JSON.stringify(B.dec)), last = B.last, sc = s.cpi, H = B.hist.slice(-4), ebe4 = H.reduce((a, h) => a + h.ebe, 0);
    const keys = Object.keys(B.lines);
    if (b.idiot) {
      d.pos = rnd() < .15 ? ['entree', 'milieu', 'premium'][Math.floor(rnd() * 3)] : d.pos; d.px = .6 + rnd() * .9; d.sup = ['fr', 'eu', 'as'][Math.floor(rnd() * 3)];
      for (const p of keys) d.order[p] = Math.floor(T.suggestOrder(B, d, p) * rnd() * 3);
      for (const z in d.promo) { d.promo[z] = Math.floor(rnd() * 12000 * sc); d.pch[z] = ['reseaux', 'influence', 'salons', 'seo', 'presse'][Math.floor(rnd() * 5)]; }
      d.soldes = [0, .2, .3, .5][Math.floor(rnd() * 4)];
      for (const r of ['emp', 'com', 'man', 'cad']) if (rnd() < .2) d.team[r] = Math.max(0, d.team[r] + (rnd() < .5 ? -1 : 1));
      const c = Math.floor(rnd() * 100), p = Math.floor(rnd() * (100 - c)); d.time = { c, p, g: 100 - c - p }; d.pay = Math.floor(rnd() * 3500 * sc);
      if (rnd() < .05) d.ch.mp = !d.ch.mp; if (rnd() < .03) d.ch.rev = !d.ch.rev; if (rnd() < .03) d.shops = Math.max(0, d.shops + (rnd() < .5 ? -1 : 1));
      const nz = T.nextZone(B); if (nz && rnd() < .04 && B.cash > T.zoneCost(B, nz)) T.bizOpen(nz);
      if (rnd() < .01) { const L = Object.keys(T.SECTORS.commerce.prods).filter(p => T.canLaunch(B, p)); if (L.length) T.bizLaunch(L[Math.floor(rnd() * L.length)], false); }
      return d;
    }
    const monthly = T.monthlyFixed(B), age = B.hist.length;
    // réagir à un produit qui plaît mal : le remplacer par le meilleur produit de l'étude (une fois)
    if (b.react && !reacted.has(B)) for (const p of keys) { const L = B.lines[p], fe = last && last.fitEff ? last.fitEff[p] : 0;
      if (L.known && fe < -.12) { let best = null, bv = L.fit + .15; for (const q in B.studied) if (!B.lines[q] && B.studied[q] > bv) { bv = B.studied[q]; best = q; }
        if (best && B.cash > T.launchCost(false) + 2 * monthly) { T.bizReplace(p, best, false); reacted.add(B); } break; } }
    // zones : la suivante quand la précédente est installée
    const nz = T.nextZone(B), cur = T.openZones(B), lz = cur[cur.length - 1];
    if (nz && b.zones !== 'jamais' && !(b.maxZone && zIdx(nz) > zIdx(b.maxZone))) {
      const cost = T.zoneCost(B, nz), since = age - (lastOpen[lz] ?? 0), Nl = T.notOf(B.zones[lz]) - 1;
      if (b.zones === 'vite' && age >= 4 && since >= 4 && B.cash > cost + 4 * monthly) { T.bizOpen(nz); lastOpen[nz] = age; }
      if (b.zones === 'prudent' && age >= 6 && since >= 6 && ebe4 > 0 && B.cash > cost + 3 * monthly && (Nl > .8 || (last && last.sh[lz] > .06) || B.cash > 2 * cost + 4 * monthly)) { T.bizOpen(nz); lastOpen[nz] = age; }
    }
    const Dd = T.cleanDec(B, d); Object.assign(d, { promo: Dd.promo, pch: Dd.pch, order: Dd.order });
    // canaux
    if (b.mp && T.openZones(B).includes(b.mp)) d.ch.mp = true;
    if (b.rev && T.openZones(B).includes(b.rev)) d.ch.rev = true;
    const cz = last && last.caZ ? (last.caZ.ville || 0) + (last.caZ.region || 0) : 0;
    if (b.shops && age >= 6 && ebe4 > 0 && B.cash > 25000 * sc + 4 * monthly && d.shops < T.maxShops(B) && cz > 8 * 3 * T.shopMonthly(B) * (d.shops + 1)) d.shops++;
    // un nouveau produit, le meilleur selon l'étude (sinon les accessoires)
    const want = process.env.NOLINES ? 1 : b.lines === 'vite' ? (cur.length >= 2 ? 2 : 1) + (cur.length >= 4 ? 1 : 0) : b.lines === 'prudent' ? (cur.length >= 3 ? 2 : 1) + (cur.length >= 4 ? 1 : 0) : 1;
    if (keys.length < want && ebe4 > 0 && B.cash > 4 * T.launchCost(true) + 4 * monthly) {
      let best = null, bv = -1; for (const p of Object.keys(T.SECTORS.commerce.prods)) if (T.canLaunch(B, p)) { const v = B.studied[p] ?? (p === 'acc' ? 1 : .9); if (v > bv) { bv = v; best = p; } }
      if (best) T.bizLaunch(best, !!b.study);
    }
    d.pos = b.pos; d.sup = b.sup; d.px = b.px;
    const caZ = last && last.caZ ? last.caZ : {};
    for (const z of T.openZones(B)) { const Z = T.SECTORS.commerce.zones[z], Zs = B.zones[z], hot = b.react && Zs.n >= 2 && Zs.fit > 1.2 ? 3 : 1; d.promo[z] = Math.round(Math.max(b.promoMin * sc * Math.sqrt(Z.size) * hot, b.promo * hot * (caZ[z] || 0) * 1.3)); d.pch[z] = Z.local ? b.pch.local : b.pch.far; }
    // équipe : embaucher quand la capacité sature (si la trésorerie suit), structurer au-delà de 8 et de 25 personnes
    const n = d.team.emp + d.team.com + d.team.man + d.team.cad;
    const H2 = B.hist.slice(-2), sat = H2.length === 2 && H2.every(h => h.util >= b.hire) && last.lostCap > .1 * last.D, idle = H2.length === 2 && H2.every(h => h.util < .4);
    if (sat && B.cash > 3 * monthly) d.team.emp += Math.max(1, Math.round(d.team.emp * .2));
    else if (idle && d.team.emp > 0 && bot !== 'agressif') d.team.emp--;
    if (n + 1 > 8 * (1 + d.team.man)) d.team.man++;
    if (n > 25 && !d.team.cad) d.team.cad = 1;
    if (bot === 'agressif' && d.team.emp >= 3 && d.team.com < Math.floor(d.team.emp / 3)) d.team.com++;
    const st = d.team.emp + d.team.com;
    const solo = st === 0 && last && last.util >= .95 && last.lostCap > .05 * last.D;
    d.time = st >= 2 ? { c: 45, p: 20, g: 35 } : solo ? { c: 25, p: 60, g: 15 } : { c: 40, p: 40, g: 20 };
    d.order = {}; for (const p of Object.keys(B.lines)) d.order[p] = Math.round(T.suggestOrder(B, d, p) * b.order);
    d.soldes = 0; if ((s.q === 1 || s.q === 3) && Object.values(B.lines).some(L => L.lots.some(l => l.age >= 2))) d.soldes = .3;
    // salaire : de quoi vivre, puis plus quand la boîte gagne
    if (b.pay === 'min') d.pay = Math.round(1000 * sc);
    else d.pay = Math.round((ebe4 > 150000 * sc ? 3500 : ebe4 > 60000 * sc ? 2500 : ebe4 > 20000 * sc ? 1800 : 1300) * sc);
    d.pay = Math.max(d.pay, T.payNeeded() + 100 * sc);
    if (b.borrow && T.borrowMax(B) > 10000 * sc && B.cash < 6 * monthly) T.bizBorrow(T.borrowMax(B));
    return d;
  }
  function annual(bot) {
    const s = S(), B = s.biz; if (!B) return;
    const b = botOf(bot); let A = T.affectPreview(0, 0);
    if (b.auto) { T.bizAffect(0, 0); return; }
    if (b.idiot) { T.bizAffect(rnd() < .3 ? T.primeMax() * rnd() : 0, A.divMax * rnd()); return; }
    const keep = 4 * T.monthlyFixed(B);
    const div = Math.max(0, Math.min(A.divMax, A.net * b.div, B.cash - A.is - keep));
    T.bizAffect(0, b.div >= 1 ? Math.max(0, Math.min(A.divMax, B.cash - A.is - keep)) : div);
  }
  // Après une faillite : CDD ou chômage, puis relance quand l'épargne le permet (v2 §5).
  function rebound(bot) { const s = S(); if (s.biz || !T.canCreate()) return; if (s.prof === 'chomage' && s.cash < 3000 * s.cpi && rnd() < .5) { T.takeJob(); return; } if (s.cash >= 4000 * s.cpi) { for (const k in lastOpen) delete lastOpen[k]; create(bot, false); } }
  return { create, quarter, annual, rebound, setProd(p) { prod = p; }, reset() { for (const k in lastOpen) delete lastOpen[k]; } };
}

export function run({ T, R, rnd, n, seed, posOnly }) {
  const P = makePlayer(T, rnd);
  function game(bot, i) {
    R(seed * 7919 + i); P.reset();
    const g = { seed: 1 + Math.floor(rnd() * 1e9), sexe: i % 2 ? 'f' : 'h', pseudo: 'Test', city: CITIES[i % CITIES.length], start: STARTS[i % 4], home: ['coloc', 'studio', 'parents'][i % 3] };
    T.newGame(g); if (process.env.NOQEV) T.ST.flags.noQev = true; P.setProd(PRODS[i % 3]); R(seed * 104729 + i * 31 + Math.max(0, Object.keys(BOTS).indexOf(bot))); P.create(bot, true);
    let win = 0, richDebt = 0, min = Infinity, y = 0, crashes = 0, maxCa = 0, bad = false, y1 = null, failY = null, zones = 1, lines = 1;
    while (!T.ST.over && y < 30) {
      for (let qq = 0; qq < 4; qq++) { P.rebound(bot); const d = P.quarter(bot); const c0 = T.debtOf('conso'); const o = T.playQuarter(d); const B1 = T.ST.biz; if (B1 && !B1.dead && B1.cash > 6 * T.monthlyFixed(B1) && T.debtOf('conso') > c0 + 1) richDebt++; if (o && o.R) maxCa = Math.max(maxCa, o.R.ca * 4 / T.ST.cpi);
        if (failY === null && T.ST.flags.everFail) failY = y; const B = T.ST.biz; if (B) { zones = Math.max(zones, T.openZones(B).length); lines = Math.max(lines, Object.keys(B.lines).length); } }
      const S = T.ST; win += S.ev ? 1 : 0; if (S.ev) { const b = botOf(bot); T.evAuto(b.idiot ? 'random' : bot === 'agressif' ? ('risky') : 'safe'); }
      win += S.biz ? 1 : 0; P.annual(bot); if (y === 0) y1 = S.biz && S.flags.bizN === 1 && S.biz.years.length ? S.biz.years[0].res : -1;
      if (T.ST.ecoY.crash) crashes++; T.closeYear(); y++;
      const nr = T.real(T.net()); if (!Number.isFinite(nr)) bad = true; min = Math.min(min, nr);
    }
    return { win: (win + (T.ST.flags.nQev || 0)) / Math.max(1, y), richDebt, end: T.real(T.net()), min, fail: !!T.ST.flags.everFail, fails: T.ST.flags.fails || 0, crashes, maxCa, bad, alive: !!T.ST.biz, y1loss: y1 < 0, fail5: failY !== null && failY < 5, zones, lines };
  }
  const t0 = Date.now(), out = {}, names = Object.keys(BOTS);
  console.log(`Équilibrage Saison 4 · Commerce · format Standard (20 ans) · ${n} parties par bot · graine ${seed}\n`);
  if (posOnly) { const P3 = {}; for (const b of ['pos:entree', 'raisonnable', 'pos:premium']) { const L = []; for (let i = 0; i < n; i++) L.push(game(b, i)); const E = L.map(x => x.end); P3[b] = { med: med(E), best: Math.max(...E), fail: share(L, x => x.fail), y1: share(L, x => x.y1loss) }; console.log(b.padEnd(12), 'faillite', pc(P3[b].fail), 'médiane', k(P3[b].med), 'meilleure', k(P3[b].best), 'perte an 1', pc(P3[b].y1)); } return P3; }
  for (const b of names) { out[b] = []; for (let i = 0; i < n; i++) out[b].push(game(b, i)); }
  for (const b of Object.keys(POS_BOTS)) { out[b] = []; for (let i = 0; i < n; i++) out[b].push(game(b, i)); }
  const posRow = b => { const L = out[b], E = L.map(x => x.end); return { pos: b === 'raisonnable' ? 'milieu' : b.slice(4), med: med(E), best: Math.max(...E), fail: share(L, x => x.fail) }; };
  const PR = { entree: posRow('pos:entree'), milieu: posRow('raisonnable'), premium: posRow('pos:premium') };
  console.log('\nPositionnement, même gestion (bot raisonnable)');
  for (const p in PR) console.log(p.padEnd(12), 'faillite ≥1', pc(PR[p].fail).padStart(5), '· médiane', k(PR[p].med).padStart(8), '· meilleure', k(PR[p].best));
  const rows = names.map(b => { const L = out[b], E = L.map(x => x.end); return { bot: b, med: med(E), p25: q(E, .25), p75: q(E, .75), p10: q(E, .1), p95: q(E, .95), best: Math.max(...E), fail: share(L, x => x.fail), alive: share(L, x => x.alive), min: Math.min(...L.map(x => x.min)), ca: med(L.map(x => x.maxCa)), y1loss: share(L, x => x.y1loss), win: L.reduce((a, x) => a + x.win, 0) / L.length, fail5: share(L, x => x.fail5), zones: med(L.map(x => x.zones)), lines: med(L.map(x => x.lines)) }; });
  console.log('Bot'.padEnd(12), 'Médiane'.padStart(10), '10e c.'.padStart(10), '95e c.'.padStart(10), 'Meilleure'.padStart(10), 'Faillite ≥1'.padStart(12), 'Boîte vivante'.padStart(14), 'Pire moment'.padStart(12), 'CA max (méd.)'.padStart(14), 'Perte an 1'.padStart(11), 'Faill. <5 ans'.padStart(14), 'Zones'.padStart(6), 'Produits'.padStart(9));
  for (const r of rows) console.log(r.bot.padEnd(12), k(r.med).padStart(10), k(r.p10).padStart(10), k(r.p95).padStart(10), k(r.best).padStart(10), pc(r.fail).padStart(12), pc(r.alive).padStart(14), k(r.min).padStart(12), k(r.ca).padStart(14), pc(r.y1loss).padStart(11), pc(r.fail5).padStart(14), String(r.zones).padStart(6), String(r.lines).padStart(9));
  const M = Object.fromEntries(rows.map(r => [r.bot, r]));
  // Le meilleur bot selon la conjoncture : parties avec au moins deux krachs contre les autres (mêmes mondes pour tous les bots).
  const rough = i => out.raisonnable[i].crashes >= 2, bestIn = f => { let bb = '', bv = -Infinity; for (const b of names) { const v = med(out[b].filter((_, i) => f(i)).map(x => x.end)); if (v > bv) { bv = v; bb = b; } } return bb; };
  const bestRough = bestIn(rough), bestCalm = bestIn(i => !rough(i)), byProd = PRODS.map((p, j) => bestIn(i => i % 3 === j));
  const all = names.flatMap(b => out[b]), best = Math.max(...all.map(x => x.end)), anyBad = all.some(x => x.bad), worst = Math.min(...all.map(x => x.min));
  const C = [
    ['Médiane raisonnable / médiane idiot', '≥ ×3', rx(M.raisonnable.med / Math.max(1, M.idiot.med)), M.idiot.med <= 0 ? M.raisonnable.med > 0 : M.raisonnable.med / M.idiot.med >= 3],
    ['Patrimoine médian idiot', '< 20 k€', k(M.idiot.med), M.idiot.med < 2e4],
    ['Aucun bot ne domine partout : meilleur par conjoncture (calme / ≥ 2 krachs) · par produit (café / cosmétiques / vêtements)', 'change', `${bestCalm} / ${bestRough} · ${byProd.join(' / ')}`, bestCalm !== bestRough || new Set(byProd).size > 1],
    ['auto / raisonnable', '×0,5 à ×0,8', rx(M.auto.med / M.raisonnable.med), M.auto.med / M.raisonnable.med >= .5 && M.auto.med / M.raisonnable.med <= .8],
    ['Écart de médiane entre secteurs (raisonnable)', '≤ ×1,5', 'un seul secteur (étape A)', null],
        ['Faillite au moins une fois (raisonnable)', '15 à 30 %', pc(M.raisonnable.fail), M.raisonnable.fail >= .15 && M.raisonnable.fail <= .3],
    ['1re année en perte (raisonnable)', '< 45 %', pc(M.raisonnable.y1loss), M.raisonnable.y1loss < .45],
    ['Faillite avant 5 ans (raisonnable)', '< 12 %', pc(M.raisonnable.fail5), M.raisonnable.fail5 < .12],
    ['Faillite (agressif)', '50 à 75 % (validé par Flo le 15 novembre 2026)', pc(M.agressif.fail), M.agressif.fail >= .5 && M.agressif.fail <= .75],
    ['Trimestres où l’on s’endette à titre perso alors que la société a plus de 6 mois de charges (tous bots)', 'jamais', String(names.reduce((a, b) => a + out[b].reduce((x, g) => x + g.richDebt, 0), 0)), names.every(b => out[b].every(g => !g.richDebt))],
    ['Patrimoine médian à la fin, euros de 2026 (raisonnable)', '250 à 700 k€', k(M.raisonnable.med), M.raisonnable.med >= 25e4 && M.raisonnable.med <= 7e5],
    ['Top 5 % SaaS / médiane SaaS', '≥ ×5', 'SaaS à l’étape E', null],
    ['Fenêtres par an (raisonnable : événements d’entreprise, décision de l’année, « Que fais-tu du résultat ? »)', '3 à 6', M.raisonnable.win.toFixed(1).replace('.', ','), M.raisonnable.win >= 3 && M.raisonnable.win <= 6],
    ['Pire partie (pire moment)', '≥ −50 k€', k(worst), worst >= -5e4],
    [`Meilleure partie sur ${all.length}, sans NaN`, '> 10 M€', k(best) + (anyBad ? ' · NaN !' : ''), best > 1e7 && !anyBad],
    ['Entrée de gamme, gestion raisonnable : faillite · médiane (demande de Flo du 14 novembre 2026)', '≤ 28 % · 150 à 350 k€, sous le milieu (tolérance de Flo)', pc(PR.entree.fail) + ' · ' + k(PR.entree.med), PR.entree.fail <= .28 && PR.entree.med >= 15e4 && PR.entree.med <= 35e4 && PR.entree.med < PR.milieu.med],
    ['Milieu de gamme, gestion raisonnable : faillite', '20 à 30 %', pc(PR.milieu.fail), PR.milieu.fail >= .2 && PR.milieu.fail <= .3],
    ['Premium, gestion raisonnable : faillite', '45 à 58 % (tolérance de Flo)', pc(PR.premium.fail), PR.premium.fail >= .45 && PR.premium.fail <= .58]
  ];
  console.log('\nCibles (cahier unique, §8)');
  for (const [lab, cib, val, ok] of C) console.log(`${ok === null ? '  …  ' : ok ? '  OK ' : ' WARN'}  ${lab}
         ${String(val).padEnd(40)} cible ${cib}`);
  console.log(`\n${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const file = join(dirname(fileURLToPath(import.meta.url)), 'balance-s4.json');
  writeFileSync(file, JSON.stringify({ date: new Date().toISOString().slice(0, 10), seed, n, sector: 'commerce', format: 'standard', bots: rows, positionnement: PR, targets: C.map(([label, target, value, ok]) => ({ label, target, value, ok })) }, null, 1));
  console.log('Fichier : saison4/tests/balance-s4.json');
  return { rows, C };
}
