/* ===== MOTEUR : marchés et économie ===== */
// Tirée en janvier pour toute l'année (cachée) : la conjoncture des trimestres et la Bourse de décembre sont la même.
function drawEco(){ var e=ST.eco, shock=rnd()<.05;
  var infl=clamp(.6*e.infl+.4*.02+.007*gauss()+(shock?.025:0),-.005,.08);
  var crash=rnd()<1/8, m=crash?-.25+.07*gauss():.115+.12*gauss();
  var rate=clamp(e.rate+.45*(infl+.005-e.rate)+.003*gauss()-(crash?.01:0),0,.07);
  return {infl:infl,crash:crash,m:m,rate:rate}; }
function assetRet(a,m){ if (a.fixed) return Math.max(.005,ST.eco.rate+.005); return Math.max(-.9,a.mu+a.b*(m-.07)+a.i*gauss()); }

/* ===== MOTEUR : carrière hors entreprise (une année) ===== */
// Après une faillite (v2 §5) : chômage, CDD de transition de 2 ans au plus, puis nouveau projet.
function careerYear(N){ var p=ST.prof, infl=ST.eco.infl;
  if (p==='salarie'){ var j=ST.job; j.net=r10(j.net*(1+infl*.95+.01)); if (j.cdd&&ST.year+1>=j.cdd){ cddEnd(N); } return; }
  if (p==='chomage'){ var c=ST.cho; c.left=Math.max(0,c.left-12); var find=clamp(.55+(ST.rep-50)/150-(ST.age>55?.25:0),.15,.9);
    if (rnd()<find){ startJob(c.ref*(.92+rnd()*.12),c.title||'Commercial·e',c.emp2||'Nord Distribution',2); ST.cho=null; N.push('💼 CDD de transition de 2 ans : '+gz(ST.job.title)+' à '+eur(ST.job.net)+' net.'); logL('Retour à l’emploi'); } } }
function startJob(netM,title,emp,cdd){ ST.prof='salarie'; ST.job={net:r10(netM),title:title,emp:emp,since:ST.year,cdd:cdd?ST.year+cdd:0}; }
function cddEnd(N){ var j=ST.job, brut=j.net/.78, m=Math.min(24,Math.max(6,(ST.year+1-j.since)*12)); ST.cho={are:Math.round(brut*.57*.93),left:m,ref:j.net,title:j.title,emp2:j.emp}; ST.job=null; ST.prof='chomage';
  N.push('📄 Fin de ton CDD chez '+j.emp+'. Tu touches le chômage '+m+' mois : le moment de relancer un projet.'); logL('Fin de CDD'); }
function jobOffer(){ var c=ST.cho, ref=c?c.ref:1600*ST.cpi; return {net:r10(Math.max(SMIC_NET*ST.cpi,ref*.88)),title:(c&&c.title)||'Commercial·e',emp:'Nord Distribution'}; }
function takeJob(){ if (ST.prof!=='chomage') return null; var o=jobOffer(); ST.cho=null; startJob(o.net,o.title,o.emp,2); logL('CDD de transition : '+gz(o.title)); return o; }

/* ===== MOTEUR : vie perso (une année) ===== */
function lifeYear(N){ var d=0;
  if (ST.home==='parents'&&ST.age>=23) d-=3;
  if (inCouple()) d+=1; else if (ST.age>28) d-=1;
  if (ST.eco.crash&&invTot()>5000) d-=4;
  if (monthRest()<0) d-=5;
  if (ST.biz&&ST.biz.last&&ST.biz.last.res<0) d-=2;
  d+=Math.round((62-ST.hum)*.12); bump('hum',d);
  if (ST.hum<30&&(ST.prof==='salarie'||ST.prof==='chef')&&rnd()<.3){ bump('hum',14); bump('rep',-4); N.push('🛌 Burn-out : trois mois au ralenti. Prends du temps de gestion et délègue.'); logL('Burn-out'); }
  if (inCouple()){ ST.pInc=r10(ST.pInc*(1+ST.eco.infl+.008)); bump('couple',ST.married?-2:-3); if (ST.hum<30) bump('couple',-3);
    if (ST.couple<15){ var fee=ST.married?Math.round(6000*ST.cpi):0; if (fee) cash(-fee,'vie'); N.push('💔 '+ST.partner+' te quitte.'+(fee?' Divorce : '+eur(-fee)+' de frais.':'')); logL('Rupture avec '+ST.partner,-fee); ST.couple=null; ST.partner=''; ST.married=false; ST.pInc=0; bump('hum',-15); if (ST.home==='t2'||ST.home==='t3'||ST.home==='maison') ST.home=ST.kids?'t2':'studio'; } }
  if (inCouple()&&(ST.home==='parents'||ST.home==='coloc'||ST.home==='studio')){ ST.home='t2'; N.push('📦 Vous emménagez à deux dans un T2.'); }
  if (ST.kids&&ST.home!=='t3'&&ST.home!=='maison'&&ST.home!=='parents'){ ST.home='t3'; N.push('📦 La famille s’agrandit : déménagement dans un T3.'); }
  ST.humH.push(ST.hum); }

