/* ===== UI : résultat du trimestre ===== */
function playQ(dec,btn){ var old=ST.cash, lvB=lvl(); var o=playQuarter(dec); if (!o) return; checkAch(); save(); showQuarter(o,old,lvB); }
function showQuarter(o,old,lvB){ screen('scr-end'); var r=o.R, gain=r?r.res>=0:o.rest>=0, B=ST.biz;
  var h='<span class="lab d">Résultat du T'+o.q+' '+o.y+(r?' · '+esc((B||{name:''}).name||ST.bizPast.length&&ST.bizPast[ST.bizPast.length-1].name||''):'')+'</span><div class="end-vis" id="end-vis"></div><div class="delta" id="end-d" style="color:'+(gain?'var(--up-d)':'var(--dn-d)')+'">0 €</div><p style="margin:0;text-align:center;color:var(--muted-d)">'+(r?'Résultat du trimestre':'Ce que ton budget perso a laissé')+'</p>';
  if (r) h+='<div class="card pad">'+kv('Chiffre d’affaires',eur(r.ca))+kv('Marge brute',eur(r.mb)+(r.ca?' · '+Math.round(r.mb/r.ca*100)+' %':''))+kv('EBE',sgn(r.ebe),r.ebe>=0?'up':'dn')+kv('Ventes',Math.round(r.sold+r.sol.n)+' '+(B&&lineKeys(B).length===1?PROD(B).us:'unités')+' sur une demande de '+Math.round(r.D))+kv('Trésorerie',eur(r.cash0)+' → '+eur(r.cash1),r.cash1>=r.cash0?'up':'dn')+'</div>';
  if (o.N.length) h+='<div class="news">'+o.N.map(function(n){return '<span>'+esc(gz(n))+'</span>';}).join('')+'</div>';
  if (r) h+='<button class="btn ghost" id="why-go"><span>Pourquoi ?</span></button><div id="why" hidden>'+whyList(r)+'</div>';
  h+='<div class="card pad">'+kv('Ton compte perso',eur(ST.cash)+' <small class="'+(ST.cash-old>=0?'up':'dn')+'" style="font-size:12px">'+sgn(ST.cash-old)+'</small>')+kv('Patrimoine',eur(net()))+'</div>';
  h+='<button class="btn gold" id="end-go" style="margin-top:auto"><span>'+(ST.q>4?'Les comptes de '+o.y:'Continuer vers le T'+ST.q)+'</span></button>';
  $('end').innerHTML=h; $('end').parentNode.scrollTop=0; pinToast();
  var val=r?r.res:o.rest;
  if (gain){ $('end-vis').innerHTML='<div style="font-size:80px;line-height:1;'+(RM?'':'animation:pop .5s cubic-bezier(.2,1.6,.4,1)')+'">💰</div>'; countTo($('end-d'),0,val,1000,sgn); for (var i=0;i<2;i++) setTimeout(function(){ bills($('end-vis'),10); },i*220); }
  else { $('end-vis').innerHTML='<svg width="90" height="108" viewBox="0 0 150 170" aria-hidden="true" style="'+(RM?'':'animation:slam .45s cubic-bezier(.5,0,.6,1.4)')+'"><path d="M50 6h50v92h38L75 164 12 98h38z" fill="#C8102E"/></svg>'; countTo($('end-d'),0,val,900,sgn); setTimeout(function(){ shake(app); },RM?0:420); }
  if (lvl()>lvB) setTimeout(function(){ toast('⬆️ <b>Niveau '+lvl()+'</b> · '+gz(LVT[Math.min(LVT.length-1,lvl()-1)])); },900);
  var w=$('why-go'); if (w) w.addEventListener('click',function(){ var z=$('why'); z.hidden=!z.hidden; w.lastChild.textContent=z.hidden?'Pourquoi ?':'Masquer le détail'; });
  $('end-go').addEventListener('click',function(){ if (ST.q>4) { go('home'); annual(); } else go(ST.biz?'biz':'home'); }); $('end-go').focus({preventScroll:true}); }

