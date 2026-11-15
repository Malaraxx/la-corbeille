/* ===== UI : hub ===== */
var VIEWS={};
function go(nav){ cur=nav; closeSheet(); screen('scr-hub');
  document.querySelectorAll('.nav button').forEach(function(b){ if (b.dataset.nav===nav||(nav==='dec'&&b.dataset.nav==='biz')) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
  hud(); (VIEWS[nav]||VIEWS.home)(); $('body').scrollTop=0; tipRefresh(); }
function rerender(){ hud(); (VIEWS[cur]||VIEWS.home)(); }
document.querySelectorAll('.nav button').forEach(function(b){ b.addEventListener('click',function(){ go(b.dataset.nav); }); });
function nextLabel(){ if (ST.q>4) return 'Clôturer '+ST.year; return 'Jouer le T'+ST.q; }
function hud(from){
  $('hud-av').innerHTML=avatar(ST.sexe,44); $('hud-name').textContent=ST.pseudo;
  $('hud-sub').textContent=ST.age+' ans · '+(ST.prof?gz(profName()):'')+' · '+(ST.q>4?'fin '+ST.year:qLab(ST.year,ST.q));
  $('hud-lvl').textContent='NIV. '+lvl();
  $('next').textContent=nextLabel(); $('next').classList.toggle('wait',ST.q>4&&!!ST.ev);
  if (from!==undefined&&from!==ST.cash) countTo($('hn-cash'),from,ST.cash,600); else $('hn-cash').textContent=eur(ST.cash);
  $('hn-inv').textContent=ST.biz?eur(ST.biz.cash):'—'; $('hn-inv').className=ST.biz&&ST.biz.cash<0?'dn':''; $('hn-net').textContent=eur(net());
  var r=monthRest(); $('hn-rest').textContent=sgn(r)+'/mois'; $('hn-rest').className=r<0?'dn':'';
  $('m-hum').style.width=ST.hum+'%'; $('v-hum').textContent=ST.hum;
  $('m-cpl-w').hidden=ST.couple===null;
  if (ST.couple!==null){ $('m-cpl-l').innerHTML='❤️<span class="mw"> '+esc(ST.partner)+'</span>'; $('m-cpl').style.width=ST.couple+'%'; $('v-cpl').textContent=ST.couple; }
  var hb=document.querySelector('[data-nav="home"]'), dot=hb.querySelector('.dot');
  if (ST.ev&&!dot){ var x=document.createElement('span'); x.className='dot'; x.setAttribute('aria-hidden','true'); hb.appendChild(x); } if (!ST.ev&&dot) dot.remove(); }
$('next').addEventListener('click',function(){ if (!ST||ST.over) return;
  if (ST.qev&&ST.q<=4){ if (cur!=='biz') go('biz'); shake($('qev')); toast('Tranche d’abord l’événement du trimestre.','bad'); return; }
  if (ST.q>4){ annual(); return; }
  if (!ST.biz){ playQ(null,$('next')); return; }
  go('dec'); });

/* ===== UI : accueil ===== */
function evCard(){ var e=evById(ST.ev); if (!e) return '';
  if (e.bet){ return '<article class="card ev"><div class="ev-top"><span class="kick">'+e.kick+'</span><h3>'+evText(e.t)+'</h3><p>'+evText(e.p)+'</p></div><div class="pad sec" id="bet-box"></div><div class="ev-foot">Pris sur ton compte perso ('+eur(ST.cash)+'). L’argent misé devient un dossier en cours.</div></article>'; }
  return '<article class="card ev"><div class="ev-top"><span class="kick">'+e.kick+'</span><h3>'+evText(e.t)+'</h3><p>'+evText(e.p)+'</p></div><div class="vs">'+
    ['a','b'].map(function(k){ var o=e[k]; return '<button data-vs="'+k+'"><span class="e">'+o.e+'</span><b>'+evText(o.t)+'</b>'+chipsH(evText(o.fx).split(' · ').map(function(s){ return [s,/−/.test(s)?'r':/\+/.test(s)?'g':'']; }))+'</button>'; }).join('')+'<span class="x">VS</span></div><div class="ev-foot">Touche ton choix</div></article>'; }
function bindEv(){ var e=evById(ST.ev); if (!e) return;
  if (e.bet){ var A=amountCtl('bet',ST.cash,function(x){ A.zone(prudence(x)); var b=$('bet-ok'); if (b) b.lastChild.textContent=x>0?'Miser '+eur(x):'Ne rien miser'; });
    $('bet-box').innerHTML=A.html+'<button class="btn green" id="bet-ok"><span>Ne rien miser</span></button>'; A.bind();
    tap($('bet-ok'),function(btn){ var x=A.get(), old=ST.cash; var msg=chooseEvent(null,x); if (x>0) bills($('hn-cash'),6,btn); save(); hud(old); toast(esc(msg)); setTimeout(VIEWS.home,RM?0:500); }); return; }
  document.querySelectorAll('[data-vs]').forEach(function(btn){ tap(btn,pick2); });
  function pick2(btn){ if (!ST.ev) return; var old=ST.cash, msg=chooseEvent(btn.dataset.vs); burst(btn,['✨','⭐'],8); if (ST.cash>old) bills(btn,6,$('hn-cash')); toast(esc(msg),'good'); save(); hud(old); setTimeout(VIEWS.home,RM?0:700); } }
// L'événement d'entreprise du trimestre (cahier unique §4.2) : à trancher avant de jouer le trimestre.
function qevCard(){ var Q=ST.qev, e=Q&&qevById(Q.id); if (!e) return ''; var P=Q.P;
  var h='<article class="card ev" id="qev"><div class="ev-top"><span class="kick">'+QFAM[e.f]+' · T'+ST.q+'</span><h3>'+e.e+' '+esc(fill(e.t,P))+'</h3><p>'+esc(fill(e.p,P))+'</p></div>';
  if (e.bet) return h+'<div class="pad sec" id="qb-box"></div><div class="ev-foot">Payé par la trésorerie de ta société ('+eur(ST.biz.cash)+').</div></article>';
  return h+'<div class="vs">'+['a','b'].map(function(k){ var o=e[k]; return '<button data-qvs="'+k+'"><span class="e">'+o.e+'</span><b>'+esc(fill(o.t,P))+'</b>'+chipsH(fill(o.fx,P).split(' · ').map(function(s){ return [esc(s),/−|perte|risque|×0|baisse/.test(s)?'r':/\+|×[12]/.test(s)?'g':'']; }))+'</button>'; }).join('')+'<span class="x">VS</span></div><div class="ev-foot">Touche ton choix · à trancher avant de jouer le trimestre</div></article>'; }
function bindQev(after){ var Q=ST.qev, e=Q&&qevById(Q.id); if (!e) return;
  function done2(r){ save(); hud(); if (r) toast('<b>'+esc(r.c)+'</b> · '+esc(r.m),'good'); (after||rerender)(); }
  if (e.bet){ var A=amountCtl('qb',qevMax(),function(x){ var b=$('qb-ok'); if (b) b.lastChild.textContent=x>0?e.bet.t+' '+eur(x):'Ne rien faire'; });
    $('qb-box').innerHTML=A.html+'<button class="btn green" id="qb-ok"><span>Ne rien faire</span></button>'; A.bind(); tap($('qb-ok'),function(){ done2(answerQev(A.get())); }); return; }
  document.querySelectorAll('[data-qvs]').forEach(function(b){ tap(b,function(){ done2(answerQev(b.dataset.qvs)); }); }); }
// Les dossiers en cours (perso et société) avec leur dernière nouvelle.
function dossH(){ var L=(ST.doss||[]).map(function(d){ return [d.e||'📁',evText(d.t),'Dénouement en '+d.due+' · '+eur(d.stake)+' engagés']; }).concat((ST.bdoss||[]).map(function(d){ return [d.e,d.t,(d.last?d.last+' · ':'')+'Dénouement en '+d.due]; }));
  if (!L.length) return ''; return '<section class="sec"><div class="sec-h"><h2>Dossiers en cours</h2><span class="lab">'+L.length+'</span></div><div class="card list">'+L.map(function(x){ return '<div class="row" style="cursor:default"><span class="ic">'+x[0]+'</span><span class="n"><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></span></div>'; }).join('')+'</div></section>'; }
function quarterCard(){ var B=ST.biz;
  if (ST.q>4) return '<div class="card pad done"><span class="e">📒</span><span style="font-size:14.5px;line-height:1.45">Les quatre trimestres de '+ST.year+' sont joués.<br><span class="muted">'+(ST.ev?'Prends la décision de l’année, puis clôture tes comptes.':'Clôture tes comptes et ta vie perso de l’année.')+'</span></span></div><button class="btn gold" id="h-close"><span>Clôturer '+ST.year+'</span></button>';
  if (!B) return '<div class="card pad">'+kv('Ta situation',esc(gz(profName()||'Sans entreprise')),'w')+'<p class="note">Une faillite n’est pas la fin : quand tu as de quoi apporter 1 000 € au moins, tu peux relancer une boîte depuis l’onglet Entreprise.</p></div><button class="btn" id="h-play"><span>Jouer le T'+ST.q+' '+ST.year+'</span></button>';
  if (ST.qev) return qevCard();
  return '<div class="card pad">'+kv(esc(B.name),PROD(B).e+' '+PROD(B).n)+kv('Trésorerie',eur(B.cash),B.cash<0?'dn':'')+(B.last?kv('Dernier trimestre','CA '+eur(B.last.ca)+' · résultat '+sgn(B.last.res),B.last.res>=0?'up':'dn'):'')+'</div><div class="grid2"><button class="btn ghost" id="h-keep"><span>Garder mes réglages</span></button><button class="btn" id="h-dec"><span>Décider le T'+ST.q+'</span></button></div>'; }
VIEWS.home=function(){ var u=ST.une||yearNews(), h='';
  h+='<section class="sec full"><div class="sec-h"><h2>La Une · '+ST.year+'</h2><span class="lab">'+u.tag+'</span></div><div class="card dark pad une"><b class="t">'+u.t+'</b><p>'+u.p+'</p>'+(u.dn&&u.dn.length?'<div class="dn2"><span class="lab d">Dénouements</span>'+u.dn.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div>':'')+'</div></section>';
  var qs='<section class="sec"><div class="sec-h"><h2>Ce trimestre</h2><span class="lab">'+(ST.q>4?'Fin '+ST.year:qLab(ST.year,ST.q))+'</span></div>'+quarterCard()+'</section>';
  var es='<section class="sec"><div class="sec-h"><h2>Ta décision de l’année</h2>'+(ST.ev?'<span class="chip r">À faire</span>':'<span class="chip g">Faite</span>')+'</div>'+(ST.ev?evCard():'<div class="card pad done"><span class="e">✅</span><span style="font-size:14.5px;line-height:1.45">'+esc(ST.evDone||'Pas de décision cette année.')+'</span></div>')+'</section>';
  h+=ST.ev&&ST.q>4?es+qs:qs+es;
  if (ST.q===1&&!ST.over) h+='<section class="sec"><button class="btn ghost" id="h-pass"><span>⏩ Passer des années</span></button></section>';
  var Bu=budget();
  h+=dossH();
  h+='<section class="sec"><div class="sec-h"><h2>Ma vie en '+ST.year+'</h2></div><div class="card pad">'+kv('Situation',esc(gz(profName()||'—')),'w')+kv('Revenus du travail',eur(sum(Bu.W,function(x){return x.a;}))+' / mois')+
    kv('Foyer',ST.couple===null?'Célibataire':(ST.married?g('Marié à ','Mariée à '):'En couple avec ')+ST.partner,'w')+kv('Enfants',ST.kids||'Aucun')+kv('Logement',HOMES[ST.home].t)+kv('Reste du mois',sgn(Bu.rest),Bu.rest>=0?'up':'dn')+'</div></section>';
  $('body').innerHTML='<div class="grid-d">'+h+'</div>'; bindEv(); bindQev();
  var a=$('h-keep'); if (a) a.addEventListener('click',function(){ playQ(keepDec(ST.biz),a); });
  var b=$('h-dec'); if (b) b.addEventListener('click',function(){ go('dec'); });
  var c=$('h-close'); if (c) c.addEventListener('click',annual);
  var p=$('h-play'); if (p) p.addEventListener('click',function(){ playQ(null,p); });
  var ps=$('h-pass'); if (ps) ps.addEventListener('click',passSheet); };
// « Passer des années » (cahier unique §3.3) : 1, 2, 3 ou 5 ans au pilote automatique, sans décision, −5 d'humeur et de couple par an.
function passSheet(){ var why=passBlock();
  var S=sheet('Passer des années','<h3>⏩ Passer des années</h3><p class="note" style="font-size:14px">Ta boîte tourne au <b>pilote automatique</b> : il garde tes prix et ta promotion, recommande selon la demande et ne prend aucun risque. Aucune décision de l’année, pas de dividende. Le temps file sans toi : <b>−5 d’humeur et −5 de couple par an</b>. On s’arrête tout de suite si ta boîte passe à découvert.</p>'+
    (why?'<p class="note" style="color:var(--red);font-size:14px">⚠️ '+esc(why)+'</p>':'<div class="grid2">'+PASS_N.map(function(n){ return '<button class="btn" data-pass="'+n+'"><span>'+n+' an'+(n>1?'s':'')+'</span></button>'; }).join('')+'</div>'),
    '<button class="btn ghost" id="ps-no"><span>Annuler</span></button>');
  $('ps-no').addEventListener('click',S.close);
  document.querySelectorAll('[data-pass]').forEach(function(b){ tap(b,function(){ var old=ST.cash, lv=lvl(), r=passYears(+b.dataset.pass); S.close(); if (r.err){ toast(esc(r.err),'bad'); return; }
    var hi=+(store(KEY+'-hi')||0), rn=Math.round(real(net())); if (rn>hi) store(KEY+'-hi',String(rn)); save(); showPass(r,old,lv); }); }); }
function showPass(r,old,lvB){ screen('scr-end'); var gain=r.delta>=0;
  $('end').innerHTML='<span class="lab d">'+(r.years>1?r.years+' années passées · '+r.y0+' → '+r.y1:'Année '+r.y0+' passée')+'</span><div class="delta" id="end-d" style="color:'+(gain?'var(--up-d)':'var(--dn-d)')+'">0 €</div><p style="margin:0;text-align:center;color:var(--muted-d)">Ton patrimoine sur la période</p>'+
    (r.stop?'<div class="card pad"><p class="note" style="color:var(--red);font-size:14px">⚠️ Arrêt : '+(r.stop==='faillite'?'ta boîte a fait faillite.':'ta boîte est passée à découvert. Reprends la main.')+'</p></div>':'')+
    (r.evs&&r.evs.length?'<div class="card pad"><div class="blk-h"><b>🤖 Ce que le pilote a tranché pour toi</b></div>'+r.evs.map(function(x){ return '<p class="note" style="font-size:13.5px;color:#fff">'+esc(x)+'</p>'; }).join('')+'</div>':'')+
    (r.news.length?'<div class="news">'+r.news.map(function(n){return '<span>'+esc(gz(n))+'</span>';}).join('')+'</div>':'')+
    '<div class="card pad">'+kv('Patrimoine',eur(net()))+kv('En euros de 2026',eur(real(net())))+kv('Humeur',ST.hum+' / 100')+(ST.couple!==null?kv('Couple',ST.couple+' / 100'):'')+(ST.biz?kv('Trésorerie de '+esc(ST.biz.name),eur(ST.biz.cash)):'')+'</div>'+
    '<button class="btn gold" id="end-go" style="margin-top:auto"><span>'+(ST.over?'Voir la fin de partie':'Reprendre en '+ST.year)+'</span></button>';
  $('end').parentNode.scrollTop=0; pinToast(); countTo($('end-d'),0,r.delta,900,sgn);
  $('end-go').addEventListener('click',function(){ if (ST.over) endGame(); else go('home'); }); $('end-go').focus({preventScroll:true}); }

