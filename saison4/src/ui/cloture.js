/* ===== UI : résultat du trimestre ===== */
function playQ(dec,btn){ if (ST.qev){ go('biz'); return; } var old=ST.cash, lvB=lvl(); var o=playQuarter(dec); if (!o) return; checkAch(); save(); showQuarter(o,old,lvB); }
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
  var qe=(o.yr.qev||[]).map(function(x){ return kv('T'+x.q+' · '+esc(x.t),esc(x.c),'w'); }).join('');
  var per=kv('Décision',esc(o.yr.ev||'—'),'w')+kv('Humeur',A.hum+' → '+Z.hum)+(Z.couple!==null||A.couple!==null?kv('Couple',(A.couple===null?'—':A.couple)+' → '+(Z.couple===null?'célibataire':Z.couple)):'')+(Z.kids!==A.kids?kv('Enfants',A.kids+' → '+Z.kids):'');
  var h='<span class="lab d">Bilan de l’année '+o.y+' · '+esc(ST.pseudo)+', '+(ST.age-1)+' ans</span><div class="end-vis" id="end-vis"></div><div class="delta" id="end-d" style="color:'+(gain?'var(--up-d)':'var(--dn-d)')+'">0 €</div><p style="margin:0;text-align:center;color:var(--muted-d)">Inflation '+pc(o.infl,1)+' · actions mondiales '+pct(o.m,0)+'</p>'+
    (function(){ var t=o.y===Y0?tutoCheck():null; return t?'<div class="card pad"><div class="blk-h"><b>👩‍💼 Ton prévisionnel du stage</b></div>'+kv('Prévu en 2025',eur(t.fc))+kv('Réalisé en 2026',eur(t.ca))+kv('Écart',pct(t.gap,0),t.gap>=0?'up':'dn')+'<p class="note">'+(Math.abs(t.gap)<.15?'Bien vu : un prévisionnel n’est jamais exact, mais le tien tient la route.':t.gap<0?'Plus dur que prévu : c’est le cas de la plupart des créateurs la première année.':'Mieux que prévu : garde de la marge pour les mauvaises années.')+'</p></div>':''; })()+
    (o.news.length?'<div class="news">'+o.news.map(function(n){return '<span>'+esc(gz(n))+'</span>';}).join('')+'</div>':'')+
    '<div class="card pad"><div class="blk-h"><b>🏢 Vie pro</b></div>'+pro+(qe?'<div class="blk-h" style="margin-top:6px"><b>Les événements de l’année</b></div>'+qe:'')+'</div><div class="card pad"><div class="blk-h"><b>🏛️ Patrimoine</b></div>'+pat+'</div><div class="card pad"><div class="blk-h"><b>❤️ Vie perso</b></div>'+per+'</div>'+
    '<button class="btn gold" id="end-go" style="margin-top:auto"><span>'+(ST.over?'Voir la fin de partie':'Commencer '+ST.year)+'</span></button>';
  $('end').innerHTML=h; $('end').parentNode.scrollTop=0; pinToast();
  if (gain){ $('end-vis').innerHTML='<div style="font-size:80px;line-height:1;'+(RM?'':'animation:pop .5s cubic-bezier(.2,1.6,.4,1)')+'">💰</div>'; countTo($('end-d'),0,o.delta,1100,sgn); for (var i=0;i<3;i++) setTimeout(function(){ bills($('end-vis'),12); },i*220); }
  else { $('end-vis').innerHTML='<svg width="90" height="108" viewBox="0 0 150 170" aria-hidden="true"><path d="M50 6h50v92h38L75 164 12 98h38z" fill="#C8102E"/></svg>'; countTo($('end-d'),0,o.delta,900,sgn); }
  if (lvl()>lvB) setTimeout(function(){ toast('⬆️ <b>Niveau '+lvl()+'</b> · '+gz(LVT[Math.min(LVT.length-1,lvl()-1)])); },900);
  $('end-go').addEventListener('click',function(){ if (ST.over) endGame(); else go('home'); }); $('end-go').focus({preventScroll:true}); }