/* ===== UI : clôture de l'année ===== */
function annual(){ if (ST.q<=4) return; if (ST.ev){ if (cur!=='home') go('home'); shake($('next')); toast('Décide d’abord : '+esc(evText(evById(ST.ev).t)),'bad'); return; }
  if (ST.biz&&ST.biz.affY!==ST.year){ affectSheet(); return; } preRecap(); }
function affectSheet(){ var B=ST.biz, A0=affectPreview(0,0), Y=A0.Y, pm=primeMax();
  var S=sheet('Les comptes de '+ST.year,'<span class="lab">Clôture '+ST.year+'</span><h3>Que fais-tu du résultat ?</h3>'+
    '<div class="ticket"><h3>'+esc(B.name)+'</h3><div class="d">Compte de résultat '+ST.year+'</div><div class="ln"><span>Chiffre d’affaires</span><span>'+eur(Y.ca)+'</span></div><div class="ln"><span>Marge brute</span><span>'+eur(Y.mb)+'</span></div><div class="ln"><span>EBE</span><span>'+sgn(Y.ebe)+'</span></div><div class="ln"><span>Résultat avant impôt</span><span>'+sgn(Y.res)+'</span></div><div class="ln"><span>Impôt sur les sociétés<small>15 % jusqu’à 42 500 €, 25 % au-delà'+(B.lossCarry?' · pertes passées déduites':'')+'</small></span><span id="af-is"></span></div><div class="tot"><span>RÉSULTAT NET</span><span id="af-net"></span></div></div>'+
    '<div class="card pad sec"><label class="lab" for="af-p">Une prime pour toi (coût pour ta société)</label><input type="range" id="af-p" min="0" max="'+pm+'" step="100" value="0"'+(pm?'':' disabled')+'><div class="kv"><span>Prime</span><b id="af-p-v"></b></div>'+
    '<label class="lab" for="af-d">Un dividende (flat tax 31,4 %)</label><input type="range" id="af-d" min="0" max="'+Math.max(0,A0.divMax)+'" step="100" value="0"'+(A0.divMax>0?'':' disabled')+'><div class="kv"><span>Dividende</span><b id="af-d-v"></b></div>'+
    '<div class="kv tot"><span>Dans ta poche</span><b id="af-pk" class="up"></b></div><div class="kv"><span>Reste dans ta boîte</span><b id="af-st"></b></div><p class="note">Réinvestir garde la trésorerie pour grandir. Une prime est une charge (moins d’impôt sur les sociétés) mais coûte 1,8 fois ce que tu touches et paie l’impôt sur le revenu. Un dividende vient du bénéfice après impôt.</p></div>',
    '<button class="btn gold" id="af-ok"><span>Valider</span></button><button class="btn ghost" id="af-no"><span>Plus tard</span></button>');
  var rp=$('af-p'), rd=$('af-d');
  function upd(){ var A=affectPreview(+rp.value,+rd.value); rd.max=Math.max(0,A.divMax); if (+rd.value>A.divMax) rd.value=A.divMax; A=affectPreview(+rp.value,+rd.value); [rp,rd].forEach(rangeFill);
    $('af-is').textContent=A.is>.5?'−'+eur(A.is).replace('−',''):'0 €'; $('af-net').textContent=sgn(A.net); $('af-net').className=A.net>=0?'up':'dn';
    $('af-p-v').textContent=A.prime?eur(A.prime)+' → '+eur(A.primeNet)+' nets d’impôt':'Aucune'; $('af-d-v').textContent=A.div?eur(A.div)+' → '+eur(A.divNet)+' nets':'Aucun';
    $('af-pk').textContent=sgn(A.pocket); $('af-st').textContent=eur(A.stay); }
  rp.addEventListener('input',upd); rd.addEventListener('input',upd); upd();
  $('af-no').addEventListener('click',S.close);
  tap($('af-ok'),function(btn){ var o=ST.cash, A=bizAffect(+rp.value,+rd.value); S.close(); save(); hud(o); if (A&&A.pocket>0) bills(btn,8,$('hn-cash')); setTimeout(preRecap,RM?0:300); }); }