/* ===== MOTEUR : clôture de l'année (après le T4 et la décision « Que fais-tu du résultat ? ») ===== */
function workMonthly(){ return sum(workLines(),function(x){return x.a;}); }
function snap(){ return {cash:ST.cash,livret:ST.livret,pea:envVal('pea'),cto:envVal('cto'),av:envVal('av'),pee:envVal('pee'),debts:debtTot(),biz:bizVal()+ccaVal(),doss:dossVal(),net:net(),
  work:workMonthly(),prof:ST.prof,title:ST.prof?profName():'',hum:ST.hum,couple:ST.couple,kids:ST.kids,married:ST.married,partner:ST.partner,bizRes:ST.biz&&ST.biz.years.length?ST.biz.years[ST.biz.years.length-1].net:null}; }
function yearReady(){ return ST.q>4&&!ST.ev&&(!ST.biz||ST.biz.affY===ST.year); }
function closeYear(){ if (ST.q<=4) return null; if (ST.biz&&ST.biz.affY!==ST.year) bizAffect(0,0);
  var S0=snap(), y=ST.year, N=[], before=ST.yr.start, invB=placed(), bizB=bizVal()+ccaVal(), E=ST.ecoY||drawEco(), e=ST.eco;
  // 1. marchés de l'année (tirés en janvier)
  e.m=E.m; e.crash=E.crash;
  for (var k in ASSETS) ASSETS[k].forEach(function(a){ var r=assetRet(a,E.m); ST.last.r[a.id]=r; var h=ST.env[k].hold[a.id]; if (h) h.v=Math.round(h.v*(1+r)*100)/100; });
  var livI=Math.round(ST.livret*e.livA*100)/100; ST.livret+=livI;
  if (E.crash) N.push('📉 Krach : les marchés mondiaux '+pct(E.m,0)+' sur l’année.');
  // 2. dettes perso : les mensualités ont été payées chaque trimestre dans le budget
  ST.debts.forEach(function(d){ if (d.mens>0&&d.left>0){ var it=d.left*d.rate; d.left=Math.max(0,Math.round(d.left+it-d.mens*12)); if (!d.left) N.push('✅ '+d.t+' : entièrement remboursé.'); } });
  ST.debts=ST.debts.filter(function(d){ return d.left>0; }); ST.debts.forEach(function(d){ if (d.mens>d.left*1.1&&d.left>0) d.mens=Math.round(d.left/12+1); });
  // 3. carrière hors entreprise, dossiers, vie perso
  careerYear(N);
  var DN=resolveDossiers(y+1);
  lifeYear(N);
  if (ST.cash<0) cover(-ST.cash,N);
  if (ST.surend&&ST.year+1>=ST.surend.until) endSurend(N);
  // 4. nouvelle année
  ST.cpi*=1+E.infl; e.infl=E.infl; e.rate=E.rate; e.livA=Math.max(.005,Math.round((E.infl+E.rate)/2*1000)/1000); e.mort=clamp(E.rate+.013+.002*gauss(),.01,.09);
  ST.age++; ST.year++; ST.q=1; ST.yr0=ST.yr; ST.yr=yrFresh();
  if (ST.biz&&ST.biz.pay) ST.biz.pay=r10(ST.biz.pay*(1+E.infl)); if (ST.biz) ST.biz.dec.pay=ST.biz.pay;
  if (ST.year>ST.endY){ ST.over=true; N.push('🏁 Fin de ta partie Standard : vingt ans d’entreprise.'); logL('Fin de partie'); }
  else if (ST.age>=RETIRE_AGE) retire(N);
  var after=net(), delta=after-before;
  ST.xp+=20+(delta>0?10:0);
  ST.hist.push({y:y,n:Math.round(after),r:Math.round(real(after))});
  logL('Clôture de '+y,delta);
  checkAch(); if (!ST.over){ ST.ecoY=drawEco(); ST.une=yearNews(DN); ST.ev=pickEvent(); }
  ST.yr.start=after;
  var biz=bizVal()+ccaVal()-bizB, inv=placed()-invB, saved=ST.yr0.saved||0;
  return {S0:S0,S1:snap(),y:y,delta:delta,inv:inv,biz:biz,other:delta-inv-biz,news:N.concat(DN.map(function(x){return x.txt;})),yr:ST.yr0,infl:E.infl,m:E.m,crash:E.crash}; }
