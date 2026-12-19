// Test de bout en bout dans un vrai navigateur (optionnel).
// Installation une fois : npm i -D playwright && npx playwright install chromium
// Lancement            : npm run e2e
// Joue une partie complète sur index.html, en desktop clair puis en mobile sombre,
// vérifie l'absence d'erreur JavaScript et de défilement horizontal, et enregistre des captures
// dans tests/screenshots/ (ignoré par git).
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('Playwright n’est pas installé. Lance : npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const url = pathToFileURL(join(root, 'index.html')).href;
const out = join(root, 'tests', 'screenshots');
mkdirSync(out, { recursive: true });

// Les décisions obligatoires arrivent une par une dans une fenêtre : répondre, puis « Continuer ».
let svHook = null; // appelé quand l'étape « Ton épargne » est à l'écran, avant de la valider
async function decide(pg) {
  const o = { timeout: 3000 };
  for (let k = 0; k < 12; k++) {
    if (await pg.$('[data-act=quiet-ok]')) { await pg.click('[data-act=quiet-ok]', o); continue; }
    if (await pg.$('[data-act=yc-ok]')) { await pg.click('[data-act=yc-ok]', o); continue; }
    if (await pg.$('[data-act=sv-go],[data-act=sv-later]') && svHook) await svHook();
    if (await pg.$('[data-act=sv-go]')) { await pg.click('[data-act=sv-go] >> nth=0', o); continue; }
    if (await pg.$('[data-act=sv-later]')) { await pg.click('[data-act=sv-later] >> nth=-1', o); continue; }
    if (await pg.$('[data-act=chap-ok]')) { await pg.click('[data-act=chap-ok]', o); continue; }
    if (await pg.$('[data-act=bud-ok]')) { await pg.click('[data-act=bud-ok]', o); continue; }
    if (await pg.$('[data-act=dec-ok]')) { await pg.click('[data-act=dec-ok]', o); continue; }
    if (await pg.$('[data-act=life]')) { // une réponse peut être refusée (apport insuffisant) : on essaie les suivantes
      const n = (await pg.$$('[data-act=life]')).length;
      for (let i = 0; i < n && !(await pg.$('[data-act=dec-ok]')); i++) await pg.click(`[data-act=life] >> nth=${i}`, o);
      continue; }
    if (await pg.$('[data-act=ev-pass]')) { await pg.click('[data-act=ev-pass]', o); continue; }
    if (await pg.$('[data-act=ev-choice]')) { // un choix peut être refusé (pas assez d'argent) : on essaie les autres, du dernier au premier
      const n = (await pg.$$('[data-act=ev-choice]')).length;
      for (let i = n - 1; i >= 0 && !(await pg.$('[data-act=dec-ok]')); i--) await pg.click(`[data-act=ev-choice] >> nth=${i}`, o);
      continue; }
    break;
  }
}
// Tout tient sur un écran : la page elle-même ne défile jamais.
async function noScroll(pg, name, where) {
  if (await pg.evaluate('document.documentElement.scrollHeight > window.innerHeight + 1 || document.documentElement.scrollWidth > window.innerWidth + 1')) errors.push(`${name} : la page défile (${where})`);
  const over = await pg.evaluate(`[...document.querySelectorAll('.card')].filter(c => c.scrollHeight > c.clientHeight + 2).map(c => c.className.split(' ').filter(k => k !== 'more').pop())`);
  if (over.length) console.log(`  ${name} · ${where} : défilement interne dans ${over.join(', ')}`);
}

// Fin d'année : passer par le point de juillet s'il est proposé, puis au 31 décembre.
async function endYear(pg, shot) {
  if (await pg.$('[data-act=july]')) { await pg.click('[data-act=july]'); if (shot) { await pg.waitForTimeout(450); await pg.screenshot({ path: shot, fullPage: false }); } if (await pg.$('[data-act=july-ok]')) await pg.click('[data-act=july-ok]'); }
  await pg.click('[data-act=end]');
}
async function step(pg) {
  const o = { timeout: 3000 };
  if (await pg.$('[data-act=skip-anim]')) return pg.click('[data-act=skip-anim]', o);
  if (await pg.$('[data-act=next]')) return pg.click('[data-act=next]', o);
  await decide(pg);
  if (await pg.$('[data-act=achat]:not([disabled])') && Math.random() < .3) await pg.click('[data-act=achat]:not([disabled]) >> nth=0', o);
  await endYear(pg);
}

const errors = [];
const ONLY = process.env.E2E_ONLY || ''; // ex. E2E_ONLY=tel : seulement les téléphones
const browser = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
for (const [name, viewport, colorScheme] of [['desktop', { width: 1280, height: 720 }, 'light'], ['mobile', { width: 390, height: 844 }, 'dark']]) {
  if (ONLY && !name.startsWith(ONLY)) continue;
  const ctx = await browser.newContext({ viewport, colorScheme });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(`${name} : ${e.message}`));
  pg.on('console', m => { const where = (m.location() && m.location().url) || ''; if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(where + ' ' + m.text())) errors.push(`${name} : ${m.text()} ${where}`.trim()); });
  pg.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errors.push(`${name} : échec de chargement ${r.url()}`); });
  await pg.goto(url);
  // création du profil
  // une question par fenêtre : chaque réponse passe à la suivante
  await pg.screenshot({ path: join(out, `${name}-0a-question1.png`), fullPage: false });
  await pg.click(`[data-act=setg][data-v=${name === 'desktop' ? 'm' : 'f'}]`);
  await pg.click('[data-act=set][data-k=city][data-v=lyon]');
  await pg.click('[data-act=set][data-k=couple][data-v=true]');
  await pg.click('[data-act=custom][data-v="0"]');
  await pg.click('[data-act=set][data-k=sal][data-v="2"]');
  await pg.click('[data-act=wz-back]');
  if (!(await pg.$('[data-act=set][data-k=sal][data-v="2"][aria-pressed=true]'))) errors.push(`${name} : Retour ne garde pas le salaire choisi`);
  await pg.click('[data-act=set][data-k=sal][data-v="2"]');
  await pg.click('[data-act=set][data-k=cap][data-v="1"]');
  await pg.waitForTimeout(300); await pg.screenshot({ path: join(out, `${name}-0c-metier.png`), fullPage: false });
  await pg.click(`[data-act=job][data-m=${name === 'desktop' ? 'tech' : 'finance'}]`);
  await pg.click('[data-act=world][data-w=hasard]');
  await pg.screenshot({ path: join(out, `${name}-0b-objectifs.png`), fullPage: false });
  await modalFits(pg, name + ' objectifs');
  await pg.click('[data-act=wz-next]');
  await pg.screenshot({ path: join(out, `${name}-0-depart.png`), fullPage: false });
  await noScroll(pg, name, 'création du profil');
  if (!(await pg.isVisible('[data-act=start]'))) errors.push(`${name} : bouton Commencer caché au récapitulatif`);
  if (!(await pg.$('.warnbox'))) errors.push(`${name} : avertissement absent de l’écran de départ`);
  await pg.click('.warnbox [data-act=rules]'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: join(out, `${name}-0b-regles.png`), fullPage: false });
  await pg.keyboard.press('Escape');
  if (await pg.$('#rules')) errors.push(`${name} : Échap ne ferme pas les règles`);
  await pg.click('[data-act=start]');
  // choix du logement
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: join(out, `${name}-1a-logement.png`), fullPage: false });
  await pg.click('.opt.reco');
  await pg.click('[data-act=onb-next]');
  await pg.waitForTimeout(500);
  if (!(await pg.$('[data-act=chap-ok]'))) errors.push(`${name} : pas de carte de chapitre au départ`);
  await pg.screenshot({ path: join(out, `${name}-1e-chapitre.png`), fullPage: false });
  await decide(pg);
  // les quatre onglets
  await pg.waitForTimeout(500);
  await noScroll(pg, name, 'année');
  await pg.screenshot({ path: join(out, `${name}-1-annee.png`), fullPage: false });
  // 4.1 (V3) : les moments forts, ouverts à la main sur une copie de l'état (couverture, bulle, immobilier bradé), puis l'état est remis.
  for (const [k, js] of [['couverture', "S.event={id:'couverture',p:{r:.15,eq:40000},answered:false,result:null}"], ['bulle', "S.event={id:'bulleMarche',p:{n:2,pe:24.6,r:.15,eq:40000,last:.18},answered:false,result:null}"],
    ['brade', "S.flags.bradeP={type:cityRP()[0],d:.25,c:S.year};S.event=null;S.life={id:'brade',answered:false,result:null};S.life.v=LIFE.brade.view()"]]) {
    await pg.evaluate(`window.__bak=JSON.stringify(S);${js};render();`); await pg.waitForTimeout(400);
    if (!(await pg.$('.dmodal'))) errors.push(`${name} : fenêtre ${k} absente`);
    await pg.screenshot({ path: join(out, `${name}-1m-${k}.png`), fullPage: false });
    await pg.evaluate('S=JSON.parse(window.__bak);render();'); await pg.waitForTimeout(200);
  }
  for (const v of ['portefeuille', 'immo', 'boite', 'moi']) {
    await pg.click(`[data-act=view][data-view=${v}]`); await pg.waitForTimeout(500); await noScroll(pg, name, v);
    await pg.screenshot({ path: join(out, `${name}-1-${v}.png`), fullPage: false });
    if (v === 'boite') {
      await pg.click('[data-act=biz-create][data-d=conseil]'); await pg.click('[data-act=biz-create][data-d=conseil]'); await pg.waitForTimeout(400);
      if (!(await pg.$('[data-act=bud-ok]'))) errors.push(`${name} : pas de prévisionnel à la création de la boîte`);
      await modalFits(pg, name + ' prévisionnel'); await pg.click('[data-act=bud][data-k=mk][data-v="0.1"]'); await pg.waitForTimeout(200);
      await pg.screenshot({ path: join(out, `${name}-1-budget.png`), fullPage: false }); await pg.click('[data-act=bud-ok]'); await pg.waitForTimeout(300);
      if (!(await pg.$('[data-act=biz-pay]'))) errors.push(`${name} : la création de boîte n’ouvre pas le tableau de bord`);
      await noScroll(pg, name, 'ma boîte'); await pg.screenshot({ path: join(out, `${name}-1-maboite.png`), fullPage: false });
    }
    if (v === 'immo') { await pg.click('[data-act=dossier] >> nth=1'); await pg.waitForTimeout(400); await pg.screenshot({ path: join(out, `${name}-1-dossier.png`), fullPage: false }); await pg.click('[data-act=dos-close]'); }
  }
  await pg.click('[data-act=view][data-view=annee]');
  await endYear(pg, join(out, `${name}-1f-juillet.png`));
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: join(out, `${name}-2-animation.png`) });
  if (await pg.$('[data-act=skip-anim]')) await pg.click('[data-act=skip-anim]');
  // L'animation est vérifiée ci-dessus ; on la coupe ensuite pour éviter les courses entre clics et minuteries.
  await pg.emulateMedia({ reducedMotion: 'reduce' });
  let une = false, bil = false, yc = false, sv = false, last = '', same = 0;
  svHook = async () => { if (sv) return; sv = true; await pg.waitForTimeout(400); await modalFits(pg, name + ' épargne'); await pg.screenshot({ path: join(out, `${name}-2d-epargne.png`), fullPage: false }); };
  for (let i = 0; i < 800 && (await pg.evaluate('S.phase')) !== 'end'; i++) {
    const where = await pg.evaluate("S.phase+' '+S.year+' '+(S.event?S.event.id:'-')");
    same = where === last ? same + 1 : 0; last = where;
    if (same > 25) { errors.push(`${name} : partie bloquée (${where})`); break; }
    if (!yc && (await pg.$('[data-act=yc-ok]')) && (await pg.evaluate('S.year>2030'))) { yc = true; await pg.waitForTimeout(400); await pg.screenshot({ path: join(out, `${name}-2a-annee.png`), fullPage: false }); }
    if (!une && (await pg.evaluate("S.phase==='turn'&&!!S.event&&!S.event.answered&&S.year>2032")) && !(await pg.$('[data-act=yc-ok]'))) { une = true; await pg.waitForTimeout(500); await pg.screenshot({ path: join(out, `${name}-2b-une.png`), fullPage: false }); }
    if (!bil && (await pg.evaluate("S.phase==='bilan'&&S.year>2040"))) { bil = true; await pg.waitForTimeout(1000); await noScroll(pg, name, 'bilan'); await pg.screenshot({ path: join(out, `${name}-2c-bilan.png`), fullPage: false }); }
    try { await step(pg); } catch { await pg.waitForTimeout(150); } // un clic manqué n'est pas un bug : on réessaie
  }
  if ((await pg.evaluate('S.phase')) !== 'end') { errors.push(`${name} : la partie n’est pas allée jusqu’au bout (${last})`); await pg.screenshot({ path: join(out, `${name}-bloque.png`) }); console.error(errors.join('\n')); process.exit(1); }
  svHook = null;
  await pg.click('[data-act=copy]');
  await pg.screenshot({ path: join(out, `${name}-3-fin.png`), fullPage: false });
  if (await pg.evaluate('document.documentElement.scrollWidth > window.innerWidth')) errors.push(`${name} : défilement horizontal`);
  console.log(`✓ ${name} : partie terminée, score ${await pg.evaluate('finalScore().score')}, ${await pg.evaluate('Object.keys(S.ach).length')} succès`);
  await ctx.close();
}
// Petits écrans : une fenêtre de décision ne dépasse jamais de l'écran et ses boutons restent visibles.
async function modalFits(pg, name) {
  const r = await pg.evaluate(`(() => { const m = document.querySelector('.dmodal'); if (!m) return null; const b = m.getBoundingClientRect();
    const btn = [...m.querySelectorAll('.decision button, .btns button')].filter(x => !x.disabled).pop(); const k = btn && btn.getBoundingClientRect();
    return { top: b.top, bottom: b.bottom, h: innerHeight, btn: k ? k.bottom <= Math.min(b.bottom, innerHeight) + 1 && k.top >= b.top - 1 : true }; })()`);
  if (r && (r.top < -1 || r.bottom > r.h + 1)) errors.push(`${name} : la fenêtre dépasse de l’écran (${Math.round(r.top)} → ${Math.round(r.bottom)} pour ${r.h})`);
  if (r && !r.btn) errors.push(`${name} : le bouton de choix est caché`);
}
// Profil sur mesure : saisir son salaire, son loyer et ses charges, puis les retrouver dans le budget du mois.
for (const [name, viewport] of [['perso-desktop', { width: 1280, height: 720 }], ['perso-mobile', { width: 390, height: 844 }]]) {
  if (ONLY && !name.startsWith(ONLY)) continue;
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(`${name} : ${e.message}`));
  await pg.goto(url);
  await pg.click('[data-act=setg][data-v=f]');
  await pg.click('[data-act=set][data-k=city][data-v=lille]');
  await pg.click('[data-act=set][data-k=couple][data-v=true]');
  await pg.click('[data-act=custom][data-v="1"]');
  for (const [k, v] of [['sal', '2800'], ['salP', '2100'], ['rent', '1150'], ['dep', '2300'], ['car', '250'], ['debt', '180'], ['debtN', '3'], ['cap', '60000']]) { await pg.fill(`[data-cu=${k}]`, v); await pg.dispatchEvent(`[data-cu=${k}]`, 'change'); }
  await pg.selectOption('[data-cu=rooms]', '3');
  await noScroll(pg, name, 'profil sur mesure');
  await pg.screenshot({ path: join(out, `${name}-0-profil.png`) });
  await pg.fill('[data-cu=rent]', '9000'); await pg.dispatchEvent('[data-cu=rent]', 'change');
  if (!(await pg.$('[data-act=wz-next][disabled]'))) errors.push(`${name} : un budget dans le rouge laisse continuer`);
  await pg.fill('[data-cu=rent]', '1150'); await pg.dispatchEvent('[data-cu=rent]', 'change');
  await pg.click('[data-act=wz-next]'); await pg.click('[data-act=job][data-v=""]'); await pg.click('[data-act=world][data-w=hasard]'); await pg.click('[data-act=wz-next]');
  if (!(await pg.$('[data-act=start]:not([disabled])'))) errors.push(`${name} : récapitulatif du profil sur mesure sans bouton Commencer`);
  await pg.click('[data-act=start]');
  await pg.screenshot({ path: join(out, `${name}-1-logement.png`) });
  await pg.click('[data-act=onb-next]');
  await decide(pg);
  const txt = await pg.evaluate(`document.querySelector('.budget').innerText`);
  if (Math.round(await pg.evaluate('S.start')) !== 60000) errors.push(`${name} : épargne de départ saisie non reprise`);
  if (!/4\s?900/.test(txt) || !/1\s?150/.test(txt) || !/Autre crédit/.test(txt)) errors.push(`${name} : budget du mois sans la saisie (${txt.replace(/\s+/g, ' ')})`);
  await pg.screenshot({ path: join(out, `${name}-2-budget.png`) });
  // annuler le dernier ordre
  const c0 = await pg.evaluate('S.cash');
  await pg.click('[data-act=achat]:not([disabled]) >> nth=0');
  if (!(await pg.$('[data-act=undo]'))) errors.push(`${name} : pas de bouton pour annuler le dernier ordre`);
  else { await pg.click('[data-act=undo]'); if (Math.abs((await pg.evaluate('S.cash')) - c0) > 0.5) errors.push(`${name} : l’annulation ne rend pas l’argent`); }
  if (!(await pg.$('.tuto'))) errors.push(`${name} : pas de premiers pas la première année`);
  console.log(`✓ ${name} : profil sur mesure saisi et repris dans le budget`);
  await ctx.close();
}
for (const [name, viewport, colorScheme] of [['petit-1280x600', { width: 1280, height: 600 }, 'light'], ['petit-360x640', { width: 360, height: 640 }, 'dark']]) {
  if (ONLY && !name.startsWith(ONLY)) continue;
  const ctx = await browser.newContext({ viewport, colorScheme, reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(`${name} : ${e.message}`));
  await pg.goto(url);
  for (const sel of ['[data-act=setg][data-v=f]', '[data-act=set][data-k=city][data-v=lille]', '[data-act=set][data-k=couple][data-v=true]', '[data-act=custom][data-v="0"]', '[data-act=set][data-k=sal][data-v="2"]', '[data-act=set][data-k=cap][data-v="1"]', '[data-act=job][data-v=""]', '[data-act=world][data-w=hasard]']) await pg.click(sel);
  await modalFits(pg, name + ' objectifs'); await pg.click('[data-act=wz-next]'); await modalFits(pg, name + ' récapitulatif');
  await pg.click('[data-act=start]'); await modalFits(pg, name + ' logement');
  await pg.screenshot({ path: join(out, `${name}-logement.png`) });
  await pg.click('.opt.reco'); await pg.click('[data-act=onb-next]');
  let inv = false, quiet = false, life = false;
  for (let i = 0; i < 40 && !(inv && quiet && life) && (await pg.evaluate('S.phase')) !== 'end'; i++) {
    if (await pg.$('[data-act=next]')) { await pg.click('[data-act=next]'); continue; }
    if (await pg.$('[data-act=yc-ok]')) { if (!quiet && await pg.$('.yc .quietl2, .yc-top p')) quiet = true; await modalFits(pg, name + ' cette année'); await pg.click('[data-act=yc-ok]'); }
    if (!quiet && await pg.$('[data-act=quiet-ok]')) { quiet = true; await modalFits(pg, name + ' années calmes'); await pg.screenshot({ path: join(out, `${name}-calmes.png`) }); }
    if (!inv && await pg.$('[data-act=ev-open]')) await pg.click('[data-act=ev-open]');
    if (!inv && await pg.$('#ev-amt')) { inv = true; await modalFits(pg, name + ' investir'); await pg.screenshot({ path: join(out, `${name}-decision.png`) }); }
    if (!life && await pg.$('.dmodal.life [data-act=life]')) { life = true; await modalFits(pg, name + ' vie perso'); await pg.screenshot({ path: join(out, `${name}-vie.png`) }); }
    if (await pg.$('.dmodal')) await modalFits(pg, name + ' ' + await pg.evaluate("S.year+' '+(S.event?S.event.id:'')"));
    await decide(pg);
    await endYear(pg);
  }
  await pg.click('[data-act=view][data-view=annee]').catch(() => {});
  await pg.screenshot({ path: join(out, `${name}-annee.png`) });
  console.log(`✓ ${name} : fenêtres vérifiées (investir ${inv ? 'vue' : 'absente'}, vie perso ${life ? 'vue' : 'absente'}, années calmes ${quiet ? 'vues' : 'absentes'})`);
  await ctx.close();
}
// 4.1 (V4) : sur trois téléphones, la carte « Cette année », chaque décision, l'épargne et le bilan tiennent sans défilement :
// le texte entier et tous les boutons sont visibles. Une partie complète par taille ; le détail est affiché.
// 4.1 (V5) : une encoche d'iPhone est simulée (47 px en haut, 34 px en bas, variables --sat et --sab) : aucun bouton ne passe dessous.
// Une fois dans la partie, les cinq onglets sont visités : navigation basse, bouton de l'année au pouce, aucun libellé coupé.
const SAT = 47, SAB = 34;
for (const [name, viewport] of [['tel-375x667', { width: 375, height: 667 }], ['tel-390x844', { width: 390, height: 844 }], ['tel-430x932', { width: 430, height: 932 }]]) {
  if (ONLY && !name.startsWith(ONLY)) continue;
  const ctx = await browser.newContext({ viewport, colorScheme: 'dark', reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(`${name} : ${e.message}`));
  await pg.goto(url);
  await pg.addStyleTag({ content: `:root{--sat:${SAT}px!important;--sab:${SAB}px!important}` });
  for (const sel of ['[data-act=setg][data-v=f]', '[data-act=set][data-k=city][data-v=lyon]', '[data-act=set][data-k=couple][data-v=false]', '[data-act=custom][data-v="0"]', '[data-act=set][data-k=sal][data-v="2"]', '[data-act=set][data-k=cap][data-v="1"]', '[data-act=job][data-v=""]', '[data-act=world][data-w=hasard]']) await pg.click(sel);
  await pg.click('[data-act=wz-next]'); await pg.click('[data-act=start]'); await pg.waitForTimeout(300);
  if (await pg.$('.opt.reco')) { await pg.click('.opt.reco'); await pg.click('[data-act=onb-next]'); }
  const seen = {}, textScroll = {}, shots = {};
  let tabs = false;
  // Chrome fixe (barre d'argent, navigation basse) : dans la zone sûre, aucun libellé coupé, pas de défilement horizontal.
  const chrome = async where => {
    const r = await pg.evaluate(`(() => { const H = innerHeight;
      const el = [...document.querySelectorAll('.hud button, .hud .mchip, .navbar button')].filter(e => e.offsetParent);
      const out = el.filter(e => { const k = e.getBoundingClientRect(); return k.top < ${SAT} - 1 || k.bottom > H - ${SAB} + 1; }).map(e => e.innerText.replace(/\\s+/g, ' ').slice(0, 30));
      const cut = [...document.querySelectorAll('.hud .mchip span, .hud .mchip b, .navbar .vtabs span, .navbar button.next')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.innerText.slice(0, 30));
      const next = document.querySelector('.navbar .primary.next'), nb = next && next.getBoundingClientRect();
      const right = [...document.querySelectorAll('.stage td, .stage th, .stage span, .stage b, .stage p, .stage small, .stage button')].filter(e => e.offsetParent && !e.closest('.tbl-wrap') && e.innerText && e.innerText.trim() && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.innerText.trim().slice(0, 30));
      return { out, cut: cut.concat(right.slice(0, 4)), hs: document.documentElement.scrollWidth > innerWidth + 1, thumb: !nb || nb.top > H / 2 }; })()`);
    if (r.out.length) errors.push(`${name} · ${where} : sous l’encoche ou la barre du bas (${r.out.join(', ')})`);
    if (r.cut.length) errors.push(`${name} · ${where} : libellé coupé (${r.cut.join(', ')})`);
    if (r.hs) errors.push(`${name} · ${where} : défilement horizontal`);
    if (!r.thumb) errors.push(`${name} · ${where} : le bouton de l’année n’est pas en bas de l’écran`);
  };
  svHook = () => check('epargne');
  const check = async kind => {
    const r = await pg.evaluate(`(() => { const m = document.querySelector('.dmodal'); if (!m) return null; const H = innerHeight;
      const btns = [...m.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent && !b.closest('details:not([open])') && !b.closest('.tip'));
      const hid = btns.filter(b => { const k = b.getBoundingClientRect(); return k.bottom > H - ${SAB} + 1 || k.top < ${SAT} - 1; }).map(b => b.innerText.split(String.fromCharCode(10))[0].slice(0, 40));
      const sc = [...m.querySelectorAll('.dm-body,.yc-scroll,.decision')].filter(x => x.scrollHeight > x.clientHeight + 2).map(x => x.className.split(' ')[0]);
      return { hid, sc, over: m.scrollHeight > m.clientHeight + 2 }; })()`);
    if (!r) return;
    seen[kind] = (seen[kind] || 0) + 1;
    if (r.hid.length) errors.push(`${name} · ${kind} : bouton hors de l’écran (${r.hid.join(', ')})`);
    if (r.sc.includes('decision') || r.over) errors.push(`${name} · ${kind} : les choix défilent`);
    if (r.sc.length && !r.sc.includes('decision')) textScroll[kind] = (textScroll[kind] || 0) + 1;
    if (!shots[kind.split(' ')[0]]) { shots[kind.split(' ')[0]] = 1; await pg.screenshot({ path: join(out, `${name}-${kind.split(' ')[0]}.png`) }); }
  };
  for (let i = 0; i < 400 && (await pg.evaluate('S.phase')) !== 'end'; i++) {
    if (await pg.$('[data-act=next]')) {
      const k = await pg.evaluate(`(() => { const b = document.querySelector('[data-act=next]').getBoundingClientRect(); return b.bottom <= innerHeight - ${SAB} + 1 && b.top >= ${SAT} - 1; })()`);
      seen.bilan = (seen.bilan || 0) + 1; if (!k) errors.push(`${name} · bilan ${await pg.evaluate('S.year')} : bouton « Passer » hors de l’écran`);
      if (!shots.bilan && (await pg.evaluate('S.year>2035'))) { shots.bilan = 1; await pg.waitForTimeout(300); await pg.screenshot({ path: join(out, `${name}-bilan.png`) }); }
      await pg.click('[data-act=next]'); continue; }
    if (await pg.$('[data-act=skip-anim]')) { await pg.click('[data-act=skip-anim]'); continue; }
    if (await pg.$('[data-act=yc-ok]')) { await check('annee'); await pg.click('[data-act=yc-ok]'); continue; }
    if (await pg.$('[data-act=sv-go],[data-act=sv-later]')) { await check('epargne'); await pg.click((await pg.$('[data-act=sv-go]')) ? '[data-act=sv-go] >> nth=0' : '[data-act=sv-later] >> nth=-1'); continue; }
    if (await pg.$('[data-act=ev-choice],[data-act=ev-pass]') && !(await pg.$('[data-act=dec-ok]'))) {
      await check('une ' + await pg.evaluate('S.event.id'));
      if (await pg.$('[data-act=ev-open]')) { await pg.click('[data-act=ev-open]'); await check('investir ' + await pg.evaluate('S.event.id')); await pg.click('[data-act=ev-close]'); } }
    else if (await pg.$('[data-act=life]') && !(await pg.$('[data-act=dec-ok]'))) await check('vie ' + await pg.evaluate('S.life.id'));
    const before = await pg.evaluate("S.year+' '+S.phase+' '+!!document.querySelector('.dmodal')");
    await decide(pg);
    if ((await pg.evaluate('S.phase')) === 'turn' && !(await pg.$('.dmodal'))) {
      if (!tabs && (await pg.evaluate("S.phase==='turn'&&S.year>2036&&!document.querySelector('.dmodal')"))) {
        tabs = true;
        for (const v of ['annee', 'portefeuille', 'immo', 'boite', 'moi']) {
          await pg.click(`[data-act=view][data-view=${v}]`); await pg.waitForTimeout(150); await chrome(v); seen['onglet ' + v] = 1;
          await pg.screenshot({ path: join(out, `${name}-onglet-${v}.png`) });
        }
        await pg.click('[data-act=view][data-view=portefeuille]'); await pg.evaluate("document.querySelector('.book .row:not(.head)').scrollIntoView()"); await pg.waitForTimeout(150);
        await pg.screenshot({ path: join(out, `${name}-onglet-actifs.png`) });
        await pg.click('[data-act=view][data-view=annee]');
      }
      if (await pg.$('.navbar') && !(await pg.$('.dmodal'))) await chrome('année ' + await pg.evaluate('S.year'));
      await endYear(pg); }
    else if (before === await pg.evaluate("S.year+' '+S.phase+' '+!!document.querySelector('.dmodal')")) await pg.click('.dmodal button.primary').catch(() => {});
  }
  if ((await pg.evaluate('S.phase')) !== 'end') errors.push(`${name} : la partie n’est pas allée jusqu’au bout`);
  if (!tabs) errors.push(`${name} : les cinq onglets n’ont pas été visités`);
  await pg.screenshot({ path: join(out, `${name}-fin.png`) });
  const kinds = Object.keys(seen), n = kinds.reduce((a, k) => a + seen[k], 0), ts = Object.entries(textScroll);
  console.log(`✓ ${name} : ${n} écrans vérifiés (${kinds.length} sortes) ; texte à faire défiler : ${ts.length ? ts.map(([k, v]) => `${k} ×${v}`).join(', ') : 'aucun'}`);
  await ctx.close();
}
await browser.close();
if (errors.length) { console.error('✗ Erreurs :\n  ' + errors.join('\n  ')); process.exit(1); }
console.log(`✓ Aucune erreur. Captures dans tests/screenshots/`);
