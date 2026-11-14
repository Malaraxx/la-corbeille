// Petit outil : déroule une partie Standard avec un bot et affiche l'essentiel trimestre par trimestre.
//   node saison4/tests/peek.mjs                      (raisonnable, café, Lille, graine 7)
//   node saison4/tests/peek.mjs premium/cosm/lyon 42
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { makePlayer } from './balance.mjs';
const html = readFileSync(new URL('../src/la-corbeille-s4.html', import.meta.url), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const ctx = { console, Intl, JSON, Math }; vm.createContext(ctx);
const names=[...new Set([...js.split('/* ===== UI')[0].matchAll(/^function (\w+)/gm)].map(m=>m[1]))].concat(['SECTORS','STARTS','ROLES']);
vm.runInContext(js + ';globalThis.T={get ST(){return ST},'+names.join(',')+'};', ctx);
const T = ctx.T; const [bot = 'raisonnable', prod = 'cafe', city = 'lille'] = (process.argv[2] || '').split('/').map(x => x || undefined); const seed = +(process.argv[3] || 7);
let a = seed; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const P = makePlayer(T, rnd); T.newGame({ seed, city, start: 'auto', home: 'coloc' }); P.setProd(prod); P.create(bot, true);
const f = n => Math.round(n).toLocaleString('fr-FR');
while (!T.ST.over) {
  for (let q = 0; q < 4; q++) { P.rebound(bot); const o = T.playQuarter(P.quarter(bot)), r = o.R, B = T.ST.biz;
    console.log(`${o.y} T${o.q}`, r ? `CA ${f(r.ca)} · rés ${f(r.res)} · EBE ${f(r.ebe)} · tréso ${f(r.cash1)} · D ${f(r.D)} · vendu ${f(r.sold)} · cap ${r.cap} · fixes ${f(r.rent+r.frais+r.staff+r.dir+r.shopC)} promo ${f(r.promo)} mb ${f(r.mb)}` : T.ST.prof, B ? `· éq ${B.team.emp}/${B.team.com}/${B.team.man} · ${T.openZones(B).join('+')} · ${Object.keys(B.lines).map(p=>p+':'+B.lines[p].fit).join(',')} · pay ${B.pay}` : '', o.N.length ? '· ' + o.N.join(' | ').slice(0, 90) : ''); }
  const S = T.ST; if (S.ev) { const e = T.evById(S.ev); T.chooseEvent(e.bet ? null : 'a', 0); } P.annual(bot); T.closeYear();
  console.log(`   → patrimoine ${f(T.net())} € (${f(T.real(T.net()))} € de 2026)`);
}
console.log('FIN', T.ST.age, 'ans · patrimoine réel', f(T.real(T.net())));
