/* ===== MOTEUR : sauvegarde ===== */
var KEY='la-corbeille-s4';
// v1 et v2 (études, ancien moteur annuel) ne se convertissent pas en v3 (entreprise au trimestre) : la partie d'essai est close.
// v3 → v4 (stratégie commerciale) : une gamme de produits (lines), cinq zones, canaux, boutiques, créances des revendeurs, concurrence.
function migrate(o){ if (!o||typeof o!=='object'||!o.v) return null; if (o.v<3) return {legacy:true,net:o.hist&&o.hist.length?o.hist[o.hist.length-1].n:0};
  if (o.v<4){ if (o.biz) migBiz(o.biz); o.fits=null; o.v=4; }
  // v4 → v5 (formats, score) : bien-être des années passées estimé d’après l’humeur et le couple d’aujourd’hui, comptes annuels repris de la boîte.
  if (o.v<5){ var c=o.couple===null||o.couple===undefined?30:o.couple; o.wb=(o.humH||[]).map(function(h){ return Math.round(.6*h+.4*c); }); o.scores={}; o.given=0; o.exitDone=''; o.tutoFc=0;
    o.bizY=o.biz&&o.biz.years?o.biz.years.map(function(y){ return {y:y.y,n:o.biz.name,ca:y.ca,res:y.res}; }):[]; o.fmt=o.fmt||'standard'; o.v=5; }
  return o; }
function migBiz(B){ var S=SECTORS.commerce, n=B.hist?B.hist.length:0; B.lines={}; B.lines[B.prod]={lots:B.lots||[],pipe:B.pipe||[],fit:B.fit||1,fitEst:n>=2?(B.fit||1):(B.fitEst||1),since:B.bornQ||0,n:n,known:n>=2};
  delete B.lots; delete B.pipe; delete B.fit; delete B.fitEst;
  S.zoneOrder.forEach(function(z){ var o=B.zones[z]||{}; B.zones[z]=zoneFresh(!!o.open); B.zones[z].N=o.N||0; });
  B.ch={mp:false,rev:false}; B.shops=0; B.recv=[]; B.threat=null; B.studied={}; B.adj=null;
  if (B.dec){ var n0=+B.dec.order||0; B.dec.order={}; B.dec.order[B.prod]=n0; B.dec.pch={}; B.dec.ch={mp:false,rev:false}; B.dec.shops=0; } }
function serialize(){ return JSON.stringify(ST); }
function restore(s){ var o=null; try{ o=JSON.parse(s); }catch(e){ return null; } o=migrate(o); if (!o||o.legacy) return o&&o.legacy?o:null; ST=o; return ST; }