// Classement local par format (cahier unique §3.4) : les 10 meilleurs scores de ce navigateur, jamais mélangés entre formats.
function lbLoad(){ try{ var o=JSON.parse(store(KEY+'-lb')||'{}'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
function lbAdd(fmt,row){ var o=lbLoad(), L=o[fmt]||[]; if (!L.some(function(x){ return x.id===row.id; })) L.push(row); L.sort(function(a,b){ return b.score-a.score; }); o[fmt]=L.slice(0,10); store(KEY+'-lb',JSON.stringify(o)); return o[fmt]; }
function lbHtml(fmt,me){ var L=lbLoad()[fmt]||[]; if (!L.length) return '<p class="note">Pas encore de partie terminée dans ce format.</p>';
  return L.map(function(x,k){ var rk=rankOf(x.score,fmt); return kv((k+1)+'. '+rk[0]+' '+esc(x.pseudo)+(x.id===me?' (toi)':'')+'<small>'+eur(x.net*1000)+' · bien-être '+x.wb+' · '+x.y+'</small>',x.score+' pts',x.id===me?'up':''); }).join(''); }
function lbSheet(fmt){ fmt=fmt||'standard'; var S=sheet('Classement','<h3>🏆 Classement</h3><div class="seg" role="group" aria-label="Format">'+FMT_K.map(function(k){ return '<button data-lbf="'+k+'" aria-pressed="'+(k===fmt)+'">'+FORMATS[k].e+' '+FORMATS[k].n+'</button>'; }).join('')+'</div><div class="card pad">'+lbHtml(fmt)+'</div><p class="note">Score = patrimoine net en k€ de 2026 × (0,4 + 1,2 × bien-être moyen / 100). Un classement par format.</p>','<button class="btn ghost" id="lb-no"><span>Fermer</span></button>');
  $('lb-no').addEventListener('click',S.close); document.querySelectorAll('[data-lbf]').forEach(function(b){ b.addEventListener('click',function(){ lbSheet(b.dataset.lbf); }); }); }
// L'histoire de ta société : créations, faillites, meilleure et pire année.
function bizStory(){ var Y=ST.bizY||[], best=null, worst=null; Y.forEach(function(x){ if (!best||x.res>best.res) best=x; if (!worst||x.res<worst.res) worst=x; });
  return kv('Sociétés créées',ST.flags.bizN||0)+kv('Faillites',ST.flags.fails||0)+(best?kv('Meilleure année',best.y+' · '+esc(best.n)+' · '+sgn(best.res)):'')+(worst&&worst!==best?kv('Pire année',worst.y+' · '+esc(worst.n)+' · '+sgn(worst.res)):'')+
    (ST.biz?kv('Aujourd’hui',esc(ST.biz.name)+' · valorisée '+eur(bizValue(ST.biz).v)):ST.bizPast.length?kv('Dernière société',esc(ST.bizPast[ST.bizPast.length-1].name)+' · '+esc(ST.bizPast[ST.bizPast.length-1].why||'')):''); }
function shareTxt(sc,rk){ return 'La Corbeille · Saison 4 · '+FORMATS[ST.fmt].e+' '+FORMATS[ST.fmt].n+'\n'+rk[0]+' '+gz(rk[1])+' · '+sc+' points\nPatrimoine : '+eur(real(net()))+' (euros de 2026) · bien-être '+Math.round(wellAvg())+' / 100\n'+(ST.flags.bizN||0)+' société'+((ST.flags.bizN||0)>1?'s':'')+', '+(ST.flags.fails||0)+' faillite'+((ST.flags.fails||0)>1?'s':'')+' · graine '+ST.seed+'\nFais mieux : https://malaraxx.github.io/la-corbeille/saison4/#graine-'+ST.seed; }
// En Carrière, avant la retraite : « Que faire de ta société ? » (céder, transmettre, garder).
function exitCard(){ var C=exitInfo('ceder'), T=exitInfo('transmettre'), G=exitInfo('garder');
  return '<span class="lab d">Avant ta retraite</span><h2 class="H" style="margin:0;font-size:26px">Que faire de '+esc(ST.biz.name)+' ?</h2>'+
    '<div class="card pad">'+kv('Ta part, avant impôt',eur(C.gross))+'</div>'+
    '<button class="row" data-exit="ceder"><span class="ic">🤝</span><span class="n"><b>La céder · '+eur(C.pocket)+' pour toi</b><small>Plus-value '+eur(C.pv)+', abattement de départ à la retraite '+eur(C.ab)+' (impôt sur le revenu), prélèvements sociaux sur tout : impôt '+eur(C.tax)+'.</small></span></button>'+
    '<button class="row" data-exit="transmettre"'+(T.no?' disabled':'')+'><span class="ic">👨‍👧</span><span class="n"><b>La transmettre à tes enfants'+(T.no?'':' · '+eur(T.given)+' transmis')+'</b><small>'+(T.no?esc(T.no):'Pacte Dutreil : 75 % de la valeur exonérée, abattement de 100 000 € par enfant, droits réduits de moitié avant 70 ans : '+eur(T.droits)+' de droits. Compté dans ton score.')+'</small></span></button>'+
    '<button class="row" data-exit="garder"><span class="ic">🔑</span><span class="n"><b>La garder pour ses dividendes</b><small>Ta part compte nette de l’impôt latent : '+eur(G.net)+'.</small></span></button>'; }
function endGame(){ screen('scr-end');
  if (ST.fmt==='carriere'&&ST.biz&&!ST.biz.dead&&!ST.exitDone){ $('end').innerHTML=exitCard(); $('end').parentNode.scrollTop=0;
    document.querySelectorAll('[data-exit]').forEach(function(b){ tap(b,function(){ var k=b.dataset.exit; confirmSheet(k==='ceder'?'Céder ta société':k==='transmettre'?'Transmettre ta société':'Garder ta société',b.querySelector('small').innerHTML,'Confirmer',function(){ careerExit(k); save(); endGame(); },'gold'); }); }); return; }
  var sc=scoreOf(), rk=rankOf(sc), n=net(), wb=Math.round(wellAvg()), id=ST.seed+'-'+ST.fmt+'-'+(ST.hist.length);
  var hi=+(store(KEY+'-hi')||0), rn=Math.round(real(n)); if (rn>hi) store(KEY+'-hi',String(rn));
  if (!ST.lbSaved||!ST.lbSaved[ST.fmt]){ lbAdd(ST.fmt,{id:id,pseudo:ST.pseudo,score:sc,net:Math.round(real(n)/1000),wb:wb,y:ST.year-1}); ST.lbSaved=ST.lbSaved||{}; ST.lbSaved[ST.fmt]=id; save(); } else id=ST.lbSaved[ST.fmt];
  var prev=FMT_K.filter(function(k){ return ST.scores[k]&&k!==ST.fmt; });
  $('end').innerHTML='<span class="lab d">Fin de partie '+FORMATS[ST.fmt].e+' '+FORMATS[ST.fmt].n+' · '+(ST.year-1)+' · '+esc(ST.pseudo)+', '+ST.age+' ans</span><div style="font-size:80px;text-align:center;line-height:1.1">'+rk[0]+'</div><h2 class="H" style="margin:0;text-align:center;font-size:30px">'+gz(rk[1])+'</h2><div class="delta" id="fin" style="color:var(--gold)">0</div><p style="margin:0;text-align:center;color:var(--muted-d)">points · patrimoine '+eur(real(n))+' en euros de 2026 × bien-être</p>'+
    '<div class="card pad"><div class="blk-h"><b>🏛️ Patrimoine et bien-être</b></div>'+kv('Patrimoine net',eur(n))+kv('En euros de 2026',eur(real(n)))+(ST.given?kv('Transmis à tes enfants',eur(ST.given)+' (euros de 2026)'):'')+kv('Bien-être moyen',wb+' / 100 (0,6 × humeur + 0,4 × couple)')+kv('Score','('+eur(real(n)+(ST.given||0)).replace(' €','')+' / 1 000) × (0,4 + 1,2 × '+wb+' / 100) = '+sc)+'</div>'+
    '<div class="card pad"><div class="blk-h"><b>💼 L’histoire de ta société</b></div>'+bizStory()+'</div>'+
    '<div class="card pad"><div class="blk-h"><b>🏅 Succès et niveau</b></div>'+kv('Succès',Object.keys(ST.ach).length+' / '+ACH.length)+kv('Niveau',lvl())+(prev.length?prev.map(function(k){ return kv('Score '+FORMATS[k].n+' (gardé)',ST.scores[k].score+' pts · '+ST.scores[k].y); }).join(''):'')+'</div>'+
    '<div class="card pad"><div class="blk-h"><b>🏆 Classement '+FORMATS[ST.fmt].n+'</b></div>'+lbHtml(ST.fmt,id)+'</div>'+
    '<button class="btn ghost" id="copy"><span>📋 Copier mon résultat pour défier mes amis</span></button><textarea id="copy-t" class="sr" readonly aria-hidden="true">'+esc(shareTxt(sc,rk))+'</textarea>'+
    (canContinue()?'<button class="btn ghost" id="cont"><span>🏛️ Continuer en Carrière, jusqu’à 64 ans</span></button><p class="note" style="color:var(--muted-d);text-align:center">Ton score '+FORMATS[ST.fmt].n+' est gardé.</p>':'')+
    '<button class="btn gold" id="replay" style="margin-top:auto"><span>Nouvelle partie</span></button>';
  $('end').parentNode.scrollTop=0; pinToast(); countTo($('fin'),0,sc,1600,function(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,' '); }); bills($('fin'),16);
  $('copy').addEventListener('click',function(){ var t=shareTxt(sc,rk), done=function(){ toast('📋 Résultat copié : colle-le où tu veux.','good'); };
    try{ if (navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,function(){ toast(esc(t).replace(/\n/g,'<br>')); }); else { var a=$('copy-t'); a.select(); document.execCommand('copy'); done(); } }catch(e){ toast(esc(t).replace(/\n/g,'<br>')); } });
  var ct=$('cont'); if (ct) tap(ct,function(){ continueCareer(); save(); go('home'); toast('🏛️ La partie continue jusqu’à ta retraite.','good'); });
  $('replay').addEventListener('click',function(){ store(KEY,null); renderTitle(); }); }