// Trou sur le compte courant : Livret A, puis ventes forcées des placements, puis crédit plafonné, puis surendettement.
function cover(need,N){ var t=Math.min(need,ST.livret); if (t>0){ ST.livret-=t; cash(t,'livret'); need-=t; if (need<=0){ N.push('⚠️ Compte à sec : ton Livret A a comblé le trou.'); return; } }
  // Ta boîte, si elle a plus de 6 mois de charges fixes en trésorerie, te verse d'abord une prime exceptionnelle (charge de la société).
  var B=ST.biz; if (B&&!B.dead){ var mf=monthlyFixed(B), mo=B.cash/Math.max(1,mf); if (mo>6){ var pn=Math.floor(Math.min(need,.9*B.cash/DIR_COST)*100)/100+.01; pn=Math.min(pn,Math.ceil(need*100)/100);
    if (pn>0){ bizCash(-pn*DIR_COST,'prime',B); B.adj=B.adj||{c:0,l:0}; B.adj.c+=pn*DIR_COST; cash(pn,'prime'); need-=pn; N.push('💼 '+B.name+' te verse une prime exceptionnelle de '+eur(pn)+' pour combler ton compte (elle lui coûte '+eur(pn*DIR_COST)+').'); if (need<=0.005) return; } } }
  var got=forceSell(need); if (got>0){ need-=got; N.push('🔻 Ventes forcées de tes placements : '+eur(got)+' après impôt.'); } if (need<=0.005) return;
  need=Math.round(need*100)/100;
  var cap=creditCap(); ST.flags.capUsed=cap;
  var room=ST.surend?0:Math.max(0,cap-debtOf('conso')), lend=Math.min(need,room);
  if (lend>0){ cash(lend,'credit'); need-=lend; var cd=debtOf('conso',true); cd.left+=lend; cd.mens=Math.round(mensu(cd.left,.065,60)); N.push('🚨 Découvert perso : la banque t’accorde '+eur(lend)+' de plus à 6,5 % sur 5 ans (plafond : '+eur(cap)+').'); }
  if (need>0.005){ if (!ST.surend) startSurend(N); ST.flags.beltMo=ST.biz&&!ST.biz.dead?ST.biz.cash/Math.max(1,monthlyFixed(ST.biz)):-1;
    cash(need,'restrictions'); bump('hum',-6); N.push('🥖 La banque ne prête plus : tu te serres la ceinture, '+eur(need)+' de dépenses en moins.'); logL('Restrictions',need); } }
// Crédit de trésorerie perso : la banque prête au plus 6 mois de revenus du travail (3 000 € au minimum, indexés).
function creditCap(){ return Math.round(Math.max(3000*ST.cpi,6*Math.max(0,workMonthly()))); }
function debtOf(k,make){ var d=ST.debts.filter(function(x){return x.k===k;})[0]; if (!d&&make){ d={k:'conso',t:'Crédit de trésorerie',left:0,mens:0,rate:.065}; ST.debts.push(d); } return make?d:(d?d.left:0); }
function forceSell(need){ var got=0; ['cto','av','pea'].forEach(function(k){ if (got>=need) return; var H=ST.env[k].hold;
  for (var id in H){ if (got>=need) break; var h=H[id]; if (h.v<=0) continue; var gross=Math.min(h.v,(need-got)/.69+1), part=gross/h.v, gain=(h.v-h.b)*part, tax=taxOn(k,gain);
    h.v-=gross; h.b-=h.b*part; if (h.v<.01){ delete H[id]; } var nt=gross-tax; cash(nt,'vente'); ST.yr.out+=nt; ST.yr.tax+=tax; got+=nt; } }); return got; }
// Surendettement (Banque de France) : plan de 7 ans à 0 %, plus aucun crédit ; ce qui reste à la fin est effacé.
function startSurend(N){ ST.surend={y:ST.year,until:ST.year+7}; ST.flags.surend=(ST.flags.surend||0)+1; bump('hum',-10);
  ST.debts.forEach(function(d){ if (d.k==='conso'){ d.rate=0; d.mens=Math.round(d.left/84); d.t=d.t+' · plan de surendettement'; } });
  N.push('⚖️ Dossier de surendettement à la Banque de France : tes crédits sont gelés à 0 % sur 7 ans, et plus aucune banque ne te prête.'); logL('Surendettement'); }
function endSurend(N){ var er=0; ST.debts.forEach(function(d){ if (d.t.indexOf('plan de surendettement')>=0){ er+=d.left; d.left=0; } }); ST.debts=ST.debts.filter(function(d){return d.left>0;});
  ST.surend=null; N.push('🕊️ Fin du plan de surendettement'+(er>0?' : '+eur(er)+' de dettes effacées.':'.')); logL('Fin du surendettement',er); }
function retire(N){ var last=ST.job?ST.job.net:ST.biz?ST.biz.pay:1200*ST.cpi; ST.pension=Math.max(1000*ST.cpi,Math.round(last*.5)); ST.prof='retraite'; ST.over=true; N.push('🏖️ À '+RETIRE_AGE+' ans, tu prends ta retraite.'); logL('Retraite'); }

