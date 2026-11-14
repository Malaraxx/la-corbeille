/* ===== MOTEUR : la Une ===== */
function yearNews(DN){ var y=ST.year, e=ST.eco, m=e.m;
  var res={tag:'Économie',t:'',p:'',dn:(DN||[]).map(function(x){return x.txt;})};
  if (y===Y0){ res.t='Les taux se stabilisent, la consommation repart doucement'; res.p='La BCE garde son taux à 2 %. Les ménages consomment prudemment, les petites marques en ligne se multiplient. Le SMIC est à 1 823 € brut.'; return res; }
  var inf=' Inflation de l’an dernier : '+pc(e.infl,1)+'. Livret A : '+pc(e.livA,1)+'.';
  if (e.crash){ res.tag='Krach'; res.t='Les Bourses mondiales ont chuté de '+pc(-m,0)+' l’an dernier'; res.p='Les ménages ont serré leur budget : les ventes des marques ont plongé. La reprise viendra, mais personne ne sait quand.'+inf; }
  else if (m>.2){ res.tag='Marchés'; res.t='Année faste : '+pct(m,0)+' pour les actions mondiales'; res.p='La confiance est là, les clients dépensent. Les meilleures années sont souvent suivies d’un coup de frein.'+inf; }
  else if (m<0){ res.tag='Marchés'; res.t='Économie au ralenti : '+pct(m,0)+' pour les actions mondiales'; res.p='Les commandes ralentissent, les clients comparent les prix.'+inf; }
  else if (e.infl>.035){ res.tag='Inflation'; res.t='Les prix flambent : '+pc(e.infl,1)+' d’inflation'; res.p='Tes fournisseurs et tes loyers suivent. Les clients regardent les étiquettes.'+inf; }
  else { res.t='Croissance modérée, marchés '+pct(m,0); res.p='L’emploi tient, les salaires suivent les prix. Une année classique pour les commerçants.'+inf; }
  return res; }

/* ===== MOTEUR : événements de l'année ===== */
// E(id, condition, rubrique, titre, texte, choix A, choix B) ; un choix = {e, t, fx (étiquettes), run() → message}
function E(id,cond,kick,t,p,a,b,w){ return {id:id,cond:cond,kick:kick,t:t,p:p,a:a,b:b,w:w||1}; }
var EVENTS=[];
function evText(s){ return gz(String(s).replace(/%K/g,function(){ return karimTxt(); }).replace(/%P/g,ST.partner||g('ta copine','ton copain')).replace(/%B/g,ST.biz?ST.biz.name:'ta boîte').replace(/%V/g,city().n).replace(/%E/g,ST.job?ST.job.emp:'ton employeur')); }
function evById(id){ for (var i=0;i<EVENTS.length;i++) if (EVENTS[i].id===id) return EVENTS[i]; return null; }
function pickEvent(){ var pool=EVENTS.filter(function(e){ if (ST.evY[e.id]!==undefined&&ST.year-ST.evY[e.id]<5) return false; if (e.once&&ST.evY[e.id]!==undefined) return false; try{ return !!e.cond(); }catch(x){ return false; } });
  if (!pool.length) return null; var tot=sum(pool,function(e){return typeof e.w==='function'?e.w():e.w;}), u=rnd()*tot;
  for (var i=0;i<pool.length;i++){ u-=typeof pool[i].w==='function'?pool[i].w():pool[i].w; if (u<=0) return pool[i].id; } return pool[pool.length-1].id; }
function chooseEvent(k,amt){ var e=evById(ST.ev); if (!e) return null; var msg;
  if (e.pre) e.pre();
  if (e.bet){ amt=Math.max(0,Math.min(Math.round(amt||0),Math.floor(ST.cash))); if (amt>0){ cash(-amt,'dossier'); openDossier({id:e.id,e:e.e||'🎲',t:e.dt||e.t,stake:amt,o:e.o,due:ST.year+(e.delay||1),steps:e.steps||[],ach:e.ach}); msg='Tu as misé '+eur(amt)+'. Dénouement en '+(ST.year+(e.delay||1))+'.'; } else msg='Tu n’as rien misé.'; ST.evDone=evText(e.t)+' · '+msg; }
  else { msg=evText(e[k].run()); ST.evDone=evText(e[k].t)+' · '+msg; }
  ST.evY[e.id]=ST.year; ST.ev=null; ST.xp+=10; ST.yr.ev=ST.evDone; logL(ST.evDone); checkAch(); return msg; }