function preRecap(){ var Bu=budget(), B=ST.biz, Y=B&&B.years.length&&B.years[B.years.length-1].y===ST.year?B.years[B.years.length-1]:null;
  var S=sheet('Clôturer '+ST.year,'<span class="lab">Avant de valider</span><h3>Ton année '+ST.year+'</h3>'+
    '<div class="card pad"><div class="blk-h"><b>🏢 Vie pro</b></div>'+(Y?kv('Chiffre d’affaires',eur(Y.ca))+kv('Résultat net',sgn(Y.net),Y.net>=0?'up':'dn')+kv('Trésorerie',eur(B.cash))+kv('Valorisation',eur(bizValue(B).v))+(Y.div?kv('Dividende versé',eur(Y.div)):''):kv('Situation',esc(gz(profName()||'—')),'w'))+'</div>'+
    '<div class="card dark pad"><div class="blk-h"><b>🏛️ Patrimoine</b></div>'+kv('💳 Compte perso',eur(ST.cash))+(ST.livret?kv('🐷 Livret A',eur(ST.livret)):'')+(debtTot()?kv('🏦 Tes dettes',eur(-debtTot())):'')+(B?kv('🏢 Ta part de '+esc(B.name)+' (nette d’impôt latent)',eur(bizVal()+ccaVal())):'')+(ST.doss.length?kv('📁 Mises en cours',eur(dossVal())):'')+'<div class="kv tot"><span>Patrimoine total</span><b style="color:var(--gold)">'+eur(net())+'</b></div></div>'+
    '<div class="card pad"><div class="blk-h"><b>❤️ Vie perso</b></div>'+kv('Décision',esc(ST.yr.ev||'—'),'w')+kv('Couple',ST.couple===null?'Célibataire':ST.partner+' · '+ST.couple+' / 100')+kv('Enfants',ST.kids||'Aucun')+kv('Budget du mois',sgn(Bu.rest),Bu.rest>=0?'up':'dn')+'</div>'+
    '<p class="note">Les marchés, ta vie perso et l’économie de '+(ST.year+1)+' se jouent à la clôture.</p>',
    '<button class="btn gold" id="pr-ok"><span>Clôturer '+ST.year+'</span></button><button class="btn ghost" id="pr-no"><span>Revenir</span></button>');
  $('pr-no').addEventListener('click',S.close);
  tap($('pr-ok'),function(){ S.close(); var lv=lvl(), rep=closeYear(); var hi=+(store(KEY+'-hi')||0), rn=Math.round(real(net())); if (rn>hi) store(KEY+'-hi',String(rn)); save(); showBilan(rep,lv); }); }
