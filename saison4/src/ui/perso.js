/* ===== UI : budget, placements, profil ===== */
function blk(title,L,sign){ var t=sum(L,function(x){return x.a;}); return '<section class="card bblk"><h3><span>'+title+'</span><b>'+(L.length?(sign>0?'+':'−')+eur(Math.abs(t)).replace('−',''):'—')+'</b></h3>'+(L.length?L.map(function(x){ return '<div class="bl"><span>'+esc(gz(x.t))+(x.s?'<small>'+esc(gz(x.s))+'</small>':'')+'</span><b class="'+(sign>0&&x.a<0?'dn':'')+'">'+(sign>0?(x.a<0?'':'+'):'−')+eur(Math.abs(x.a)).replace('−','')+'</b></div>'; }).join(''):'<div class="bl"><span class="muted">Rien pour l’instant</span></div>')+'</section>'; }
VIEWS.budget=function(){ var B=budget(), W=where100(B);
  var h='<section class="sec full"><div class="sec-h"><h2>Où vont tes 100 €</h2><span class="lab">'+esc(ST.pseudo)+' · '+ST.year+'</span></div><div class="card pad sec"><div class="alloc" role="img" aria-label="Répartition de tes revenus">'+W.map(function(p){return p[1]>0?'<i style="width:'+(p[1]*100)+'%;background:'+p[2]+'"></i>':'';}).join('')+'</div><div class="legend">'+W.map(function(p){return '<span><i style="background:'+p[2]+'"></i>'+p[0]+' '+Math.round(p[1]*100)+' €</span>';}).join('')+'</div>'+
    kv('Ce qui rentre chaque mois',eur(B.tin))+kv('Ce qui sort',eur(-B.tout))+'<div class="kv tot"><span>Reste du mois</span><b class="'+(B.rest>=0?'up':'dn')+'">'+sgn(B.rest)+'</b></div>'+(ST.biz?kv('Salaire qu’il te faut pour ne pas être dans le rouge',eur(payNeeded())):'')+'</div></section>';
  h+='<div class="sec">'+blk('💼 Revenus du travail',B.W,1)+'</div><div class="sec">'+blk('🧾 Charges fixes',B.F,-1)+blk('🏦 Crédits',B.C,-1)+'</div>';
  $('body').innerHTML='<div class="grid-d">'+h+'</div>'; };
VIEWS.inv=function(){ $('body').innerHTML='<section class="sec"><div class="sec-h"><h2>Placer</h2></div><div class="card pad done"><span class="e">📈</span><span style="font-size:14.5px;line-height:1.5">Livret A, PEA, compte-titres et assurance vie arrivent avec la clôture annuelle complète (étape G). Pour l’instant, ton épargne reste sur ton compte perso.</span></div></section>'; };
VIEWS.profil=function(){ var L=ST.log.slice(-12).reverse();
  $('body').innerHTML='<div class="grid-d"><section class="sec"><div class="sec-h"><h2>Profil</h2></div><div class="card pad">'+kv('Pseudo',esc(ST.pseudo))+kv('Parcours',STARTS[ST.start].n)+kv('Patrimoine',eur(net()))+kv('En euros de 2026',eur(real(net())))+kv('Format',FORMATS[ST.fmt].e+' '+FORMATS[ST.fmt].n)+kv('Fin de partie','Décembre '+ST.endY)+'</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" id="quit"><span>Écran titre</span></button><button class="btn ghost" id="wipe"><span>Effacer la partie</span></button></div></section>'+
    '<section class="sec"><div class="sec-h"><h2>Journal</h2></div><div class="card pad">'+L.map(function(x){ return kv((x.q?'T'+x.q+' ':'')+x.y,esc(gz(x.txt)),'w'); }).join('')+'</div></section></div>'; bindQuit(); };
function bindQuit(){ $('quit').addEventListener('click',function(){ save(); renderTitle(); });
  var w=$('wipe'), armed=false; w.addEventListener('click',function(){ if (!armed){ armed=true; w.lastChild.textContent='Sûr ? Touche encore'; w.style.borderColor='var(--red)'; return; } store(KEY,null); renderTitle(); }); }
/* ===== UI : conseils « ! » ===== */
var tipI=0;
function tipRefresh(){ var L=tipsFor(cur==='dec'?'biz':cur); $('tip-n').textContent=L.length; $('tip').hidden=!L.length||cur==='dec'; $('tip').dataset.seen=ST.seenTips[cur+ST.year]?'1':'0'; var o=$('bubble'); if (o) o.remove(); tipI=0; }
$('tip').addEventListener('click',function(){ var o=$('bubble'); if (o){ o.remove(); return; } var L=tipsFor(cur==='dec'?'biz':cur); if (!L.length) return; ST.seenTips[cur+ST.year]=1; $('tip').dataset.seen='1'; save();
  var b=document.createElement('div'); b.className='bubble'; b.id='bubble'; b.setAttribute('role','dialog'); b.setAttribute('aria-label','Conseil');
  function draw(){ var t=L[tipI]; b.innerHTML='<h4>'+t[0]+'</h4><p>'+t[1]+'</p><div style="display:flex;justify-content:space-between;align-items:center"><span class="lab">'+(tipI+1)+' / '+L.length+'</span><button class="btn sm" id="tip-n2"><span>'+(tipI<L.length-1?'Suivant':'Compris')+'</span></button></div>'; $('tip-n2').addEventListener('click',function(){ if (tipI<L.length-1){ tipI++; draw(); } else { b.remove(); tipI=0; } }); }
  $('scr-hub').appendChild(b); draw(); });

/* ===== UI : code secret ===== */
function cheat(){ if (!ST||!ST.prof) return; if (ST.konami){ toast('👾 Code déjà utilisé.'); return; } ST.konami=true; var old=ST.cash; cash(1000,'autre'); unlock('konami'); save(); hud(old); bills($('hud-av'),12,$('hn-cash')); toast('👾 <b>Code secret</b> · +1 000 €'); }
var KS=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'],kp=0;
document.addEventListener('keydown',function(e){ if ($('scr-hub').hidden) return; var k=e.key.length===1?e.key.toLowerCase():e.key; kp=k===KS[kp]?kp+1:(k===KS[0]?1:0); if (kp===KS.length){ kp=0; cheat(); } });
var taps=0,tapT=0; $('hud-av').addEventListener('click',function(){ var n=Date.now(); taps=n-tapT<700?taps+1:1; tapT=n; if (taps>=7){ taps=0; cheat(); } });

renderTitle();
})();