/* ===== MOTEUR : dossiers en cours ===== */
function openDossier(D){ D.open=ST.year; D.uid=(ST.flags.duid=(ST.flags.duid||0)+1); ST.doss.push(D); }
function resolveDossiers(y){ var out=[], keep=[];
  ST.doss.forEach(function(D){
    (D.steps||[]).forEach(function(s){ if (D.open+s[0]===y&&y<D.due) out.push({txt:(D.e||'📁')+' '+evText(s[1])}); });
    if (D.due>y){ keep.push(D); return; }
    var u=rnd(), acc=0, o=D.o[D.o.length-1]; for (var i=0;i<D.o.length;i++){ acc+=D.o[i][0]; if (u<acc){ o=D.o[i]; break; } }
    var pay=Math.round((D.stake||0)*o[1]); if (pay) cash(pay,'dossier'); if (D.id) ST.flags['dos_'+D.id]=o[1];
    var gain=pay-(D.stake||0); if (D.ach&&gain>0) (ST.achQ=ST.achQ||[]).push(D.ach);
    out.push({txt:(gain>0?'✅ ':gain<0?'❌ ':'📁 ')+evText(o[2])+(gain?' ('+sgn(gain)+')':''),gain:gain}); logL(evText(D.t)+' : '+evText(o[2]),gain); });
  ST.doss=keep; return out; }

/* ===== MOTEUR : niveaux et succès ===== */
var ACH=[
  {k:'boss',e:'🚀',n:'Patron·ne'},{k:'k10',e:'💶',n:'10 000 €'},{k:'k100',e:'💰',n:'100 000 €'},{k:'m1',e:'🏆',n:'Millionnaire'},
  {k:'region',e:'🗺️',n:'Toute la région'},{k:'team10',e:'👥',n:'Dix salarié·es'},{k:'ca1m',e:'📈',n:'Un million de chiffre d’affaires'},
  {k:'diamant',e:'💎',n:'Mains de diamant'},{k:'oui',e:'💒',n:'Oui !'},{k:'jackpot',e:'🎰',n:'Jackpot'},{k:'konami',e:'👾',n:'Code secret'}
];
var LVT=['Stagiaire','Commerçant·e','Gérant·e','Patron·ne','Stratège','Baron·ne','Loup de la Corbeille','Légende'];
function lvl(){ return Math.floor(Math.sqrt(ST.xp/60))+1; }
var onUnlock=null;
function unlock(k){ if (ST.ach[k]) return; ST.ach[k]=ST.year; ST.xp+=40; if (onUnlock) onUnlock(k); }
function checkAch(){ var n=real(net()); if (n>=10000) unlock('k10'); if (n>=100000) unlock('k100'); if (n>=1000000) unlock('m1'); var B=ST.biz;
  if (B){ unlock('boss'); if (B.zones.region.open) unlock('region'); if (staffOf(B.team)>=10) unlock('team10'); var y=B.years[B.years.length-1]; if (y&&real(y.ca)>=1e6) unlock('ca1m'); }
  (ST.achQ||[]).forEach(unlock); ST.achQ=[]; }

// Réponse automatique à la décision de l'année (bots) : 'safe' prend le choix le moins coûteux (aucune mise sur un pari),
// 'risky' le choix actif (a) et 10 % du compte sur un pari, 'random' au hasard.
function evCost(o){ var m=String(o.fx||'').match(/−\s?([\d  ]+)\s?€/); return m?+m[1].replace(/\D/g,''):0; }
function evAuto(mode){ var e=evById(ST.ev); if (!e) return null;
  if (e.bet) return chooseEvent(null,mode==='risky'?Math.floor(Math.max(0,ST.cash)*.1):mode==='random'&&rnd()<.3?Math.floor(Math.max(0,ST.cash)*.05):0);
  var k=mode==='random'?(rnd()<.5?'a':'b'):mode==='risky'?'a':(evCost(e.b)<evCost(e.a)?'b':'a'); return chooseEvent(k); }