function dl(a,b,lab){ var d=b-a; return '<div class="kv"><span>'+lab+'</span><b>'+eur(b)+(Math.round(d)?' <small class="'+(d>=0?'up':'dn')+'" style="font-size:12px">'+sgn(d)+'</small>':'')+'</b></div>'; }
function showBilan(o,lvB){ screen('scr-end'); var gain=o.delta>=0, A=o.S0, Z=o.S1;
  var pro=(A.title!==Z.title?kv('Avant',esc(gz(A.title||'—')),'w')+kv('Maintenant',esc(gz(Z.title||'—')),'w'):kv('Situation',esc(gz(Z.title||'—')),'w'))+(Z.bizRes!==null&&Z.bizRes!==undefined?kv('Résultat net de ta boîte',sgn(Z.bizRes),Z.bizRes>=0?'up':'dn'):'');
  var pat=dl(A.cash,Z.cash,'💳 Compte perso')+(A.livret||Z.livret?dl(A.livret,Z.livret,'🐷 Livret A'):'')+(A.debts||Z.debts?dl(-A.debts,-Z.debts,'🏦 Dettes'):'')+(A.biz||Z.biz?dl(A.biz,Z.biz,'🏢 Ta boîte'):'')+(A.doss||Z.doss?dl(A.doss,Z.doss,'📁 Mises en cours'):'')+
    '<div class="kv tot"><span>Patrimoine</span><b style="color:var(--gold)">'+eur(Z.net)+'</b></div>'+kv('En euros de 2026',eur(real(Z.net)));
  var per=kv('Décision',esc(o.yr.ev||'—'),'w')+kv('Humeur',A.hum+' → '+Z.hum)+(Z.couple!==null||A.couple!==null?kv('Couple',(A.couple===null?'—':A.couple)+' → '+(Z.couple===null?'célibataire':Z.couple)):'')+(Z.kids!==A.kids?kv('Enfants',A.kids+' → '+Z.kids):'');
  var h='<span class="lab d">Bilan de l’année '+o.y+' · '+esc(ST.pseudo)+', '+(ST.age-1)+' ans</span><div class="end-vis" id="end-vis"></div><div class="delta" id="end-d" style="color:'+(gain?'var(--up-d)':'var(--dn-d)')+'">0 €</div><p style="margin:0;text-align:center;color:var(--muted-d)">Inflation '+pc(o.infl,1)+' · actions mondiales '+pct(o.m,0)+'</p>'+
    (o.news.length?'<div class="news">'+o.news.map(function(n){return '<span>'+esc(gz(n))+'</span>';}).join('')+'</div>':'')+
    '<div class="card pad"><div class="blk-h"><b>🏢 Vie pro</b></div>'+pro+'</div><div class="card pad"><div class="blk-h"><b>🏛️ Patrimoine</b></div>'+pat+'</div><div class="card pad"><div class="blk-h"><b>❤️ Vie perso</b></div>'+per+'</div>'+
    '<button class="btn gold" id="end-go" style="margin-top:auto"><span>'+(ST.over?'Voir la fin de partie':'Commencer '+ST.year)+'</span></button>';
  $('end').innerHTML=h; $('end').parentNode.scrollTop=0; pinToast();
  if (gain){ $('end-vis').innerHTML='<div style="font-size:80px;line-height:1;'+(RM?'':'animation:pop .5s cubic-bezier(.2,1.6,.4,1)')+'">💰</div>'; countTo($('end-d'),0,o.delta,1100,sgn); for (var i=0;i<3;i++) setTimeout(function(){ bills($('end-vis'),12); },i*220); }
  else { $('end-vis').innerHTML='<svg width="90" height="108" viewBox="0 0 150 170" aria-hidden="true"><path d="M50 6h50v92h38L75 164 12 98h38z" fill="#C8102E"/></svg>'; countTo($('end-d'),0,o.delta,900,sgn); }
  if (lvl()>lvB) setTimeout(function(){ toast('⬆️ <b>Niveau '+lvl()+'</b> · '+gz(LVT[Math.min(LVT.length-1,lvl()-1)])); },900);
  $('end-go').addEventListener('click',function(){ if (ST.over) endGame(); else go('home'); }); $('end-go').focus({preventScroll:true}); }
function endGame(){ screen('scr-end'); var n=net(), nr=real(n), rk=rankOf(nr), hum=ST.humH.length?Math.round(sum(ST.humH)/ST.humH.length):ST.hum, B=ST.biz;
  $('end').innerHTML='<span class="lab d">Fin de partie · '+(ST.year-1)+' · '+esc(ST.pseudo)+'</span><div style="font-size:80px;text-align:center;line-height:1.1">'+rk[0]+'</div><h2 class="H" style="margin:0;text-align:center;font-size:30px">'+gz(rk[1])+'</h2><div class="delta" id="fin" style="color:var(--gold)">0 €</div><p style="margin:0;text-align:center;color:var(--muted-d)">soit '+eur(nr)+' en euros de 2026</p>'+
    '<div class="card pad">'+kv('Âge',ST.age+' ans')+(B?kv('Ta boîte',esc(B.name)+' · valorisée '+eur(bizValue(B).v)):kv('Ta boîte','Aucune en activité'))+kv('Faillites',ST.flags.fails||0)+kv('Niveau',lvl())+kv('Succès',Object.keys(ST.ach).length+' / '+ACH.length)+kv('Bien-être moyen',hum+' / 100')+kv('Record',eur(Math.max(nr,+(store(KEY+'-hi')||0)))+' (euros 2026)')+'</div>'+
    '<button class="btn gold" id="replay" style="margin-top:auto"><span>Rejouer</span></button>';
  countTo($('fin'),0,n,1600); bills($('fin'),16);
  $('replay').addEventListener('click',function(){ store(KEY,null); renderTitle(); }); }

