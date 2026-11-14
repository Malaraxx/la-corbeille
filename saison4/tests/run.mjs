// Tests de La Corbeille, Saison 4 (moteur trimestriel, cahier des charges v3) — sans dépendance, Node ≥ 18.
//   node saison4/tests/run.mjs             tests du moteur
//   node saison4/tests/run.mjs --balance   équilibrage (§8 : six bots, 300 parties chacun, Commerce, format Standard)
//   node saison4/tests/run.mjs --seed=42   rejoue une graine précise
// Le moteur est chargé tel quel depuis la source assemblée (morceaux de saison4/src/, tools/build.mjs) dans un bac à sable `vm`, sans DOM.
// Math.random y lève une erreur : tout le hasard du moteur passe par rnd().
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { assemble } from '../tools/build.mjs';
import { makePlayer } from './balance.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const BALANCE = args.includes('--balance');
const nArg = args.find(a => a.startsWith('--n='));
const seedArg = args.find(a => a.startsWith('--seed='));
const seed = seedArg ? +seedArg.split('=')[1] : (BALANCE ? 11 : Date.now() % 1e9);

function mulberry(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let R = mulberry(seed);
const rnd = () => R();

const html = assemble(); // la source assemblée à partir des morceaux de saison4/src/ (tools/build.mjs)
const js = html.split('<script>')[1].split('</script>')[0];
const ctx = { console, Intl, JSON, Math: Object.assign(Object.create(Math), { random: () => { throw new Error('Math.random appelé dans le moteur'); } }) };
vm.createContext(ctx);
const NAMES = 'newGame,createBiz,canCreate,playQuarter,runQuarter,forecast,forecastQ,keepDec,autoDec,cleanDec,suggestOrder,launchStock,bizValue,bizVal,ccaVal,affectPreview,bizAffect,primeMax,bizOpen,canOpen,zoneCost,borrowMax,bizBorrow,bizCca,odLimit,monthlyFixed,payNeeded,capacityOf,stockN,stockV,pipeN,payablesV,bfrOf,moqOf,unitCost,pmOf,isCalc,closeYear,yearReady,chooseEvent,evById,pickEvent,EVENTS,budget,monthRest,net,real,debtTot,irCalc,parts,taxOn,takeJob,serialize,restore,yearNews,tipsFor,bizTips,where100,profName,SECTORS,STARTS,CITIES,ROLES,RETIRE_AGE,HONOR_MAX,PAY_MAX_DAYS,IS_LOW,IS_CAP,IS_HIGH,creditCap,debtOf,qi,nextZone,openZones,notOf,maxShops,launchCost,canLaunch,bizLaunch,bizReplace,bizStop,canStop,bizClose,closeInfo,suggestAll,lineKeys,shopCov,payFollow,migrate,drawFits,startProds,recvV,pipeV,shopMonthly,evAuto,evText,meet,PARTN,QEVS,qevById,qevAuto,answerQev,fill,drawQev,passYears,passBlock,scoreOf,wellAvg,canContinue,continueCareer,exitInfo,careerExit,tutoCheck,rankOf,bizGross,FORMATS';
vm.runInContext(js + `;globalThis.T={get ST(){return ST},set ST(v){ST=v},${NAMES}};globalThis.HAS=function(n){ try{ return typeof eval(n)!=='undefined'; }catch(e){ return false; } };`, ctx);
const T = ctx.T;
const CITY = Object.keys(T.CITIES), STARTS = Object.keys(T.STARTS), PRODS = T.startProds();

let pass = 0, fail = 0;
function check(c, m) { if (!c) throw new Error(m); }
function test(name, fn) { const t0 = Date.now(); try { fn(); pass++; console.log(`✓ ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); } catch (e) { fail++; console.log(`✗ ${name}\n    ${e.stack.split('\n').slice(0, 3).join('\n    ')}\n    rejouer : node saison4/tests/run.mjs --seed=${seed}`); } }
function scan(o, p = 'ST') { if (typeof o === 'number') { check(Number.isFinite(o), `valeur non finie en ${p}`); return; } if (o && typeof o === 'object') for (const k in o) scan(o[k], `${p}.${k}`); }
const sumv = o => Object.values(o).reduce((a, b) => a + b, 0);
function invariants(where) {
  const S = T.ST; scan(S);
  check(Math.abs(S.cash - sumv(S.flow)) < .02, `${where} : caisse perso ${S.cash.toFixed(2)} ≠ flux ${sumv(S.flow).toFixed(2)}`);
  const B = S.biz;
  if (B) {
    check(Math.abs(B.cash - sumv(B.flow)) < .02, `${where} : trésorerie ${B.cash.toFixed(2)} ≠ Σ BIZ.flow ${sumv(B.flow).toFixed(2)}`);
    for (const p in B.lines) { for (const l of B.lines[p].lots) check(l.n >= -1e-9 && l.uc >= 0, `${where} : lot de stock négatif`); for (const l of B.lines[p].pipe) check(l.n > 0, `${where} : commande en route vide`); }
    for (const r of B.recv) check(r.a >= 0, `${where} : créance client négative`);
    check(Object.keys(B.lines).length >= 1 && B.lines[B.prod], `${where} : gamme vide ou produit phare absent`);
    for (const p of B.payables) check(p.a >= 0, `${where} : dette fournisseur négative`);
    check(!B.bank || B.bank.left >= 0, `${where} : prêt négatif`); check(B.cca >= 0, `${where} : compte courant négatif`);
    for (const z in B.zones) { const Z = B.zones[z]; check(['N', 'buzz', 'seo'].every(k => Z[k] >= 0 && Z[k] <= 4) && Z.pro >= 0 && Z.pro <= 1 && Z.pw >= .7 && Z.pw <= 1 && Z.cx >= 1 && Z.cx <= 2.5, `${where} : notoriété ou concurrence hors bornes en ${z}`); }
    const O = T.SECTORS.commerce.zoneOrder; for (let i = 1; i < O.length; i++) check(!B.zones[O[i]].open || B.zones[O[i - 1]].open, `${where} : zone ${O[i]} ouverte avant ${O[i - 1]}`);
    check(B.cash >= -2 * (B.odL || T.odLimit(B)) - 1, `${where} : trésorerie ${Math.round(B.cash)} au-delà du double du découvert autorisé`);
  }
  check(S.livret >= -1e-6, `${where} : Livret A négatif`);
  for (const d of S.debts) check(d.left >= 0, `${where} : dette négative`);
  check(S.hum >= 0 && S.hum <= 100 && S.rep >= 0 && S.rep <= 100, `${where} : jauge hors bornes`);
}
function start(o = {}) {
  T.newGame({ seed: o.seed ?? 1 + Math.floor(R() * 1e9), sexe: R() < .5 ? 'h' : 'f', pseudo: 'Test', city: o.city || CITY[Math.floor(R() * CITY.length)], start: o.start || STARTS[Math.floor(R() * 4)], home: o.home || ['coloc', 'studio', 'parents'][Math.floor(R() * 3)] });
  T.ST.flags.noQev = !o.qev; // les tests d’une mécanique isolée se passent d’événements d’entreprise
  if (o.biz !== false) T.createBiz({ name: 'Test', prod: o.prod || PRODS[Math.floor(R() * 3)], put: T.ST.cash, honor: o.honor ?? 6000, bank: o.bank ?? 8000, sup: o.sup });
}
function yearEnd(annual) { const S = T.ST; if (S.ev) { const e = T.evById(S.ev); if (e.bet) T.chooseEvent(null, R() < .3 ? Math.floor(S.cash * .05) : 0); else T.chooseEvent(R() < .5 ? 'a' : 'b'); } if (annual) annual(); T.closeYear(); }
// Partie Standard complète avec un bot ; vérifie les invariants à chaque trimestre et les vues pures.
function play(bot, o = {}) {
  const P = makePlayer(T, rnd); start({ ...o, biz: false, qev: true }); P.setProd(o.prod || PRODS[Math.floor(R() * 3)]); P.create(bot, true);
  let q = 0, worst = Infinity;
  while (!T.ST.over && q < 100) {
    for (let k = 0; k < 4 && T.ST.q <= 4; k++) {
      P.rebound(bot); const d = P.quarter(bot);
      if (T.ST.biz && d) { const rs = T.ST.rs, snap = T.serialize(); T.forecast(d); T.bizValue(T.ST.biz); T.payNeeded(); T.budget(); T.tipsFor('biz'); T.tipsFor('home'); T.yearNews(); T.where100(); check(T.ST.rs === rs && T.serialize() === snap, 'une vue a modifié l’état ou tiré du hasard'); }
      const out = T.playQuarter(d); q++; invariants(`${bot} ${out.y} T${out.q}`); if (o.each) o.each(out);
    }
    yearEnd(() => P.annual(bot)); invariants(`${bot} clôture ${T.ST.year - 1}`); worst = Math.min(worst, T.real(T.net()));
  }
  check(T.ST.over && T.ST.year === 2046 && q === 80, `${bot} : partie Standard incomplète (${q} trimestres, ${T.ST.year})`);
  return { worst, end: T.real(T.net()) };
}

if (!BALANCE) {
  test('Chiffres officiels : barème de l’impôt (F1419), IS 15 % / 25 % (A16250), prêt d’honneur, délais de paiement (L441-10)', () => {
    T.newGame({ seed: 1 });
    check(T.irCalc(11600, 1) === 0, 'tranche à 0 %');
    const t = T.irCalc(30000, 1); check(Math.abs(t - ((29579 - 11600) * .11 + (30000 - 29579) * .30)) < .01, 'barème 30 000 € : ' + t);
    check(Math.abs(T.irCalc(60000, 2) - 2 * T.irCalc(30000, 1)) < .01, 'quotient conjugal');
    check(T.IS_LOW === .15 && T.IS_CAP === 42500 && T.IS_HIGH === .25, 'taux d’IS');
    check(Math.abs(T.isCalc(60000) - (42500 * .15 + 17500 * .25)) < .01, 'IS sur 60 000 € : 10 750 €');
    check(T.HONOR_MAX === 10000 && T.RETIRE_AGE === 64 && T.PAY_MAX_DAYS === 60, 'paramètres officiels');
    for (const k in T.SECTORS.commerce.sup) check(T.SECTORS.commerce.sup[k].pay <= T.PAY_MAX_DAYS, `fournisseur ${k} au-delà de 60 jours`);
  });
  test('Fiscalité des enveloppes', () => {
    T.newGame({ seed: 2 }); const S = T.ST;
    S.env.cto.open = S.year; check(Math.abs(T.taxOn('cto', 1000) - 314) < .01, 'flat tax 31,4 %');
    S.env.pea.open = S.year - 6; check(Math.abs(T.taxOn('pea', 1000) - 186) < .01, 'PEA après 5 ans');
    S.env.av.open = S.year - 3; check(Math.abs(T.taxOn('av', 1000) - 300) < .01, 'AV avant 8 ans');
  });
  test('Plus d’études ni de secteurs hors v3 ni de chiffres fixés d’avance', () => {
    for (const n of ['DOMS', 'INDEP', 'examOk', 'graduate', 'CROUS', 'bizYear', 'BRIDGE']) check(!ctx.HAS(n), `${n} existe encore`);
    check(Object.keys(T.SECTORS).join() === 'commerce,resto,btp,saas', 'les 4 secteurs de la v3');
    for (const k of ['grow', 'mult', 'mar', 'ca']) check(!(k in T.SECTORS.commerce), `paramètre figé « ${k} » dans le Commerce`);
  });
  test('Départ à 22 ans : chaque ville, chaque parcours, chaque produit démarre avec un budget fini, un stock et une décision', () => {
    for (const c of CITY) for (const s of STARTS) for (const p of PRODS) {
      start({ city: c, start: s, prod: p }); const S = T.ST, B = S.biz; invariants(`${c}/${s}/${p}`);
      check(S.age === 22 && S.year === 2026 && S.q === 1, 'départ'); check(B && T.stockN(B) >= T.moqOf(B, 'eu'), 'stock de lancement'); check(Number.isFinite(T.monthRest()), 'budget');
      check(S.ev, 'pas de décision la 1re année'); check(B.pay >= 0 && T.monthRest() >= -1, `${c}/${s} : le salaire de départ ne couvre pas le budget perso (${Math.round(T.monthRest())} €)`);
      if (s === 'com') check(S.debts.some(d => d.k === 'stu' && d.left === 15000), 'prêt étudiant de 15 000 €');
      if (s === 'auto') check(S.flow.depart === 6000, 'autodidacte : 3 000 € de plus');
    }
  });
  test('Parties Standard complètes, six bots (invariants à chaque trimestre, vues pures, jamais sous −50 000 € réels)', () => {
    let worst = 0; for (const b of ['raisonnable', 'agressif', 'premium', 'radin', 'auto', 'idiot']) for (let i = 0; i < 4; i++) worst = Math.min(worst, play(b).worst);
    check(worst >= -50000, `pire moment ${Math.round(worst)} € réels`);
  });
  test('Prévisionnel : une fourchette, jamais une valeur exacte, et le réel y tombe le plus souvent', () => {
    let inR = 0, n = 0;
    for (let i = 0; i < 8; i++) { start({ prod: PRODS[i % 3] }); for (let k = 0; k < 24 && !T.ST.over; k++) { if (T.ST.q > 4) { yearEnd(); continue; } const B = T.ST.biz; if (!B) break; const d = T.keepDec(B), F = T.forecast(d); check(F.caLo <= F.caHi + .01 && (F.caHi - F.caLo > 1 || F.capped), 'fourchette vide sans plafond annoncé'); const o = T.playQuarter(d); if (k >= 4 && o.R) { n++; if (o.R.ca >= F.caLo * .85 && o.R.ca <= F.caHi * 1.15) inR++; } } }
    check(n > 20 && inR / n >= .6, `réel dans la fourchette (±15 %) : ${Math.round(inR / Math.max(1, n) * 100)} % des trimestres`);
  });
  test('« Pourquoi ? » : chaque trimestre est expliqué (ventes, marge, trésorerie), ruptures et saturation chiffrées', () => {
    let rupt = 0;
    for (let i = 0; i < 6; i++) { start({ prod: PRODS[i % 3] }); for (let k = 0; k < 12 && T.ST.biz; k++) { if (T.ST.q > 4) { yearEnd(); continue; } const d = T.keepDec(T.ST.biz); if (k === 2) d.order = 0; const o = T.playQuarter(d); if (!o.R) continue;
      const ks = new Set(o.R.why.map(w => w.k)); check(ks.has('v') && ks.has('m') && ks.has('t'), 'explication incomplète');
      if (o.R.lostStock > 1) { rupt++; check(o.R.why.some(w => /Rupture de stock/.test(w.t)), 'rupture sans explication'); }
      for (const w of o.R.why) check(!/NaN|Infinity|undefined/.test(w.t), 'texte illisible : ' + w.t); } }
    check(rupt > 0, 'aucune rupture provoquée');
  });
  test('Stock et fournisseurs : minimum de commande, délais, paiement, décote, soldes seulement en janvier et juillet', () => {
    start({ prod: 'cafe', sup: 'eu', bank: 20000 }); const B = T.ST.biz;
    const d = T.cleanDec(B, { ...B.dec, sup: 'as', order: 10 }); check(d.order[B.prod] === T.moqOf(B, 'as'), 'minimum de commande');
    const c0 = B.cash, n0 = T.stockN(B); d.order = T.moqOf(B, 'as') * 2; d.soldes = .3;
    check(T.cleanDec(B, d).soldes === .3, 'soldes en T1'); T.playQuarter(d);
    check(T.pipeN(B) > 0 || B.last.why.some(w => /Asie/.test(w.t)), 'Asie : livré au trimestre suivant');
    check(B.flow.achats <= -d.order * T.unitCost(B, 'as', B.pos) + 1, 'Asie : payé à la commande');
    const d2 = T.keepDec(B); d2.soldes = .3; check(T.cleanDec(B, d2).soldes === 0, 'pas de soldes en T2');
    d2.sup = 'eu'; d2.order = T.moqOf(B, 'eu'); T.playQuarter(d2); check(T.payablesV(B) > 0, 'Europe : payé à 45 jours');
    // décote : un lot de plus de 4 trimestres perd la moitié de sa valeur
    B.lines[B.prod].lots.push({ n: 100, uc: 10, q: 1, age: 3 }); const dd = T.keepDec(B); dd.order = {}; T.playQuarter(dd); const L = B.lines[B.prod].lots.find(l => l.dep); check(!L || Math.abs(L.uc - 5) < .01, 'décote de 50 %');
    invariants('stock');
  });
  test('Rendements décroissants : doubler la promo ne double pas la notoriété ; le marché d’une zone est fini', () => {
    start({ prod: 'cosm' }); const B = T.ST.biz;
    const run = p => { const C = JSON.parse(JSON.stringify(B)), d = T.cleanDec(C, { ...B.dec, promo: { ville: p, region: 0 }, order: {} }); const X = { noise: { ville: 1, region: 1 }, late: false, conj: 1, fit: { cosm: 1 } }; T.runQuarter(C, d, X); return C.zones.ville.N; };
    const n0 = run(0), n1 = run(5000), n4 = run(20000); check((n4 - n0) / (n1 - n0) < 2.2 && (n4 - n0) / (n1 - n0) > 1.8, `effet de la promo ×4 : ×${((n4 - n0) / (n1 - n0)).toFixed(2)} (attendu ≈ ×2)`);
    const C = JSON.parse(JSON.stringify(B)); C.zones.ville.N = 4; const d = T.cleanDec(C, { ...B.dec, px: .6, order: {} }); C.lines.cosm.lots = [{ n: 1e7, uc: 1, q: 1.2, age: 0 }]; C.team.emp = 300;
    const r = T.runQuarter(C, d, { noise: { ville: 1, region: 1 }, late: false, conj: 1, fit: { cosm: 1 } }); check(r.D < T.SECTORS.commerce.prods.cosm.mkt * 1.4, `demande ${Math.round(r.D)} au-delà du marché`);
  });
  test('Équipe et complexité : au-delà de 8 personnes sans chef·fe d’équipe, chacun produit moins', () => {
    start({ prod: 'cafe' }); const B = T.ST.biz, d = T.cleanDec(B, B.dec);
    const cap = n => { const C = JSON.parse(JSON.stringify(B)); C.team = { emp: n, com: 0, man: 0, cad: 0 }; return T.capacityOf(C, d); };
    const per8 = (cap(8) - cap(0)) / 8, per16 = (cap(16) - cap(0)) / 16; check(per16 < per8 * .9, 'pas de perte d’efficacité');
    const C = JSON.parse(JSON.stringify(B)); C.team = { emp: 16, com: 0, man: 1, cad: 0 }; check(T.capacityOf(C, d) > cap(16), 'un·e chef·fe d’équipe ne change rien');
  });
  test('Clôture annuelle : IS, prime, dividende (PFU 31,4 %), argent perso et argent de la boîte séparés', () => {
    let tested = 0;
    for (let i = 0; i < 30 && tested < 3; i++) { start({ prod: PRODS[i % 3], bank: 20000 }); let B = T.ST.biz, A = null;
      for (let y = 0; y < 8 && T.ST.biz; y++) { for (let k = 0; k < 4 && T.ST.biz; k++) { const d = T.keepDec(B); d.team.emp = 1; d.time = { c: 30, p: 50, g: 20 }; T.playQuarter(d); }
        if (!T.ST.biz) break; A = T.affectPreview(0, 0); if (A.Y.res > 0 && A.divMax > 0) break; A = null; yearEnd(); B = T.ST.biz; }
      if (!A || !T.ST.biz || T.ST.q !== 5) continue; B = T.ST.biz;
      const pm = T.primeMax(), P = T.affectPreview(pm / 2, 0), D = T.affectPreview(0, A.divMax);
      check(P.is < A.is || A.is === 0, 'la prime ne réduit pas l’IS'); check(Math.abs(D.divNet - A.divMax * (1 - .314)) < .01, 'dividende net de 31,4 %');
      check(Math.abs(A.is - T.isCalc(Math.max(0, A.res - B.lossCarry))) < .01, 'IS');
      const c0 = T.ST.cash, b0 = B.cash, Z = T.bizAffect(0, A.divMax); check(Math.abs(T.ST.cash - c0 - Z.divNet - (B.cca ? 0 : 0)) < 1 || B.flow['compte courant'], 'dividende perso');
      check(B.cash <= b0 - Z.is - Z.div + .01, 'trésorerie après dividende'); invariants('clôture'); tested++; }
    check(tested >= 1, 'aucune année bénéficiaire testée');
  });
  test('Faillite cohérente : message avec sa raison, rebond possible, dettes perso plafonnées', () => {
    let fails = 0;
    for (let i = 0; i < 25; i++) { start({ prod: PRODS[i % 3], bank: 0, honor: 0 }); for (let k = 0; k < 16 && !T.ST.over; k++) { if (T.ST.q > 4) { yearEnd(); continue; }
      const B = T.ST.biz; const d = B ? T.cleanDec(B, { ...B.dec, order: T.moqOf(B, 'eu') * 6, promo: { ville: 20000, region: 0 }, pay: 4000 }) : null; const o = T.playQuarter(d);
      const f = o.N.find(x => /Faillite/.test(x)); if (f) { fails++; check(/cessation de paiements/.test(f) && /découvert/.test(f), 'faillite sans raison : ' + f); check(T.canCreate(), 'pas de rebond possible'); break; } } invariants('faillite'); }
    check(fails > 5, `trop peu de faillites provoquées (${fails})`);
  });
  test('Déterminisme : même graine, même partie ; sauvegarde rechargée à l’identique', () => {
    const go = () => { R = mulberry(77); play('raisonnable', { seed: 4242, prod: 'cafe', city: 'lyon', start: 'com', home: 'coloc' }); return T.serialize(); };
    check(go() === go(), 'deux parties identiques divergent');
    R = mulberry(5); start({ seed: 99 }); for (let k = 0; k < 6; k++) T.playQuarter(T.keepDec(T.ST.biz)); const s1 = T.serialize();
    const after = () => { for (let k = 0; k < 6 && T.ST.biz; k++) { if (T.ST.q > 4) { yearEnd(); continue; } T.playQuarter(T.keepDec(T.ST.biz)); } return T.serialize(); };
    R = mulberry(9); const a = after(); T.restore(s1); check(T.serialize() === s1, 'aller-retour différent'); R = mulberry(9); check(after() === a, 'la partie rechargée diverge');
    check(T.restore('{pas du json') === null, 'sauvegarde abîmée acceptée');
    const old = T.restore(JSON.stringify({ v: 2, hist: [{ n: 1234 }] })); check(old && old.legacy, 'une partie v2 n’est pas reconnue comme ancienne');
  });
  test('Événements de l’année : jamais deux fois en 5 ans', () => {
    start({}); const seen = {};
    while (!T.ST.over) { if (T.ST.q > 4) { const id = T.ST.ev; if (id) { check(!(id in seen) || T.ST.year - seen[id] >= 5, `${id} répété en ${T.ST.year}`); seen[id] = T.ST.year; } yearEnd(); continue; } T.playQuarter(T.ST.biz ? T.keepDec(T.ST.biz) : null); }
  });
  test('Accueil du produit : caché deux trimestres puis affiché en clair ; l’étude de marché l’annonce dès le départ (±7 %)', () => {
    let shown = 0;
    for (let i = 0; i < 12; i++) { start({ prod: PRODS[i % 3] }); const B = T.ST.biz, L = B.lines[B.prod];
      check(L.fitEst === 1 && !L.known, 'accueil connu dès le départ sans étude');
      const o1 = T.playQuarter(T.keepDec(B)); check(!o1.N.some(n => /🔎/.test(n)), 'accueil révélé après un seul trimestre');
      const o2 = T.playQuarter(T.keepDec(B)); if (!T.ST.biz) continue; check(L.known && L.fitEst === L.fit, 'accueil non révélé après deux trimestres');
      check(o2.N.some(n => /🔎/.test(n) && /% de demande|comme prévu/.test(n)), 'accueil révélé sans message clair');
      if (Math.abs(L.fit - 1) > .1) { check(o2.R.why.some(w => /plaît (moins|plus) que prévu : [+−]\d+ % de demande/.test(w.t)), '« Pourquoi ? » ne chiffre pas l’accueil'); shown++; } }
    check(shown > 0, 'aucun accueil marqué testé');
    T.newGame({ seed: 77, city: 'lyon', start: 'auto', home: 'coloc' }); const c0 = T.ST.cash; const B = T.createBiz({ name: 'Étude', prod: 'cosm', put: T.ST.cash, honor: 6000, study: true });
    check(B.flow.etude === -2000, 'étude payée 2 000 €'); for (const p of T.startProds()) check(Math.abs(Math.log(B.studied[p] / T.ST.fits.f[p])) < .35, 'étude trop loin du vrai accueil');
    check(B.lines.cosm.fitEst === B.studied.cosm, 'le prévisionnel n’utilise pas l’étude');
    const sd = T.SECTORS.commerce.fit; check(sd >= .18 && sd <= .22, 'écart-type de l’accueil ≈ 20 %');
  });
  test('Changer de produit ou de positionnement : coût, perte de notoriété, déstockage à moitié prix ; lancer un produit', () => {
    start({ prod: 'cafe', bank: 30000 }); const B = T.ST.biz; for (let k = 0; k < 3; k++) T.playQuarter(T.keepDec(B));
    const N0 = B.zones.ville.N, sv = T.stockV(B, 'cafe') + T.pipeN(B, 'cafe') * 0, I = T.bizReplace('cafe', 'cosm', false);
    check(I && !B.lines.cafe && B.lines.cosm && B.prod === 'cosm', 'remplacement');
    check(Math.abs(B.zones.ville.N - N0 * .7) < 1e-9, 'seul produit remplacé : −30 % de notoriété'); check(B.adj.c === T.launchCost(false) && B.adj.l > 0, 'lancement et perte de déstockage passés en charges');
    const o = T.playQuarter(T.keepDec(B)); check(o.R.why.some(w => /Lancement de produit/.test(w.t)) && o.R.why.some(w => /soldeur/.test(w.t)), '« Pourquoi ? » ne montre pas le changement de produit');
    if (T.ST.q > 4) yearEnd();
    check(T.canLaunch(B, 'acc') && T.bizLaunch('acc', true) > 0 && B.lines.acc && B.studied.acc, 'lancement d’un deuxième produit');
    const d = T.keepDec(B); check(d.order.acc > 0 || T.stockN(B, 'acc') > 0, 'pas de commande suggérée pour le nouveau produit'); T.playQuarter(d); invariants('gamme');
    check(T.bizStop('acc') > 0 && !B.lines.acc, 'arrêt d’un produit'); check(!T.bizStop(B.prod), 'on ne peut pas arrêter son seul produit');
    const N1 = B.zones.ville.N, dp = T.keepDec(B); dp.pos = 'premium'; T.playQuarter(dp); check(B.pos === 'premium' && B.last.why.some(w => /−30 % de notoriété/.test(w.t)), 'changer de positionnement ne coûte pas de notoriété');
  });
  test('Zones France, Europe, International : ouvertes dans l’ordre, coût d’entrée, frais fixes, transport, TVA et douane', () => {
    start({ prod: 'cosm', bank: 30000 }); const B = T.ST.biz; T.bizCca(0);
    check(!T.canOpen(B, 'france') && T.canOpen(B, 'region'), 'la France avant la région');
    B.cash += 1e6; B.flow.test = 1e6; for (const z of ['region', 'france', 'europe', 'inter']) { const c = T.bizOpen(z); check(c === T.SECTORS.commerce.zones[z].entry, `coût d’entrée ${z}`); }
    const d = T.keepDec(B); for (const z in d.promo) d.promo[z] = 20000; const o = T.playQuarter(d);
    check(o.R.duty > 0, 'pas de douane à l’international'); check(Object.keys(o.R.caZ).length === 5, 'ventes absentes d’une zone'); check(o.R.frais > (700 + 4000 + 10000 + 20000) * 3 * .99, 'frais fixes des zones lointaines');
    check(o.R.why.some(w => /Tes ventes par zone/.test(w.t)), 'ventes par zone non expliquées');
    for (let k = 0; k < 2; k++) T.playQuarter(T.keepDec(B)); check(['france', 'europe', 'inter'].every(z => B.zones[z].fitEst === B.zones[z].fit), 'accueil des zones non révélé'); invariants('zones');
  });
  test('Canaux : commission des places de marché, revendeurs à moitié prix payés à 60 jours, boutiques (bail, vitrine)', () => {
    start({ prod: 'vet', bank: 30000 }); const B = T.ST.biz; B.cash += 2e5; B.flow.test = 2e5;
    const d = T.keepDec(B); d.ch = { mp: true, rev: true }; d.shops = 1; const o = T.playQuarter(d);
    check(o.R.caC.mp > 0 && o.R.caC.rev > 0 && o.R.caC.shop > 0, 'un canal ne vend rien'); check(o.R.comm > 0 && o.R.shopC > 0, 'commission ou boutique gratuite');
    check(B.recv.length === 1 && Math.abs(B.recv[0].a - o.R.deferred) < .01 && o.R.deferred > 0, 'revendeurs : rien à encaisser au trimestre suivant');
    const due = B.recv[0].a, o2 = T.playQuarter(T.keepDec(B)); check(Math.abs(o2.R.rin - due) < .01, 'créance revendeurs non encaissée');
    check(o.R.why.some(w => /revendeurs paient à 60 jours/.test(w.t)), 'délai des revendeurs non expliqué'); invariants('canaux');
  });
  test('Concurrence qui réagit : guerre des prix si tu casses les prix, nouvel entrant annoncé un trimestre avant', () => {
    start({ prod: 'cafe', bank: 30000 }); const B = T.ST.biz; let war = false;
    for (let k = 0; k < 6; k++) { const d = T.keepDec(B); d.px = .8; const o = T.playQuarter(d); if (o.R && o.R.war.length) war = true; if (T.ST.q > 4) yearEnd(); }
    check(war && B.zones.ville.pw < .95 && B.zones.ville.pw >= .7, 'pas de guerre des prix'); for (let k = 0; k < 8 && T.ST.biz; k++) { const d = T.keepDec(B); d.px = 1; T.playQuarter(d); if (T.ST.q > 4) yearEnd(); } check(B.zones.ville.pw > .97, 'les concurrents ne remontent pas leurs prix');
    let seen = 0;
    for (let i = 0; i < 40 && !seen; i++) { start({ prod: PRODS[i % 3], bank: 30000 }); const C = T.ST.biz; for (let k = 0; k < 40 && T.ST.biz && !seen; k++) { if (T.ST.q > 4) { yearEnd(); continue; }
      const d = T.keepDec(C); d.promo.ville = 6000; const o = T.playQuarter(d); const a = o.N.find(n => /annonce son arrivée/.test(n));
      if (a && C.threat) { const z = C.threat.z, cx = C.zones[z].cx; if (T.ST.q > 4) yearEnd(); const o2 = T.playQuarter(T.keepDec(C)); check(o2.N.some(n => /est arrivé/.test(n)) && C.zones[z].cx > cx * 1.2, 'l’entrant annoncé n’arrive pas au trimestre suivant'); seen++; } } }
    check(seen > 0, 'aucun nouvel entrant annoncé en 40 parties');
  });
  test('Salaire : « Garder mes réglages » et le pilote suivent le salaire nécessaire ; jamais « serrer la ceinture » avec plus de 6 mois de charges en trésorerie', () => {
    start({ prod: 'cosm', bank: 30000 }); const B = T.ST.biz; B.cash += 1e5; B.flow.test = 1e5; B.pay = B.dec.pay = 0;
    const need = T.payNeeded(); check(need > 0 && T.keepDec(B).pay === need && T.autoDec(B).pay >= need, 'le salaire ne suit pas le besoin');
    B.cash = 100; B.flow.test -= 1e5 + 100; const k = T.keepDec(B); check(k.pay < need && k.payShort === need, 'pas d’alerte quand la trésorerie ne permet pas le salaire');
    const o = T.playQuarter(k); check(o.N.some(n => /ne couvre pas ton budget perso/.test(n)), 'alerte de salaire absente');
    let belt = 0, games = 0;
    for (let i = 0; i < 30; i++) { R = mulberry(seed + 900 + i); const P = makePlayer(T, rnd); start({ biz: false }); P.setProd(PRODS[i % 3]); P.create('auto', true); games++;
      while (!T.ST.over) { for (let q = 0; q < 4 && T.ST.q <= 4; q++) { P.rebound('auto'); const o = T.playQuarter(P.quarter('auto')); if (o.N.some(n => /serres la ceinture/.test(n))) { belt++; check(T.ST.flags.beltMo <= 6, `« serre la ceinture » avec ${T.ST.flags.beltMo.toFixed(1)} mois de charges en trésorerie`); } }
        yearEnd(() => P.annual('auto')); } }
    check(games === 30, 'parties du pilote');
  });
  test('Fermer sa boîte : liquidation amiable (compte courant puis boni) ou dépôt de bilan', () => {
    start({ prod: 'cafe', bank: 0 }); let B = T.ST.biz; T.bizCca(Math.min(500, T.ST.cash)); const I = T.closeInfo(B), c0 = T.ST.cash;
    check(I.ok, 'une boîte neuve est solvable'); const r = T.bizClose(); check(!T.ST.biz && Math.abs(T.ST.cash - c0 - I.pocket) < .02 && T.ST.prof === 'chomage', 'liquidation amiable');
    start({ prod: 'cafe', bank: 30000 }); B = T.ST.biz; B.cash = -2000; B.flow.test = -2000 - Object.values(B.flow).reduce((a, b) => a + b, 0) + B.flow.test || 0;
    const r2 = T.bizClose(); check(r2.fail && r2.N.some(n => /déposé le bilan/.test(n)) && T.canCreate(), 'dépôt de bilan');
  });
  test('Sauvegarde v3 (étape A) migrée en v4 et jouable', () => {
    start({ prod: 'vet', seed: 31 }); for (let k = 0; k < 3; k++) T.playQuarter(T.keepDec(T.ST.biz));
    const o = JSON.parse(T.serialize()), B = o.biz, L = B.lines.vet; o.v = 3; B.lots = L.lots; B.pipe = L.pipe; B.fit = L.fit; B.fitEst = L.fitEst; delete B.lines; delete B.ch; delete B.shops; delete B.recv; delete B.threat; delete B.studied;
    B.zones = { ville: { open: true, N: B.zones.ville.N }, region: { open: false, N: 0 } }; B.dec.order = 300; delete B.dec.pch; delete B.dec.ch; delete B.dec.shops; delete o.fits;
    check(T.restore(JSON.stringify(o)) && T.ST.v === 5 && T.ST.biz.lines.vet.lots.length === L.lots.length && T.ST.biz.dec.order.vet === 300 && Array.isArray(T.ST.wb), 'migration v3 → v5');
    for (let k = 0; k < 6 && T.ST.biz; k++) { if (T.ST.q > 4) { yearEnd(); continue; } T.playQuarter(T.keepDec(T.ST.biz)); invariants('migrée'); }
    check(T.ST.biz ? T.bizLaunch('acc', false) > 0 : true, 'lancement après migration');
  });
  test('Formats Rapide / Standard / Carrière, « Continuer en Carrière », score avec bien-être', () => {
    const P = makePlayer(T, rnd);
    T.newGame({ seed: 5, city: 'lille', start: 'auto', home: 'coloc', fmt: 'rapide' }); P.setProd('cosm'); P.create('raisonnable', true);
    check(T.ST.endY === 2035 && T.ST.fmt === 'rapide', 'Rapide : fin en 2035'); let q = 0;
    while (!T.ST.over) { for (let k = 0; k < 4 && T.ST.q <= 4; k++) { P.rebound('raisonnable'); T.playQuarter(P.quarter('raisonnable')); q++; } yearEnd(() => P.annual('raisonnable')); invariants('rapide'); }
    check(q === 40 && T.ST.year === 2036 && T.ST.wb.length === 10, `Rapide : ${q} trimestres, ${T.ST.wb.length} années de bien-être`);
    const w = T.ST.wb.reduce((a, b) => a + b, 0) / 10, sc = T.scoreOf(); check(Math.abs(sc - Math.round(T.real(T.net()) / 1000 * (.4 + 1.2 * w / 100))) <= 1, 'score = patrimoine × (0,4 + 1,2 × bien-être)');
    check(T.canContinue() && T.continueCareer() && !T.ST.over && T.ST.fmt === 'carriere' && T.ST.endY === 2067 && T.ST.scores.rapide.score === sc, 'Continuer en Carrière');
    for (let k = 0; k < 4; k++) T.playQuarter(T.ST.biz ? T.keepDec(T.ST.biz) : null); yearEnd(); invariants('carrière'); check(T.ST.year === 2037, 'la Carrière continue');
    T.newGame({ seed: 6, fmt: 'carriere' }); check(T.ST.endY === 2067, 'Carrière : jusqu’à 64 ans'); T.newGame({ seed: 6 }); check(T.ST.endY === 2045 && T.ST.fmt === 'standard', 'Standard par défaut');
    check(T.rankOf(10, 'rapide')[0] === '🥉' && T.rankOf(5000, 'standard')[0] === '👑' && T.rankOf(1000, 'carriere')[0] === '🥇', 'rangs propres à chaque format');
  });
  test('« Passer des années » : pilote automatique, aucune décision, −5 d’humeur et de couple par an, bloqué par un dossier urgent', () => {
    start({ prod: 'cosm', bank: 20000 }); const B = T.ST.biz; B.cash += 5e4; B.flow.test = 5e4;
    T.playQuarter(T.keepDec(B)); check(T.passBlock() && T.passYears(2).err, 'on peut passer en cours d’année');
    for (let k = 0; k < 3; k++) T.playQuarter(T.keepDec(B)); yearEnd();
    const y = T.ST.year, h = T.ST.hum, r = T.passYears(2); check(!r.err, 'refus : ' + r.err);
    check(T.ST.year === y + r.years && r.years >= 1 && T.ST.q === 1, 'années non passées'); invariants('passer des années');
    const C = T.ST.biz; if (C) { C.cash = -1; C.flow.test2 = -1 - Object.values(C.flow).reduce((a, b) => a + b, 0) + (C.flow.test2 || 0); check(/découvert/.test(T.passBlock()), 'passer des années malgré un découvert'); }
    // −5 par an : même partie, même graine, une année passée contre une année jouée au pilote à la main
    const play = pass => { R = mulberry(31); start({ seed: 88, prod: 'cafe', bank: 20000 }); const D = T.ST.biz; D.cash += 5e4; D.flow.test = 5e4; T.ST.couple = 70; T.ST.partner = 'Léa';
      if (pass) T.passYears(1); else { for (let k = 0; k < 4; k++) T.playQuarter(T.autoDec(T.ST.biz)); if (T.ST.ev) { T.ST.evY[T.ST.ev] = T.ST.year; T.ST.ev = null; } T.closeYear(); } return [T.ST.hum, T.ST.couple]; };
    const a = play(false), b = play(true); check(a[0] - b[0] === 5 && a[1] - b[1] === 5, `humeur et couple : ${a} contre ${b}`);
  });
  test('Carrière : céder (abattement de 500 000 €), transmettre (Dutreil), garder ; prévisionnel du tutoriel comparé au réel', () => {
    start({ prod: 'cosm', bank: 20000 }); const B = T.ST.biz; B.cash += 2e6; B.flow.test = 2e6;
    const c = T.exitInfo('ceder'), pv = Math.max(0, T.bizGross() - B.capIn); check(Math.abs(c.tax - ((pv - Math.min(pv, 5e5)) * .128 + pv * .186)) < 1, 'impôt de cession');
    check(T.exitInfo('transmettre').no, 'transmettre sans enfant'); T.ST.kids = 2; const t = T.exitInfo('transmettre'); check(t.droits >= 0 && t.droits < t.gross * .25 * .5, 'droits Dutreil');
    const c0 = T.ST.cash, I = T.careerExit('ceder'); check(!T.ST.biz && Math.abs(T.ST.cash - c0 - I.pocket) < .02 && T.ST.exitDone === 'ceder' && !T.careerExit('garder'), 'cession');
    T.newGame({ seed: 9, city: 'lyon', start: 'auto', home: 'coloc', tutoFc: 90000 }); T.createBiz({ name: 'T', prod: 'cafe', put: T.ST.cash, honor: 6000 });
    for (let k = 0; k < 4; k++) T.playQuarter(T.keepDec(T.ST.biz)); T.bizAffect(0, 0); const tc = T.tutoCheck(); check(tc && tc.fc === 90000 && tc.ca > 0, 'prévisionnel du tutoriel');
  });
  test('Événements d’entreprise : au moins 40, 7 familles, 1 trimestre sur 3, jamais deux fois en 5 ans, filtrés, au moins 10 dossiers', () => {
    const Q = T.QEVS; check(Q.length >= 40, `${Q.length} événements`); check(new Set(Q.map(e => e.f)).size === 7, 'les 7 familles');
    check(Q.filter(e => /bDoss/.test(String(e.a && e.a.run) + String(e.b && e.b.run))).length >= 10, 'moins de 10 événements ouvrent un dossier');
    check(Q.every(e => e.bet ? e.bet.run : (e.safe === 'a' || e.safe === 'b') && e.a.fx && e.b.fx), 'chaque événement a des effets affichés et un choix prudent');
    let quarters = 0, drawn = 0, doss = 0, steps = 0;
    for (let i = 0; i < 24; i++) { R = mulberry(seed + 500 + i); start({ prod: PRODS[i % 3], bank: 30000, qev: true }); const seen = {};
      for (let k = 0; k < 60 && !T.ST.over; k++) { if (T.ST.q > 4) { const o = (yearEnd(), null); continue; } const B = T.ST.biz; if (!B) break;
        if (k % 8 === 0) { const d = T.keepDec(B); d.ch.rev = true; B.dec.ch.rev = true; T.playQuarter(d); quarters++; continue; }
        const E = T.ST.qev; if (E) { drawn++; const e = T.qevById(E.id); check(e.c(B), `${E.id} tiré hors de son filtre`); if (/chaine|impaye/.test(E.id)) check(B.ch.rev, `${E.id} sans revendeurs`);
          check(!(E.id in seen) || T.ST.year - seen[E.id] >= 5, `${E.id} deux fois en moins de 5 ans`); seen[E.id] = T.ST.year;
          const txt = [e.t, e.p].concat(e.bet ? [] : [e.a.fx, e.b.fx, e.a.t, e.b.t]).map(s => T.fill(s, E.P)).join(' '); check(!/NaN|undefined|Infinity|\{/.test(txt), 'texte illisible : ' + txt.slice(0, 120));
          const r = T.qevAuto(['safe', 'risky', 'random'][k % 3]); check(r && r.m && !/NaN|undefined/.test(r.m), 'réponse illisible'); }
        const n0 = (T.ST.bdoss || []).length; T.playQuarter(T.keepDec(B)); quarters++; invariants('événements'); doss = Math.max(doss, n0); }
      for (const D of T.ST.bdoss || []) check(D.due > D.open && D.due - D.open <= 3, 'dossier hors de 1 à 3 ans'); }
    const rate = drawn / quarters; check(rate > .22 && rate < .42, `fréquence ${rate.toFixed(2)} par trimestre (≈ 1/3)`); check(doss > 0, 'aucun dossier ouvert');
  });
  test('Dilemmes de vie : au moins 60, étiquetés par âge et situation, accordés, les parents ne paient jamais (sauf Noël et l’héritage)', () => {
    const L = T.EVENTS; check(L.length >= 60, `${L.length} dilemmes`); check(L.every(e => e.cond && e.cond.tag && e.cond.tag.a), 'dilemme sans étiquette d’âge et de situation');
    for (const s of ['seul', 'couple', 'marie', 'enfants']) check(L.some(e => e.cond.tag.s === s), `aucun dilemme pour la situation « ${s} »`);
    check(['kstart', 'ksuite', 'parents_sante', 'ehpad', 'heritage', 'rencontre', 'mariage', 'enfant'].every(id => T.evById(id)), 'une chaîne manque');
    const ok = new Set(['heritage', 'impots', 'dossier']);
    for (const sx of ['h', 'f']) for (const e of L) { if (e.bet) continue;
      for (const k of ['a', 'b']) { T.newGame({ seed: 3, sexe: sx, city: 'lyon' }); const S = T.ST; S.age = 40; S.couple = 60; S.partner = sx === 'h' ? 'Julie' : 'Thomas'; S.married = true; S.kids = 1; S.cash = 1e5; S.flow.test = 1e5 - Object.values(S.flow).reduce((a, b) => a + b, 0) + (S.flow.test || 0); S.flags.psante = 2030; S.flags.ehpad = { from: 2030, until: 2035, amt: 0 }; S.flags.dos_kstart = 1; S.flags.kstart = 2030; S.flags.bebe = 2040;
        const f0 = { ...S.flow }; S.ev = e.id; const msg = T.chooseEvent(k);
        for (const c in S.flow) if (S.flow[c] - (f0[c] || 0) > .01) check(ok.has(c), `${e.id}/${k} : de l’argent entre par « ${c} »`);
        const txt = [e.t, e.p, e[k].t, e[k].fx, msg].map(x => T.evText(x)).join(' '); check(!/NaN|undefined|%[A-Z]/.test(txt), 'texte illisible : ' + txt.slice(0, 100)); check(!/·(e|ère|se|rice|ne|ve)\b/.test(txt), `${e.id} (${sx}) : accord non fait : ` + txt.match(/\S*·\S*/)); } }
    T.newGame({ seed: 4, sexe: 'f' }); for (let i = 0; i < 20; i++) { T.ST.couple = null; T.meet(); check(T.PARTN.f.includes(T.ST.partner), 'partenaire du même sexe'); }
  });
  console.log(`\n${pass} réussi(s), ${fail} échec(s) · graine ${seed}`);
  process.exit(fail ? 1 : 0);
}

// ---------- équilibrage
import('./balance.mjs').then(m => m.run({ T, R: s => (R = mulberry(s)), rnd, n: nArg ? +nArg.split('=')[1] : 300, seed, posOnly: args.includes('--pos') }));
