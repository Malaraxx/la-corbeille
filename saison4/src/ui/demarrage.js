/* ===== UI : démarrage ===== */
if (typeof document!=='undefined'&&document.getElementById('app')) (function(){
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(id){ return document.getElementById(id); }
var app=$('app');
function store(k,v){ try{ if (v===undefined) return localStorage.getItem(k); if (v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; }
function save(){ if (ST) store(KEY,serialize()); }

/* ===== UI : effets ===== */
function pos(el){ var r=el.getBoundingClientRect(),p=app.getBoundingClientRect(); return {x:r.left-p.left+r.width/2,y:r.top-p.top+r.height/2}; }
function burst(el,chars,n,toEl){ if (RM||!el||!el.isConnected) return; var a=pos(el), b=toEl&&toEl.isConnected?pos(toEl):null;
  for (var i=0;i<n;i++){ var c=document.createElement('span'); c.className='fx'; c.textContent=chars[i%chars.length]; c.style.left=(a.x-13)+'px'; c.style.top=(a.y-13)+'px'; app.appendChild(c);
    var dx=b?b.x-a.x:(Math.random()-.5)*300, dy=b?b.y-a.y:-160-Math.random()*220;
    c.animate([{transform:'translate(0,0) rotate(0) scale(.6)',opacity:1},{transform:'translate('+(dx*.5+(Math.random()-.5)*100)+'px,'+(dy*.5-60)+'px) rotate('+(Math.random()*120-60)+'deg) scale(1.1)',offset:.5},{transform:'translate('+dx+'px,'+dy+'px) rotate('+(Math.random()*200-100)+'deg) scale(.7)',opacity:b?1:0}],{duration:700+i*40,easing:'cubic-bezier(.3,.7,.4,1)'}).onfinish=(function(e){return function(){e.remove();};})(c); } }
function bills(el,n,to){ burst(el,['💵','💵','💶'],n,to); }
function floatT(el,txt,color){ if (!el||!el.isConnected) return; var a=pos(el), s=document.createElement('span'); s.className='flt'; s.textContent=txt; s.style.color=color; s.style.left=clamp(a.x-70,8,app.clientWidth-160)+'px'; s.style.top=(a.y-24)+'px'; app.appendChild(s); setTimeout(function(){s.remove();},1400); }
function countTo(el,from,to,ms,fmt){ fmt=fmt||eur; if (RM){ el.textContent=fmt(to); return; } var t0=performance.now(); (function tick(t){ var k=Math.min(1,Math.max(0,(t-t0)/ms)); k=1-Math.pow(1-k,3); el.textContent=fmt(from+(to-from)*k); if (k<1) requestAnimationFrame(tick); })(t0); }
// Un message ne recouvre jamais le texte : dans une feuille ou sur l’écran de résultat, il prend sa place en tête, dans le flux.
function toast(html,kind){ var o=document.querySelector('.toast'); if (o) o.remove(); var t=document.createElement('div'); t.setAttribute('role','status'); t.innerHTML=html;
  var sh=$('sheet'), end=$('scr-end'), host=sh?sh:(end&&!end.hidden?$('end'):null);
  if (host){ t.className='toast inl '+(kind||''); var g=host.querySelector('.grab'); host.insertBefore(t,g?g.nextSibling:host.firstChild); setTimeout(function(){t.remove();},6000); return; }
  t.className='toast '+(kind||''); app.appendChild(t); setTimeout(function(){t.remove();},3200); }
// Un message arrivé juste avant l'écran de résultat y prend sa place dans le texte.
function pinToast(){ var t=document.querySelector('.toast:not(.inl)'), e=$('end'); if (t&&e){ t.classList.add('inl'); e.insertBefore(t,e.firstChild); } }
function shake(el){ if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(function(){el.classList.remove('shake');},500); }
// Un simple appui valide (cahier v2 §1). Seules les actions irréversibles passent par une feuille « Tu es sûr·e ? » (confirmSheet).
function tap(btn,fn){ if (!btn) return; var busy=false; btn.addEventListener('click',function(){ if (btn.disabled||busy) return; busy=true; setTimeout(function(){ busy=false; },400); fn(btn); }); }
function rangeFill(r){ r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min||1)*100)+'%'); }
// Curseur progressif : fin au début, large à la fin ; part de 0 ; boutons rapides.
var CURVE=2.6;
function niceRound(x){ if (x<100) return Math.round(x); if (x<1000) return Math.round(x/10)*10; if (x<10000) return Math.round(x/50)*50; if (x<100000) return Math.round(x/500)*500; return Math.round(x/1000)*1000; }
function amountCtl(id,max,onChange,init){ max=Math.max(0,Math.floor(max)); var x=0;
  var h='<div class="amount"><span class="big" id="'+id+'-v">0 €</span><span id="'+id+'-z"></span></div><label class="sr" for="'+id+'-r">Montant</label><input type="range" id="'+id+'-r" min="0" max="1000" step="1" value="0"'+(max<=0?' disabled':'')+'>'+
    '<div class="quick" role="group" aria-label="Montants rapides">'+[['100 €',100],['500 €',500],['1 000 €',1000],['10 %','p.1'],['25 %','p.25'],['Max','max']].map(function(q){return '<button type="button" data-q="'+q[1]+'">'+q[0]+'</button>';}).join('')+'</div>'+
    '<div class="kv"><span>Maximum</span><b>'+eur(max)+'</b></div>';
  function set(v,fromRange){ x=clamp(Math.round(v),0,max); var r=$(id+'-r'); if (!fromRange) r.value=max?Math.round(Math.pow(x/max,1/CURVE)*1000):0; rangeFill(r); $(id+'-v').textContent=eur(x); onChange(x); }
  function bind(){ var r=$(id+'-r'); r.addEventListener('input',function(){ var t=+r.value/1000; set(t>=1?max:niceRound(max*Math.pow(t,CURVE)),true); });
    document.querySelectorAll('#'+id+'-r ~ .quick [data-q]').forEach(function(b){ b.addEventListener('click',function(){ var q=b.dataset.q; set(q==='max'?max:q[0]==='p'?niceRound(max*+q.slice(1)):Math.min(max,+q)); }); });
    set(init||0); }
  return {html:h,bind:bind,get:function(){return x;},zone:function(html){ $(id+'-z').innerHTML=html; }}; }
function prudence(x){ var q=x/Math.max(1,net()); return x<=0?'':q<.05?'<span class="chip g">Prudent</span>':q<.15?'<span class="chip o">Mesuré</span>':q<.35?'<span class="chip r">Concentré</span>':'<span class="chip r">Tout risquer</span>'; }
function sheet(title,html,foot){ closeSheet(); var ot=document.querySelector('.toast'); if (ot) ot.remove(); var v=document.createElement('div'); v.className='veil'; v.id='veil'; var s=document.createElement('div'); s.className='sheet'; s.id='sheet'; s.setAttribute('role','dialog'); s.setAttribute('aria-modal','true'); s.setAttribute('aria-label',title);
  s.innerHTML='<span class="grab" aria-hidden="true"></span>'+html+(foot?'<div class="foot">'+foot+'</div>':''); app.appendChild(v); app.appendChild(s); v.addEventListener('click',closeSheet); return {el:s,close:closeSheet}; }
function closeSheet(){ var v=$('veil'), s=$('sheet'); if (v) v.remove(); if (s) s.remove(); }
document.addEventListener('keydown',function(e){ if (e.key==='Escape') closeSheet(); });
function avatar(sexe,size){
  var hair=sexe==='f'?'<path d="M14 30c-3-20 9-26 22-26s25 6 22 26c-2-9-10-14-22-14S16 21 14 30z" fill="#3B2418"/><path d="M14 30c0 14 2 22 6 26h-8c-4-6-2-18 2-26zM58 30c0 14-2 22-6 26h8c4-6 2-18-2-26z" fill="#3B2418"/>':'<path d="M16 28c-2-16 8-22 20-22s22 6 20 22c-3-7-10-11-20-11s-17 4-20 11z" fill="#1B1B2A"/>';
  var mouth=ST&&ST.hum<35?'<path d="M30 45c4-3 8-3 12 0" stroke="#0B1E3B" stroke-width="2.4" fill="none" stroke-linecap="round"/>':'<path d="M30 43c4 3 8 3 12 0" stroke="#0B1E3B" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" fill="#1D3A63"/><circle cx="36" cy="34" r="17" fill="#EBC6A6"/>'+hair+'<circle cx="30" cy="36" r="2.2" fill="#0B1E3B"/><circle cx="42" cy="36" r="2.2" fill="#0B1E3B"/>'+mouth+'<path d="M12 72c3-14 45-14 48 0" fill="'+(sexe==='f'?'#C8102E':'#C9A227')+'"/></svg>'; }
function chipsH(L){ return '<span class="chips">'+L.map(function(c){return '<span class="chip '+(c[1]||'')+'">'+c[0]+'</span>';}).join('')+'</span>'; }
function kv(a,b,cls){ return '<div class="kv"><span>'+a+'</span><b'+(cls?' class="'+cls+'"':'')+'>'+b+'</b></div>'; }
onUnlock=function(k){ var a=ACH.filter(function(x){return x.k===k;})[0]; if (a) setTimeout(function(){ toast('🏅 <b>Succès débloqué</b> · '+a.e+' '+gz(a.n)+' · +40 XP'); },400); };


/* ===== UI : écrans ===== */
var cur='home', U={dec:null,fcT:0};
function screen(id){ ['scr-title','scr-make','scr-hub','scr-end'].forEach(function(s){ $(s).hidden=s!==id; }); }
function renderTitle(){ ST=null; screen('scr-title'); var hi=+(store(KEY+'-hi')||0); $('t-cont').hidden=!store(KEY); $('t-hi').textContent=hi?'Record : '+eur(hi)+' (euros de 2026)':''; }
$('t-new').addEventListener('click',function(){ D={fmt:'standard',tu:0,tq:null,tutoFc:0,sexe:'h',pseudo:'',city:'lille',start:'',home:'coloc',sector:'commerce',prod:'',name:'',put:null,honor:0,bank:0,seed:seedFromHash()||(Date.now()^Math.floor(Math.random()*4294967296))>>>0}; mk=0; screen('scr-make'); renderMake(); });
$('t-lb').addEventListener('click',function(){ lbSheet('standard'); });
$('t-cont').addEventListener('click',function(){ var s=store(KEY), r=s?restore(s):null;
  if (r&&r.legacy){ store(KEY,null); renderTitle(); toast('La Saison 4 est devenue un jeu de gestion d’entreprise au trimestre : ta partie d’essai ne peut pas continuer. Lance une nouvelle partie !','bad'); return; }
  if (!r){ store(KEY,null); renderTitle(); toast('Ta sauvegarde est illisible : elle a été effacée.','bad'); return; }
  if (ST.over){ endGame(); return; } go(ST.biz?'biz':'home'); });

