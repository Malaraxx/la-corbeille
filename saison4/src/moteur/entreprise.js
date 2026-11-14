/* ===== MOTEUR : entreprise, outils ===== */
function SEC(B){ return SECTORS[(B||ST.biz).sector]; }
function PRODK(B,p){ return SEC(B).prods[p]; }
function PROD(B){ B=B||ST.biz; return SEC(B).prods[B.prod]; }
function lineKeys(B){ return Object.keys(B.lines); }
function startProds(){ var S=SECTORS.commerce; return Object.keys(S.prods).filter(function(p){ return S.prods[p].start; }); }
// Argent de la société : tout mouvement passe par bizCash(montant, catégorie). Invariant : B.cash = Σ B.flow.
// La trésorerie de la société et l'argent perso sont strictement séparés : seuls le salaire, la prime, les dividendes,
// l'apport (capital ou compte courant d'associé) et son remboursement passent de l'un à l'autre.
function bizCash(d,cat,B){ B=B||ST.biz; if (!d) return; d=Math.round(d*100)/100; B.cash=Math.round((B.cash+d)*100)/100; cat=cat||'autre'; B.flow[cat]=Math.round(((B.flow[cat]||0)+d)*100)/100; }
function staffOf(T){ return T.emp+T.com+T.man+T.cad; }
function teamCost(T){ var t=0; ROLE_K.forEach(function(r){ t+=T[r]*ROLES[r].c; }); return t*ST.cpi; } // par mois
function pmOf(B,pos,p){ return SEC(B).prods[p||B.prod].p*SEC(B).pos[pos||B.pos].pm*ST.cpi; }                 // prix de marché (ta ville), euros courants
// Coût unitaire : produit × fournisseur × positionnement ; depuis l'Asie, droits de douane à l'import en plus.
function unitCost(B,sup,pos,p){ var S=SEC(B), P=S.prods[p||B.prod]; return P.c*S.sup[sup].cost*S.pos[pos].mat*(S.sup[sup].lead?1+(P.duty||0):1)*ST.cpi; }
// Remises sur volume : au-delà de 10 fois le minimum de commande, le coût unitaire baisse (−7 % à chaque fois que la quantité est multipliée
// par 2,7), jusqu'à −30 %. Économies d'échelle : la croissance rend plus rentable. TODO : barèmes de remises à vérifier ; valeur du jeu.
function volDisc(B,sup,p,n){ var r=n/(10*moqOf(B,sup,p)); return r>1?Math.max(.7,Math.pow(r,-.07)):1; }
function moqOf(B,sup,p){ return Math.max(10,Math.round(SEC(B).sup[sup].moq*SEC(B).prods[p||B.prod].hk/10)*10); }
function stockN(B,p){ if (p) return B.lines[p]?sum(B.lines[p].lots,function(l){return l.n;}):0; return sum(lineKeys(B),function(k){ return stockN(B,k); }); }
function stockV(B,p){ if (p) return sum(B.lines[p].lots,function(l){return l.n*l.uc;}); return sum(lineKeys(B),function(k){ return stockV(B,k); }); }
function pipeN(B,p){ if (p) return B.lines[p]?sum(B.lines[p].pipe,function(l){return l.n;}):0; return sum(lineKeys(B),function(k){ return pipeN(B,k); }); }
function pipeV(B,p){ if (p) return sum(B.lines[p].pipe,function(l){return l.n*l.uc;}); return sum(lineKeys(B),function(k){ return pipeV(B,k); }); }
function payablesV(B){ return sum(B.payables,function(p){return p.a;}); }
function recvV(B){ return sum(B.recv,function(r){return r.a;}); }
function bankLeft(B){ return B.bank?B.bank.left:0; }
// En crise (krach de l'année), les banques resserrent le crédit : découvert autorisé divisé par deux.
function odLimit(B){ var H=B.hist.slice(-4), E=ST.q>1?ST.ecoY:null, f=E&&E.crash?.5:1; return modF(B,'od')*Math.max(5000*ST.cpi,.15*f*sum(H,function(h){return h.ca;})); }
function isCalc(base){ return base>0?Math.min(base,IS_CAP)*IS_LOW+Math.max(0,base-IS_CAP)*IS_HIGH:0; }
function qpay(L,ra,n){ var r=ra/4; return r?L*r/(1-Math.pow(1+r,-n)):L/n; }
// Conjoncture (§4.1) : le cycle lent partagé avec la Bourse du jeu (le marché actions de l'année).
function conjOf(E){ if (!E) return 1; if (E.crash) return .86; if (E.m<0) return .94; return clamp(1+.25*(E.m-.07),.97,1.05); }
function conjName(E){ return !E?'normale':E.crash?'crise':E.m<0?'ralentissement':E.m>.18?'euphorie':'normale'; }
function knownE(){ return ST.q>1&&ST.ecoY?ST.ecoY:ST.eco; } // ce que le joueur sait : l'an dernier, ou cette année après le T1
// « La France » → « la France » (seule la première lettre change).
function lc(n){ return n.charAt(0).toLowerCase()+n.slice(1); }
function zoneIn(z){ return SECTORS.commerce.zones[z].in; }
function zoneFresh(open){ return {open:!!open,N:0,buzz:0,seo:0,pro:0,cx:1,pw:1,fit:1,fitEst:1,n:0}; }
function notOf(Zs){ return 1+Zs.N+Zs.buzz+Zs.seo; }
function zoneFix(B){ return sum(openZones(B),function(z){ return SEC(B).zones[z].fix||0; }); }
function openZones(B){ return SEC(B).zoneOrder.filter(function(z){ return B.zones[z].open; }); }
// Boutiques : elles couvrent les zones dans l'ordre (ville, puis région, puis France). Renvoie la couverture de chaque zone (0 à 1).
function shopCov(B,n){ var S=SEC(B), left=n===undefined?B.shops:n, c={}; S.zoneOrder.forEach(function(z){ var need=S.zones[z].shops||0; if (!B.zones[z].open||!need){ c[z]=0; return; } var t=Math.min(left,need); c[z]=t/need; left-=t; }); return c; }
function maxShops(B){ return sum(openZones(B),function(z){ return SEC(B).zones[z].shops||0; }); }
function shopMonthly(B){ return (city().rent.t2*SEC(B).shop.rentK+ROLES.emp.c)*ST.cpi; }
// Canaux (§4.6) : accès au marché d'une zone et répartition des ventes entre canaux.
function chanMix(B,d,z,cov){ var C=SEC(B).ch, Zs=B.zones[z], r={site:C.site.r};
  if (d.ch&&d.ch.mp) r.mp=C.mp.r;
  if (d.ch&&d.ch.rev) r.rev=Math.min(.9,C.rev.r*clamp(.6+Zs.pro,0,1.4)*modF(B,'revreach'));
  if (cov[z]>0) r.shop=C.shop.r*cov[z];
  var pr=1, tot=0, f={}, c; for (c in r){ pr*=1-r[c]; tot+=r[c]; } for (c in r) f[c]=r[c]/tot;
  return {A:(1-pr)/C.site.r,f:f}; }

/* ===== MOTEUR : création de l'entreprise ===== */
function bankMax(fp){ return Math.min(BANK_MAX*ST.cpi,BANK_LEV*Math.max(0,fp)); }
// Accueil de chaque produit (tiré en début de partie et à chaque nouveau projet) et ce qu'en dirait une étude de marché.
function drawFits(){ var S=SECTORS.commerce, F={}, E={}; Object.keys(S.prods).forEach(function(p){ F[p]=Math.round(Math.exp((S.prods[p].fsd||S.fit)*gauss())*1000)/1000; E[p]=Math.round(F[p]*Math.exp(S.study.err*gauss())*1000)/1000; }); return {f:F,e:E}; }
function decFresh(B,sup){ var k=ST.cpi, o={}; o[B.prod]=0; return {pos:B.pos,px:1,sup:sup,order:o,promo:{ville:Math.round(1500*k/100)*100},pch:{ville:'reseaux'},ch:{mp:false,rev:false},shops:0,soldes:0,team:{emp:0,com:0,man:0,cad:0},time:{c:40,p:40,g:20},pay:0}; }
function addLine(B,p){ B.lines[p]={lots:[],pipe:[],fit:ST.fits.f[p],fitEst:B.studied[p]||1,since:qi(),n:0,known:false}; if (B.dec) B.dec.order[p]=0; }
// Stock de lancement conseillé : ce qui couvre la demande estimée jusqu'à la première livraison, au moins le minimum de commande.
function launchStock(B,sup,p){ p=p||B.prod; var S=SEC(B), D=forecastQ(B,B.dec||decFresh(B,sup),1,true).Dp[p], lead=S.sup[sup].lead;
  return Math.max(moqOf(B,sup,p),Math.round(D*(1+lead)*1.05/10)*10); }
function canCreate(){ return !ST.over&&!ST.biz&&(ST.prof===''||ST.prof==='chomage'||ST.prof==='salarie')&&ST.age<58; }
// o = {name, prod, pos, sup, put (ton épargne), honor (prêt d'honneur), bank (prêt bancaire), study (étude de marché)}
function createBiz(o){ if (!canCreate()) return null; var S=SECTORS.commerce, k=ST.cpi; o=o||{};
  var prod=S.prods[o.prod]&&S.prods[o.prod].start?o.prod:'cafe', pos=S.pos[o.pos]?o.pos:'milieu', sup=S.sup[o.sup]?o.sup:'eu';
  var put=Math.floor(clamp(o.put===undefined?ST.cash:o.put,0,Math.max(0,ST.cash))), honor=Math.round(clamp(o.honor||0,0,HONOR_MAX*k));
  if (put+honor<1000*k) return null;
  var bank=Math.round(clamp(o.bank||0,0,bankMax(put+honor)));
  if (ST.flags.bizN||!ST.fits) ST.fits=drawFits();  // un nouveau projet : un nouveau marché à découvrir
  if (ST.prof==='salarie') ST.job=null;
  if (honor){ cash(honor,'honneur'); ST.debts.push({k:'honneur',t:'Prêt d’honneur (à 0 %)',left:honor,mens:Math.round(honor/HONOR_N*100)/100,rate:0}); }
  cash(-(put+honor),'apport');
  var B={sector:'commerce',name:String(o.name||BIZN[ST.seed%BIZN.length]).slice(0,28),prod:prod,pos:pos,born:ST.year,bornQ:qi(),cash:0,flow:{},share:1,capIn:put+honor,cca:0,
    zones:{},lines:{},ch:{mp:false,rev:false},shops:0,recv:[],payables:[],bank:null,team:{emp:0,com:0,man:0,cad:0},
    hist:[],years:[],amort:[],lossCarry:0,ran:0,divs:0,mk:STARTS[ST.start].mk||0,dead:false,last:null,threat:null,studied:{},adj:null};
  S.zoneOrder.forEach(function(z){ B.zones[z]=zoneFresh(z==='ville'); });
  bizCash(put+honor,'apport',B);
  if (bank){ bizCash(bank,'emprunt',B); B.bank={left:bank,rate:BANK_RATE,pmt:Math.round(qpay(bank,BANK_RATE,BANK_NQ)*100)/100}; }
  bizCash(-S.launch*k,'lancement',B);
  // Étude de marché (payée par la société avant l'ouverture) : l'accueil de chaque produit de départ, à ±7 % près.
  if (o.study){ bizCash(-S.study.cost*k,'etude',B); startProds().forEach(function(p){ B.studied[p]=ST.fits.e[p]; }); }
  var pay=r10(Math.min(1000*k,Math.max(0,(put+honor)/6)));
  B.dec=decFresh(B,sup); B.dec.pay=pay; addLine(B,prod);
  ST.biz=B; ST.prof='chef'; ST.cho=null; B.pay=pay;
  // Commande de lancement : passée avant l'ouverture, elle est en stock au premier trimestre quel que soit le fournisseur.
  var o0=Math.round(clamp(o.stock===undefined?launchStock(B,sup):o.stock,0,4*zoneMkt(B,'ville',pos,prod))), uc0=unitCost(B,sup,pos,prod);
  if (o0>0){ B.lines[prod].lots.push({n:o0,uc:uc0,q:S.sup[sup].q*S.pos[pos].qx,age:0}); bizCash(-o0*uc0,'achats',B); }
  B.dec.order[prod]=suggestOrder(B,B.dec,prod);
  B.pay=B.dec.pay=r10(Math.max(pay,Math.min(2500*k,payNeeded())));
  ST.flags.bizN=(ST.flags.bizN||0)+1; (ST.achQ=ST.achQ||[]).push('boss');
  logL('Création de '+B.name+' ('+S.prods[prod].n.toLowerCase()+')'+(o.study?' · étude de marché':'')+(bank?' · prêt bancaire de '+eur(bank):'')+(honor?' · prêt d’honneur de '+eur(honor):''));
  return B; }

/* ===== MOTEUR : entreprise, le trimestre ===== */
// Demande d'une zone et d'un produit (§4.1) : Marché × Saison × Conjoncture × Part de marché × Accès des canaux ;
// Part = Attractivité / (Attractivité + Concurrence) ; Attractivité = (Prix / Prix des concurrents)^(−ε) × (Qualité / attendue)^α
// × (1 + Notoriété) × Adéquation × effet commercial × accueil du produit × vitrine des boutiques.
function attrParts(B,d,z,Qrel,fit,cov,zf,tr){ var S=SEC(B), Ps=S.pos[d.pos], Z=S.zones[z], Zs=B.zones[z], T=B.team, n=staffOf(T);
  var com=1+.25*(d.time.c/100)/(1+n/4)+.1*Math.sqrt(T.com);
  return {price:Math.pow(d.px/Zs.pw,-Ps.eps),qual:Math.pow(Math.max(.2,Qrel),Ps.alpha),not:Math.pow(1+(notOf(Zs)-1)*(tr===undefined?1:tr),Ps.nw||1),adq:Z.adq[d.pos],com:com,fit:Math.pow(fit,Ps.fw||1)*(zf===undefined?1:zf),vit:1+S.shop.vit*(cov[z]||0)}; }
function attOf(a){ return a.price*a.qual*a.not*a.adq*a.com*a.fit*a.vit; }
function shareOf(a,c){ return a/(a+c); }
function stockQ(B,p,sup){ var L=B.lines[p], n=stockN(B,p), S=SEC(B); if (!n) return S.sup[sup||'eu'].q*S.pos[B.pos].qx; return sum(L.lots,function(l){return l.n*l.q;})/n; }
// Capacité en « unités de café » par trimestre : un produit en demande 1 / hk.
function capacityOf(B,d){ var S=SEC(B), T=B.team, n=staffOf(T), over=Math.max(0,n-8*(1+T.man)), f=1/(1+.05*over); if (n>25&&!T.cad) f/=1+.03*(n-25);
  return Math.round((S.capF*d.time.p/100+S.capEmp*T.emp*f)*((S.pos[d.pos||B.pos]||{}).hk||1)); }
function zoneMkt(B,z,pos,p){ var S=SEC(B), P=S.prods[p||B.prod]; return P.mkt*S.zones[z].size*S.pos[pos].vol*((P.pv&&P.pv[pos])||1); } // unités par trimestre, hors saison
// Retire n unités du stock d'un produit, les plus anciennes d'abord ; renvoie leur coût.
function takeStock(B,p,n){ var c=0, L=B.lines[p].lots; while (n>1e-9&&L.length){ var l=L[0], t=Math.min(n,l.n); c+=t*l.uc; l.n-=t; n-=t; if (l.n<1e-9) L.shift(); } return c; }
// Cœur du trimestre. Ne tire aucun hasard : les aléas arrivent dans X (noise par zone, late, conj, fit par produit).
// Sert au jeu et au prévisionnel (sur une copie).
function runQuarter(B,d,X){ var S=SEC(B), k=ST.cpi, q=ST.q, iq=qi(), R={y:ST.year,q:q,why:[],al:[]}, keys=lineKeys(B), RV=S.rival;
  R.cash0=B.cash; R.bfr0=bfrOf(B);
  // 0. positionnement : en changer brouille ton image
  if (d.pos!==B.pos){ S.zoneOrder.forEach(function(z){ var Zs=B.zones[z]; Zs.N*=.7; Zs.buzz*=.7; Zs.seo*=.7; }); R.why.push({k:'v',t:'Tu passes en '+S.pos[d.pos].n.toLowerCase()+' : ton image se brouille, −30 % de notoriété partout.'}); B.pos=d.pos; }
  var Ps=S.pos[B.pos];
  // 1. équipe (recruter : 1 mois de salaire ; se séparer : 2 mois) et boutiques (agencement amorti ; fermer : 3 mois de loyer)
  var hire=0; ROLE_K.forEach(function(r){ var dn=d.team[r]-B.team[r]; if (dn>0) hire+=dn*ROLES[r].c*k; if (dn<0) hire+=-dn*ROLES[r].c*k*2; B.team[r]=d.team[r]; });
  var dS=d.shops-B.shops; if (dS>0){ var fo=dS*S.shop.fitout*k; bizCash(-fo,'boutiques',B); B.amort.push({a:fo/S.shop.amortQ,n:S.shop.amortQ}); R.shopIn=fo; } if (dS<0) hire+=-dS*city().rent.t2*S.shop.rentK*k*3;
  if (hire) bizCash(-hire,'recrutement',B);
  B.shops=d.shops; B.ch={mp:!!d.ch.mp,rev:!!d.ch.rev}; B.pay=d.pay;
  // 2. découvert du trimestre précédent : agios
  var odInt=B.cash<0?-B.cash*OD_RATE/4:0;
  // 3. concurrents : l'entrant annoncé arrive ; guerre des prix si tu casses les tiens
  S.zoneOrder.forEach(function(z){ var Zs=B.zones[z]; Zs.cx=Math.round((1+(Zs.cx-1)*(1-RV.relax))*1000)/1000; });
  if (B.threat&&B.threat.at<=iq){ var tz=B.threat.z; B.zones[tz].cx=Math.min(RV.max,Math.round(B.zones[tz].cx*RV.hit*1000)/1000); R.entrant=tz; B.threat=null; }
  R.war=[]; openZones(B).forEach(function(z){ var Zs=B.zones[z], p0=Zs.pw; var tg=d.px<1-RV.gap?Math.max(RV.floor,1-RV.match*(1-d.px)):1; Zs.pw=tg<Zs.pw?Zs.pw+RV.follow*(tg-Zs.pw):Math.min(1,Zs.pw+RV.back*(tg-Zs.pw)); Zs.pw=Math.round(Zs.pw*1000)/1000; if (Zs.pw<p0-.004) R.war.push(z); });
  // 4. clients et fournisseurs : ce qui est dû ce trimestre, livraisons attendues, nouvelles commandes
  var due=0; B.payables=B.payables.filter(function(p){ if (p.at<=iq){ due+=p.a; return false; } return true; }); if (due) bizCash(-due,'fournisseurs',B);
  var rin=0; B.recv=B.recv.filter(function(r){ if (r.at<=iq){ rin+=r.a; return false; } return true; }); if (rin) bizCash(rin,'clients',B); R.rin=rin;
  R.arrived=0; R.ordered=0; R.orderAmt=0; R.late=!!X.late;
  keys.forEach(function(p){ var L=B.lines[p]; L.pipe=L.pipe.filter(function(l){ if (l.at<=iq){ L.lots.push({n:l.n,uc:l.uc,q:l.q,age:0}); R.arrived+=l.n; return false; } return true; }); });
  var sp=S.sup[d.sup], lead=sp.lead+(X.late?1:0); R.lead=lead;
  keys.forEach(function(p){ var n=(d.order&&d.order[p])||0; if (n<=0) return; var L=B.lines[p], uc=unitCost(B,d.sup,B.pos,p)*volDisc(B,d.sup,p,n)*modF(B,'cost'), lq=sp.q*Ps.qx, amt=n*uc;
    // Retard : chez un fournisseur qui livre dans le trimestre, la moitié de la commande glisse au trimestre suivant ; d'Asie, tout glisse.
    if (sp.lead===0){ var now=X.late?Math.round(n/2):n; L.lots.push({n:now,uc:uc,q:lq,age:0}); R.arrived+=now; if (n>now) L.pipe.push({n:n-now,uc:uc,q:lq,at:iq+1}); }
    else L.pipe.push({n:n,uc:uc,q:lq,at:iq+lead});
    var f0=sp.pay===0?1:Math.max(0,1-sp.pay/90); bizCash(-amt*f0,'achats',B); if (f0<1) B.payables.push({a:Math.round(amt*(1-f0)*100)/100,at:iq+1});
    R.ordered+=n; R.orderAmt+=amt; });
  // 5. demande par produit, par zone et par canal
  var cov=shopCov(B), mix={}, F={}, Dp={}, Q={}, D=0;
  openZones(B).forEach(function(z){ mix[z]=chanMix(B,d,z,cov); });
  var dMod=modF(B,'dem'); keys.forEach(function(p){ var Qp=stockQ(B,p,d.sup)/Ps.qx*modF(B,'qual'); Q[p]=Qp; Dp[p]=0; F[p]={};
    for (var z in mix){ var Z=S.zones[z], a=attrParts(B,d,z,Qp,X.fit[p]||1,cov,X.zf?X.zf[z]:B.zones[z].fitEst,p===B.prod?1:S.stretch), att=attOf(a), c=Z.comp*B.zones[z].cx;
      var M=zoneMkt(B,z,B.pos,p)*S.season[q-1]*Math.pow(X.conj,Ps.cy), sh=shareOf(att,c), dz=M*sh*mix[z].A*(X.noise[z]||1)*dMod;
      F[p][z]={a:a,att:att,c:c,sh:sh,M:M,dz:dz}; Dp[p]+=dz; } D+=Dp[p]; });
  // 6. capacité et ventes : l'équipe prépare ce qui est demandé et en stock, au prorata si elle sature
  var cap=Math.round(capacityOf(B,d)*modF(B,'cap')), W=0, av={}; keys.forEach(function(p){ av[p]=Math.min(Dp[p],stockN(B,p)); W+=av[p]/S.prods[p].hk; });
  var scl=W>cap?cap/Math.max(1e-9,W):1, sold={}, soldT=0, workS=0, lostStock=0, lostCap=0, lostStockE=0, lostCapE=0, Lp={};
  keys.forEach(function(p){ var px=pmOf(B,B.pos,p)*d.px; sold[p]=av[p]*scl; soldT+=sold[p]; workS+=sold[p]/S.prods[p].hk;
    var ls=Math.max(0,Dp[p]-stockN(B,p)), lc=av[p]-sold[p]; lostStock+=ls; lostCap+=lc; lostStockE+=ls*px; lostCapE+=lc*px; Lp[p]={ls:ls,lc:lc}; });
  var ca=0, cogs=0, trans=0, duty=0, retE=0, comm=0, deferred=0, caZ={}, caC={}, retW=0;
  keys.forEach(function(p){ var P=S.prods[p], s=sold[p]; if (s<=0) return; var retRate=clamp(S.ret.base+S.ret.slope*Math.max(0,1-Q[p]),S.ret.base,S.ret.max); retW+=retRate*s;
    cogs+=takeStock(B,p,s);
    for (var z in F[p]){ var o=F[p][z], sz=Dp[p]>0?s*o.dz/Dp[p]:0, Z=S.zones[z], pz=pmOf(B,B.pos,p)*Z.pm*d.px*modF(B,'px'), mz=mix[z];
      for (var c in mz.f){ var n=sz*mz.f[c], C=S.ch[c], gross=n*pz*Z.vat, rv=gross*(1-retRate), cm=rv*(1-(1-(C.take||0))*(c==='rev'?modF(B,'revtake'):1)), nt=rv-cm;
        ca+=nt; retE+=gross*retRate; comm+=cm; caZ[z]=(caZ[z]||0)+nt; caC[c]=(caC[c]||0)+nt;
        trans+=n*P.p*Ps.pm*k*Z.trans*(C.transF||1); duty+=n*pz*Z.duty; if (C.pay) deferred+=nt*Math.min(1,C.pay/90); } } });
  // 7. soldes (T1 et T3) : on écoule le stock en trop à prix cassé
  var sol={n:0,ca:0};
  if (S.soldes[q-1]&&d.soldes>0){ var rr=d.soldes, spare=Math.max(0,cap-workS);
    keys.forEach(function(p){ var P=S.prods[p], st=stockN(B,p); if (st<=0) return; var sn=Math.floor(Math.max(0,Math.min(st,Dp[p]*1.8*rr,spare*P.hk*(D>0?Dp[p]/D:1)+Dp[p]*.5))); if (sn<=0) return;
      cogs+=takeStock(B,p,sn); var sc=sn*pmOf(B,B.pos,p)*d.px*(1-rr)*(1-S.ret.base); sol.n+=sn; sol.ca+=sc; ca+=sc; caZ.ville=(caZ.ville||0)+sc; caC.site=(caC.site||0)+sc; trans+=sn*P.p*Ps.pm*k*S.zones.ville.trans; workS+=sn/P.hk; });
    if (sol.n&&B.pos==='premium') S.zoneOrder.forEach(function(z){ B.zones[z].N*=1-rr*.3; }); }
  // 8. démarque et décote du stock dormant
  var dem=0, dep=0; keys.forEach(function(p){ var shr=stockN(B,p)*S.shrink*clamp(1-d.time.g/40,.1,1.2); if (shr>0) dem+=takeStock(B,p,shr);
    B.lines[p].lots.forEach(function(l){ l.age++; if (l.age>=S.decote.age&&!l.dep){ dep+=l.n*l.uc*S.decote.f; l.uc*=1-S.decote.f; l.dep=1; } }); });
  // 9. charges
  var n=staffOf(B.team), pep=iqOf(B)<S.pep.q?S.pep.f:1, rent=city().rent.t2*k*S.rentK*(1+S.rentStaff*n)*3*pep;
  var frais=(S.frais+S.lineCost*(keys.length-1)+(B.ch.mp?S.ch.mp.sub:0)+zoneFix(B))*k*3, staffC=teamCost(B.team)*3, shopC=B.shops*shopMonthly(B)*3, dir=B.pay*dirCost(B)*3;
  var promo=0; openZones(B).forEach(function(z){ promo+=d.promo[z]||0; });
  var bankInt=0, bankPr=0; if (B.bank&&B.bank.left>0){ bankInt=B.bank.left*B.bank.rate/4; bankPr=Math.min(B.bank.left,B.bank.pmt-bankInt); B.bank.left=Math.max(0,Math.round((B.bank.left-bankPr)*100)/100); if (!B.bank.left) B.bank=null; }
  var amort=0; B.amort.forEach(function(a){ if (a.n>0){ amort+=a.a; a.n--; } }); B.amort=B.amort.filter(function(a){return a.n>0;});
  var adj=B.adj||{c:0,l:0}; B.adj=null;  // lancements de produits (déjà payés) et pertes de déstockage depuis le trimestre dernier
  bizCash(ca-deferred,'ventes',B); if (deferred>.005) B.recv.push({a:Math.round(deferred*100)/100,at:iq+1});
  bizCash(-trans,'transport',B); bizCash(-duty,'douane',B); bizCash(-rent,'loyer',B); bizCash(-frais,'frais',B); bizCash(-staffC,'salaires',B); bizCash(-shopC,'boutiques',B); bizCash(-dir,'dirigeant',B);
  bizCash(-promo,'promotion',B); bizCash(-(bankInt+odInt),'interets',B); bizCash(-bankPr,'emprunt',B);
  var mb=ca-cogs-trans-duty-dem, ebe=mb-rent-frais-staffC-shopC-dir-promo-hire-adj.c, res=ebe-amort-dep-bankInt-odInt-adj.l;
  // 10. notoriété (§4.3) : chaque canal de promotion nourrit un « stock » différent, en racine carrée ; bouche-à-oreille ; ruptures et attente l'abîment
  var NN=S.N, mk=(iqOf(B)<4)?1+B.mk:1, Nb={}, Fz={}, Qa=soldT>0?sum(keys,function(p){return Q[p]*sold[p];})/soldT:1;
  S.zoneOrder.forEach(function(z){ var Zs=B.zones[z]; Nb[z]=notOf(Zs)-1; if (!Zs.open) return;
    var Meur=zoneMkt(B,'ville',B.pos,B.prod)*pmOf(B,B.pos,B.prod)*S.zones[z].pm*Math.pow(S.zones[z].size,S.N.reach), pr=d.promo[z]||0, ch=S.promo[d.pch[z]]||S.promo.reseaux, up=ch.k*Math.sqrt(pr/Math.max(1,Meur))*mk;
    var dz=0, shz=0; keys.forEach(function(p){ var o=F[p][z]; if (o){ dz+=o.dz; shz+=o.dz*o.sh; } }); shz=dz>0?shz/dz:0;
    var wom=NN.wom*shz*Math.min(1.3,Qa)*(D>0?soldT/D:1), pen=(D>0?.25*lostStock/D:0)+(D>0?.1*lostCap/D:0), w=NN.wear, to=ch.to;
    Zs.N=clamp(Zs.N*(1-w.N)+up*(to.N||0)+wom-pen,0,NN.max); Zs.buzz=clamp(Zs.buzz*(1-w.buzz)+up*(to.buzz||0),0,NN.max);
    Zs.seo=clamp(Zs.seo*(1-w.seo)+up*(to.seo||0),0,NN.max); Zs.pro=clamp(Zs.pro*(1-w.pro)+up*(to.pro||0),0,1);
    Fz[z]={up:up,wom:wom,sh:shz,ch:d.pch[z]}; });
  // 11. ce qu'on garde
  R.ca=ca; R.cogs=cogs; R.trans=trans; R.duty=duty; R.comm=comm; R.ret=retE; R.dem=dem; R.dep=dep; R.mb=mb; R.rent=rent; R.pep=pep<1; R.frais=frais; R.staff=staffC; R.shopC=shopC; R.dir=dir; R.hire=hire; R.promo=promo;
  R.adj=adj; R.ebe=ebe; R.amort=amort; R.int=bankInt+odInt; R.bankPr=bankPr; R.res=res; R.cash1=B.cash; R.D=D; R.Dp=Dp; R.sold=soldT; R.soldP=sold; R.Lp=Lp; R.cap=cap; R.util=cap?Math.min(1,workS/cap):0;
  R.lostStock=lostStock; R.lostCap=lostCap; R.lostStockE=lostStockE; R.lostCapE=lostCapE; R.retRate=soldT>0?retW/soldT:0; R.sol=sol; R.F=F; R.Fz=Fz; R.Q=Q; R.conj=X.conj; R.Nb=Nb; R.caZ=caZ; R.caC=caC; R.deferred=deferred; R.bfr1=bfrOf(B); R.stockEnd=stockN(B);
  var rD={}; keys.forEach(function(p){ rD[p]=Math.round(Dp[p]); });
  // Le produit phare est celui qui fait le plus de chiffre d'affaires : c'est pour lui que la marque est connue (stretch).
  if (keys.length>1){ var bp=B.prod, bv=-1; keys.forEach(function(p){ var v=sold[p]*pmOf(B,B.pos,p); if (v>bv+1e-6){ bv=v; bp=p; } }); if (bv>0) B.prod=bp; }
  B.hist.push({y:ST.year,q:q,i:iq,ca:Math.round(ca),mb:Math.round(mb),ebe:Math.round(ebe),res:Math.round(res),cash:Math.round(B.cash),D:Math.round(D),Dp:rD,sold:Math.round(soldT+sol.n),dir:Math.round(dir),
    N:Math.round(avgN(B)*100)/100,util:Math.round(R.util*100)/100,rev:Math.round(caC.rev||0)});
  if (B.hist.length>120) B.hist.splice(0,B.hist.length-120);
  R.mods=(B.mods||[]).map(function(m){ return m.lab; }).filter(function(l,i,a){ return a.indexOf(l)===i; });
  if (B.mods&&B.mods.length){ B.mods.forEach(function(m){ m.n--; }); B.mods=B.mods.filter(function(m){ return m.n>0; }); }
  explain(B,d,R,X);
  B.last=slim(R);
  return R; }
function iqOf(B){ return qi()-B.bornQ; }
function avgN(B){ var t=0,w=0; SEC(B).zoneOrder.forEach(function(z){ if (B.zones[z].open){ var m=SEC(B).zones[z].size; t+=(notOf(B.zones[z])-1)*m; w+=m; } }); return w?t/w:0; }
// BFR (§4.4) : stock + clients − fournisseurs. Les particuliers paient comptant ; les revendeurs à 60 jours.
function bfrOf(B){ return stockV(B)+pipeV(B)+recvV(B)-payablesV(B); }
function slim(R){ var sh={}, cz={}; for (var z in R.Fz) sh[z]=Math.round(R.Fz[z].sh*1000)/1000; for (var z2 in R.caZ) cz[z2]=Math.round(R.caZ[z2]);
  return {y:R.y,q:R.q,ca:Math.round(R.ca),mb:Math.round(R.mb),ebe:Math.round(R.ebe),res:Math.round(R.res),D:Math.round(R.D),sold:Math.round(R.sold),cap:R.cap,util:R.util,
  lostStock:Math.round(R.lostStock),lostCap:Math.round(R.lostCap),lostStockE:Math.round(R.lostStockE),lostCapE:Math.round(R.lostCapE),stockEnd:Math.round(R.stockEnd),sh:sh,caZ:cz,war:R.war,why:R.why,fitEff:R.fitEff}; }

/* ===== MOTEUR : « Pourquoi ? » (§3.1, §6) ===== */
// Décompose les écarts en français. Chaque effet de demande compare la part de marché avec et sans ce facteur.
function explain(B,d,R,X){ var S=SEC(B), W=R.why, k=ST.cpi, Dn=Math.max(1e-9,R.D);
  function effP(f,only){ var t=0, dn=0; for (var p in R.F){ if (only&&p!==only) continue; for (var z in R.F[p]){ var o=R.F[p][z], a0=o.att/f(o.a); t+=o.dz*(1-shareOf(a0,o.c)/o.sh); dn+=o.dz; } } return t/Math.max(1e-9,only?dn:Dn); }
  function pc2(x){ return (x>=0?'+':'−')+Math.round(Math.abs(x)*100)+' %'; }
  function nm(p){ return S.prods[p].n.toLowerCase(); }
  var keys=lineKeys(B), multi=keys.length>1; R.fitEff={};
  if (R.mods&&R.mods.length) W.push({k:'v',t:'Événements en cours : '+R.mods.join(', ')+'.'});
  if (R.D>0){
    var ep=effP(function(a){return a.price;}), gap=d.px-1;
    if (Math.abs(gap)>=.02) W.push({k:'v',t:'Ton prix est '+Math.round(Math.abs(gap)*100)+' % '+(gap>0?'au-dessus':'au-dessous')+' du marché : '+pc2(ep)+' de demande.',v:ep});
    var en=effP(function(a){return a.not;}); if (en>.005) W.push({k:'v',t:'Ta notoriété (moyenne '+String(Math.round(avgN(B)*100)/100).replace('.',',')+') t’apporte '+pc2(en)+' de demande.',v:en});
    var eq=effP(function(a){return a.qual;}); if (Math.abs(eq)>.01) W.push({k:'v',t:(eq<0?'Ta qualité est sous ce qu’attendent tes clients ':'Ta qualité dépasse ce qu’attendent tes clients ')+'('+S.pos[B.pos].n.toLowerCase()+') : '+pc2(eq)+' de demande.',v:eq});
    var ec=effP(function(a){return a.com;}); if (ec>.01) W.push({k:'v',t:'Ton temps commercial'+(B.team.com?' et tes commerciaux':'')+' : '+pc2(ec)+' de demande.',v:ec});
    var ev=effP(function(a){return a.vit;}); if (ev>.01) W.push({k:'v',t:'La vitrine de tes boutiques : '+pc2(ev)+' de demande.',v:ev});
    var sz=S.season[R.q-1]-1; if (Math.abs(sz)>.01) W.push({k:'v',t:(R.q===4?'Les fêtes de fin d’année : ':R.q===3?'Le creux de l’été : ':'La saison : ')+pc2(sz)+' de demande.',v:sz});
    var cj=Math.pow(X.conj,S.pos[B.pos].cy)-1; if (Math.abs(cj)>.01) W.push({k:'v',t:'La conjoncture ('+conjName(ST.ecoY)+')'+(B.pos==='entree'&&cj>0?', les clients descendent en gamme':B.pos==='premium'?', le premium y est très sensible':'')+' : '+pc2(cj)+' de demande.',v:cj});
    // L'accueil du produit : caché les deux premiers trimestres, puis affiché en clair (§ retour de Flo du 14 novembre 2026).
    keys.forEach(function(p){ var L=B.lines[p], fe=effP(function(a){return a.fit;},p); R.fitEff[p]=fe;
      if (L.known||L.n>=1){ if (Math.abs(fe)>=.02) W.push({k:'v',t:'Ton produit ('+nm(p)+') '+(fe<0?'plaît moins que prévu':'plaît plus que prévu')+' : '+pc2(fe)+' de demande.'+(fe<-.12?' Change de produit, de positionnement, ou lance-en un autre.':''),v:fe,al:fe<-.12?'accueil':undefined}); }
      else if (!B.studied[p]) W.push({k:'v',t:'L’accueil de ton produit ('+nm(p)+') est encore incertain : tu le connaîtras après deux trimestres de ventes.'}); });
    openZones(B).forEach(function(z){ var Zs=B.zones[z]; if (Zs.n>=1&&Math.abs(Zs.fit-1)>=.03&&SEC(B).zones[z].fit){ var fz=0, dz=0; for (var p in R.F){ var o=R.F[p][z]; if (o){ fz+=o.dz*(1-shareOf(o.att/Zs.fit,o.c)/o.sh); dz+=o.dz; } } if (dz>0) W.push({k:'v',t:'L’accueil de ta marque '+zoneIn(z)+' : '+pc2(fz/dz)+' de demande dans cette zone.',v:fz/dz}); } });
    var nz=0; for (var p in R.F) for (var z in R.F[p]) nz+=R.F[p][z].dz/(X.noise[z]||1); var al=R.D/Math.max(1e-9,nz)-1; if (Math.abs(al)>.03) W.push({k:'v',t:'Le hasard du trimestre : '+pc2(al)+' de demande.',v:al});
    var ca=R.ca-R.sol.ca; if (ca>0&&Object.keys(R.caZ).length>1) W.push({k:'v',t:'Tes ventes par zone : '+Object.keys(R.caZ).map(function(z){ return lc(S.zones[z].n)+' '+Math.round(R.caZ[z]/R.ca*100)+' %'; }).join(', ')+'.'});
    if (ca>0&&Object.keys(R.caC).length>1) W.push({k:'v',t:'Tes ventes par canal : '+Object.keys(R.caC).map(function(c){ return S.ch[c].n.toLowerCase()+' '+Math.round(R.caC[c]/R.ca*100)+' %'; }).join(', ')+'.'});
  }
  if (R.entrant) W.push({k:'v',t:'Un nouveau concurrent est arrivé '+zoneIn(R.entrant)+' : la concurrence y est '+pc2(B.zones[R.entrant].cx-1)+' plus forte.',al:'entrant'});
  R.war.forEach(function(z){ W.push({k:'v',t:'Guerre des prix '+zoneIn(z)+' : tes concurrents suivent ta baisse, leurs prix sont à '+pc2(B.zones[z].pw-1)+'. Ton avantage fond.',al:'guerre'}); });
  for (var z2 in R.Fz){ var o2=R.Fz[z2]; if (o2.up>.01) W.push({k:'v',t:'Ta promotion '+zoneIn(z2)+' ('+S.promo[o2.ch].n.toLowerCase()+', '+eur(d.promo[z2])+') : '+pc2(o2.up)+' d’attractivité, '+(o2.ch==='influence'||o2.ch==='reseaux'?'qui s’use vite':o2.ch==='seo'?'qui dure des années':'durable')+' (effet en racine carrée : doubler le budget ne double pas l’effet).',v:o2.up}); }
  if (R.lostStock>.5) W.push({k:'v',t:'Rupture de stock : '+eur(R.lostStockE)+' de ventes perdues'+(multi?'':' ('+Math.round(R.lostStock)+' '+PROD(B).us+')')+'. Ton image en prend un coup.',v:-R.lostStockE,al:'rupture'});
  if (R.lostCap>.5) W.push({k:'v',t:'Ton équipe est saturée : '+eur(R.lostCapE)+' de ventes perdues. Embauche ou prends plus de temps sur la production.',v:-R.lostCapE,al:'capacite'});
  else if (R.cap>0&&R.util<.55&&R.sold>0) W.push({k:'v',t:'Ton équipe est occupée à '+Math.round(R.util*100)+' % : des salaires qui tournent à vide.',al:'vide'});
  if (R.sol.n) W.push({k:'v',t:'Soldes à −'+Math.round(d.soldes*100)+' % : '+Math.round(R.sol.n)+' unités écoulées pour '+eur(R.sol.ca)+'.',v:R.sol.ca});
  if (R.ret>1) W.push({k:'m',t:'Retours et réclamations ('+Math.round(R.retRate*100)+' % des ventes) : −'+eur(R.ret).replace('−','')+'.',v:-R.ret});
  if (R.comm>1) W.push({k:'m',t:'Ce que gardent tes canaux (commissions des places de marché, marge des revendeurs) : −'+eur(R.comm).replace('−','')+'.',v:-R.comm});
  if (R.ca>0) W.push({k:'m',t:'Marge brute de '+Math.round(R.mb/R.ca*100)+' % : coût des produits vendus '+eur(R.cogs)+', transport '+eur(R.trans)+(R.duty>1?', droits de douane '+eur(R.duty):'')+'.',v:R.mb});
  if (R.dem>1) W.push({k:'m',t:'Démarque (casse, vol, erreurs) : −'+eur(R.dem).replace('−','')+'. Plus de temps de gestion la réduit.',v:-R.dem});
  if (R.dep>1) W.push({k:'m',t:'Stock dormant depuis un an : décoté de moitié, −'+eur(R.dep).replace('−','')+'. Pense aux soldes.',v:-R.dep,al:'dormant'});
  var fx=R.rent+R.frais+R.staff+R.shopC+R.dir+R.hire; W.push({k:'m',t:'Charges fixes : '+eur(fx)+' (local '+eur(R.rent)+(R.pep?' à demi-tarif en pépinière la 1re année':'')+', ta rémunération '+eur(R.dir)+(R.staff?', équipe '+eur(R.staff):'')+(R.shopC?', boutiques '+eur(R.shopC):'')+(R.hire?', recrutements, départs et fermetures '+eur(R.hire):'')+', assurance, comptable et outils '+eur(R.frais)+').',v:-fx});
  if (R.promo) W.push({k:'m',t:'Promotion : −'+eur(R.promo).replace('−','')+'.',v:-R.promo});
  if (R.adj.c>1) W.push({k:'m',t:'Lancement de produit et étude de marché : −'+eur(R.adj.c).replace('−','')+'.',v:-R.adj.c});
  if (R.adj.l>1) W.push({k:'m',t:'Stock d’un produit arrêté, vendu à un soldeur à moitié prix : −'+eur(R.adj.l).replace('−','')+'.',v:-R.adj.l});
  if (R.int>1) W.push({k:'m',t:'Intérêts du prêt et du découvert : −'+eur(R.int).replace('−','')+'.',v:-R.int});
  var dc=R.cash1-R.cash0; W.push({k:'t',t:'Résultat du trimestre : '+sgn(R.res)+'.',v:R.res});
  var dB=R.bfr1-R.bfr0; if (Math.abs(dB)>1) W.push({k:'t',t:dB>0?'Ton activité immobilise '+eur(dB)+' de plus (stock pas encore vendu'+(R.deferred>1?', revendeurs pas encore payés':'')+', moins les fournisseurs pas encore payés).':'Ton BFR a fondu : '+eur(-dB)+' reviennent en trésorerie.',v:-dB});
  if (R.deferred>1) W.push({k:'t',t:'Tes revendeurs paient à 60 jours : '+eur(R.deferred)+' de ce trimestre arriveront au prochain.',v:-R.deferred});
  if (R.dep+R.amort+R.dem>1) W.push({k:'t',t:'Décote, démarque et amortissements : '+eur(R.dep+R.amort+R.dem)+' de charges sans sortie d’argent ce trimestre.',v:R.dep+R.amort+R.dem});
  if (R.bankPr>1) W.push({k:'t',t:'Remboursement du prêt : −'+eur(R.bankPr).replace('−','')+'.',v:-R.bankPr});
  if (R.late) W.push({k:'t',t:R.lead>1?'Ta commande d’Asie est en retard : elle arrivera un trimestre plus tard que prévu.':'Ta commande est en retard : la moitié arrivera le trimestre prochain.',al:'retard'});
  var other=dc-(R.res-dB+R.dep+R.amort+R.dem-R.bankPr+R.adj.c+R.adj.l); if (Math.abs(other)>2) W.push({k:'t',t:'Autres mouvements (ouverture de zone, agencement de boutique, lancement, emprunt, apport) : '+sgn(other)+'.',v:other});
  W.push({k:'t',t:'Trésorerie : '+eur(R.cash0)+' → '+eur(R.cash1)+'.',v:dc}); }

/* ===== MOTEUR : entreprise, décisions et prévisionnel ===== */
function cloneDec(d){ return JSON.parse(JSON.stringify(d)); }
// Décisions valides : bornes, minimum de commande par produit, soldes seulement en janvier et en juillet, presse locale seulement en ville et en région.
function cleanDec(B,d){ var S=SEC(B), o=cloneDec(d||B.dec), k=ST.cpi;
  if (!S.pos[o.pos]) o.pos=B.pos; if (!S.sup[o.sup]) o.sup='eu';
  o.px=clamp(Math.round((+o.px||1)*100)/100,.6,1.5);
  var ord=typeof o.order==='object'&&o.order?o.order:{}; if (typeof o.order==='number') ord[B.prod]=o.order; o.order={};
  lineKeys(B).forEach(function(p){ var mq=moqOf(B,o.sup,p), mx=Math.round(4*sum(openZones(B),function(z){return zoneMkt(B,z,o.pos,p)*1.3;})), n=Math.round(+ord[p]||0); if (n>0&&n<mq) n=mq; o.order[p]=clamp(n,0,Math.max(mq,mx)); });
  o.promo=o.promo||{}; o.pch=o.pch||{}; S.zoneOrder.forEach(function(z){ var op=B.zones[z].open; o.promo[z]=op?clamp(Math.round(+o.promo[z]||0),0,5e6*k):0;
    var c=S.promo[o.pch[z]]?o.pch[z]:'reseaux'; if (S.promo[c].local&&!S.zones[z].local) c='reseaux'; o.pch[z]=c; });
  o.ch={mp:!!(o.ch&&o.ch.mp),rev:!!(o.ch&&o.ch.rev)}; o.shops=clamp(Math.round(+o.shops||0),0,maxShops(B));
  o.soldes=S.soldes[ST.q-1]?([0,.2,.3,.5].indexOf(+o.soldes)>=0?+o.soldes:0):0;
  o.team=o.team||{}; ROLE_K.forEach(function(r){ o.team[r]=clamp(Math.round(+o.team[r]||0),0,300); });
  var t=o.time||{c:40,p:40,g:20}; t.c=clamp(Math.round(+t.c||0),0,100); t.p=clamp(Math.round(+t.p||0),0,100-t.c); t.g=100-t.c-t.p; o.time=t;
  o.pay=r10(clamp(+o.pay||0,0,20000*k)); delete o.payShort; return o; }
// Commande suggérée d'un produit : la demande attendue (selon le passé), jusqu'à l'arrivée de la commande suivante, moins le stock et ce qui arrive.
function suggestOrder(B,d,p){ p=p||B.prod; var S=SEC(B), L=B.lines[p], lead=S.sup[d.sup].lead, q=ST.q, base;
  var dOf=function(h){ return h.Dp?h.Dp[p]:(p===B.prod?h.D:undefined); };
  var H=B.hist.filter(function(h){ return dOf(h)!==undefined&&(h.i===undefined||h.i>=L.since); }).slice(-2);
  if (H.length) base=sum(H,function(h){return dOf(h)/S.season[h.q-1];})/H.length; else base=forecastQ(B,d,1,true).Dp[p]/S.season[q-1];
  var need=0; for (var i=0;i<=lead;i++) need+=base*S.season[(q-1+i)%4];
  var o=Math.max(0,need*1.05-stockN(B,p)-pipeN(B,p)), mq=moqOf(B,d.sup,p); if (o<mq*.5) return 0; return Math.max(mq,Math.round(o/10)*10); }
function suggestAll(B,d){ var o={}; lineKeys(B).forEach(function(p){ o[p]=suggestOrder(B,d,p); }); return o; }
// Prévisionnel en fourchette (§3.1) : simulé sur une copie, sans hasard, avec la conjoncture connue ; jamais une valeur exacte.
function forecastQ(B,d,f,noOrder){ var C=JSON.parse(JSON.stringify(B)), dd=cleanDec(C,d); if (noOrder) for (var p in dd.order) dd.order[p]=0;
  var X={noise:{},late:false,conj:conjOf(knownE()),fit:{}}; lineKeys(C).forEach(function(p){ X.fit[p]=C.lines[p].fitEst; }); SEC(C).zoneOrder.forEach(function(z){ X.noise[z]=f; }); return runQuarter(C,dd,X); }
function forecast(d){ var B=ST.biz; if (!B) return null; var lo=forecastQ(B,d,.86), mid=forecastQ(B,d,1), hi=forecastQ(B,d,1.15), st={};
  lineKeys(B).forEach(function(p){ st[p]=stockN(B,p)+sum(B.lines[p].pipe,function(l){ return l.at<=qi()?l.n:0; })+((d.order&&d.order[p]&&!SEC(B).sup[d.sup].lead)?d.order[p]:0); });
  // capped : même dans le bas de la fourchette, le stock ou l'équipe limitent les ventes (le prévisionnel donne alors un plafond)
  return {caLo:lo.ca,caHi:hi.ca,resLo:lo.res,resHi:hi.res,cashLo:lo.cash1,cashHi:hi.cash1,D:mid.D,Dp:mid.Dp,cap:mid.cap,stock:st,util:mid.util,sold:mid.sold,lost:mid.lostStock+mid.lostCap,mid:mid,capped:hi.ca-lo.ca<1,lim:lo.lostCap>lo.lostStock?'équipe':'stock'}; }
// Ton salaire suit ce qu'il te faut pour ton budget perso, tant que la trésorerie le permet (2 mois de charges fixes après la hausse).
// Sinon il reste où il est et d.payShort garde le salaire qu'il te faudrait (alerte).
function payFollow(B,d){ var need=payNeeded(); if (need<=d.pay) return d; var extra=(need-d.pay)*DIR_COST*3;
  if (B.cash-extra>=2*monthlyFixed(B)) d.pay=need; else d.payShort=need; return d; }
// « Garder mes réglages » : les réglages du trimestre dernier, avec la commande préremplie au réassort suggéré
// (rejouer la même quantité quel que soit le stock remplirait l'entrepôt ou viderait les rayons) et le salaire qu'il te faut.
function keepDec(B){ var d=cleanDec(B,B.dec); d.order=suggestAll(B,d); if (!SEC(B).soldes[ST.q-1]) d.soldes=0; return payFollow(B,d); }
// Pilote automatique (§4.5) : garde les prix et la promotion, recommande selon la demande passée, ne prend aucun risque.
function autoDec(B){ var d=cleanDec(B,B.dec), H=B.hist.slice(-2), H4=B.hist.slice(-4); d.soldes=0;
  // une seule prise de risque : ouvrir la zone suivante quand la trésorerie couvre cinq fois son coût et six mois de charges et que l'année a été bénéficiaire
  var nz=nextZone(B); if (nz&&H4.length===4&&sum(H4,function(h){return h.ebe;})>0&&B.cash>3*zoneCost(B,nz)+6*monthlyFixed(B)) bizOpen(nz); d=cleanDec(B,d);
  if (H.length===2&&H.every(function(h){return h.util>=.95;})&&B.last&&B.last.lostCap>.1*B.last.D&&B.cash>3*monthlyFixed(B)) d.team.emp++;
  else if (H.length===2&&H.every(function(h){return h.util<.4;})&&d.team.emp>0) d.team.emp--;
  d.order=suggestAll(B,d); return payFollow(B,d); }

/* ===== MOTEUR : entreprise, actions hors trimestre ===== */
function nextZone(B){ var O=SEC(B).zoneOrder; for (var i=0;i<O.length;i++) if (!B.zones[O[i]].open) return O[i]; return null; }
// Une zone s'ouvre après la précédente (Ville → Région → France → Europe → International).
function canOpen(B,z){ return !!(B&&!B.dead&&SEC(B).zones[z]&&!B.zones[z].open&&nextZone(B)===z); }
function zoneCost(B,z){ return SEC(B).zones[z].entry*ST.cpi; }
// Ouvrir une zone : un coût d'entrée payé tout de suite (dépôt, référencement, traduction, normes), amorti sur 8 trimestres.
function bizOpen(z){ var B=ST.biz; if (!canOpen(B,z)) return null; var c=zoneCost(B,z), sd=SEC(B).zones[z].fit||0; bizCash(-c,'ouverture',B); B.amort.push({a:c/8,n:8}); B.zones[z].open=true; if (sd) B.zones[z].fit=Math.round(Math.exp(sd*gauss())*1000)/1000;
  B.dec.promo[z]=Math.round(1500*ST.cpi*Math.sqrt(SEC(B).zones[z].size)/100)*100; B.dec.pch[z]='reseaux'; logL('Ouverture : '+SEC(B).zones[z].n,-c); return c; }
// Lancer un produit (§5.1, gamme élargie) : développement, photos et emballages ; étude de marché en option. Coût passé en charge au trimestre suivant.
function launchCost(study){ var S=SECTORS.commerce; return (S.launchP+(study?S.study.cost:0))*ST.cpi; }
function canLaunch(B,p){ return !!(B&&!B.dead&&SEC(B).prods[p]&&!B.lines[p]&&lineKeys(B).length<SEC(B).maxLines); }
function bizLaunch(p,study){ var B=ST.biz; if (!canLaunch(B,p)) return null; if (!ST.fits) ST.fits=drawFits(); var c=launchCost(study);
  bizCash(-c,'lancement',B); B.adj=B.adj||{c:0,l:0}; B.adj.c+=c; if (study) B.studied[p]=ST.fits.e[p]; addLine(B,p);
  logL('Lancement : '+SEC(B).prods[p].n+(study?' (avec étude de marché)':''),-c); return c; }
// Arrêter un produit : son stock et ses commandes en route partent chez un soldeur à moitié prix.
function stopLine(B,p){ var v=stockV(B,p)+pipeV(B,p), back=Math.round(v*.5*100)/100; if (back) bizCash(back,'destockage',B); B.adj=B.adj||{c:0,l:0}; B.adj.l+=v-back; delete B.lines[p]; if (B.dec&&B.dec.order) delete B.dec.order[p]; return back; }
function canStop(B,p){ return !!(B&&!B.dead&&B.lines[p]&&lineKeys(B).length>1); }
function bizStop(p){ var B=ST.biz; if (!canStop(B,p)) return null; var back=stopLine(B,p); if (B.prod===p) B.prod=lineKeys(B)[0]; logL('Arrêt : '+SEC(B).prods[p].n,back); return back; }
// Changer de produit (§ retour de Flo) : le nouveau remplace l'ancien ; si c'était ton seul produit, tes clients te connaissaient pour lui : −30 % de notoriété.
function replaceInfo(B,p0,p,study){ var only=lineKeys(B).length===1; return {cost:launchCost(study),back:Math.round((stockV(B,p0)+pipeV(B,p0))*.5),loss:only?.3:0}; }
function bizReplace(p0,p,study){ var B=ST.biz; if (!B||B.dead||!B.lines[p0]||B.lines[p]||!SEC(B).prods[p]) return null; var I=replaceInfo(B,p0,p,study);
  var c=launchCost(study); if (!ST.fits) ST.fits=drawFits(); bizCash(-c,'lancement',B); B.adj=B.adj||{c:0,l:0}; B.adj.c+=c; if (study) B.studied[p]=ST.fits.e[p];
  addLine(B,p); stopLine(B,p0); if (B.prod===p0) B.prod=p;
  if (I.loss) SEC(B).zoneOrder.forEach(function(z){ var Zs=B.zones[z]; Zs.N*=1-I.loss; Zs.buzz*=1-I.loss; Zs.seo*=1-I.loss; });
  logL('Changement de produit : '+SEC(B).prods[p0].n+' → '+SEC(B).prods[p].n,-c); return I; }
// Emprunter (au plus 3 années d'EBE, dette comprise, après 4 trimestres d'activité bénéficiaires).
function borrowMax(B){ B=B||ST.biz; if (!B||B.hist.length<4) return 0; var e=sum(B.hist.slice(-4),function(h){return h.ebe;}); return Math.max(0,Math.floor((Math.min(BANK_MAX*2*ST.cpi,3*e)-bankLeft(B))/1000)*1000); }
function bizBorrow(x){ var B=ST.biz; x=Math.floor(Math.min(x,borrowMax(B))); if (x<1000) return null; var L=bankLeft(B)+x; bizCash(x,'emprunt',B); B.bank={left:L,rate:BANK_RATE,pmt:Math.round(qpay(L,BANK_RATE,BANK_NQ)*100)/100}; logL('Emprunt de '+B.name,x); return x; }
// Apport en compte courant d'associé : ton argent perso prêté à ta société (rendu quand elle a de la trésorerie).
function bizCca(x){ var B=ST.biz; x=Math.floor(Math.min(x,Math.max(0,ST.cash))); if (!B||x<=0) return null; cash(-x,'compte courant'); bizCash(x,'compte courant',B); B.cca+=x; logL('Apport en compte courant',-x); return x; }
// Fermer sa boîte : si l'actif couvre les dettes (stock vendu à moitié prix), liquidation amiable : ton compte courant te revient,
// puis le boni (flat tax 31,4 % au-delà de ton apport). Sinon, dépôt de bilan : liquidation judiciaire.
function closeInfo(B){ var v=B.cash+.5*(stockV(B)+pipeV(B))+recvV(B)-payablesV(B)-bankLeft(B), cc=Math.max(0,Math.min(B.cca,v)), boni=Math.max(0,v-cc), tax=Math.max(0,boni-B.capIn)*(PFU_IR+PS);
  return {ok:v>=0,v:v,cca:cc,boni:boni,tax:tax,pocket:cc+boni-tax}; }
function bizClose(){ var B=ST.biz; if (!B||B.dead) return null; var I=closeInfo(B), N=[];
  if (!I.ok){ bizFail(N,'Tu as déposé le bilan : ta société ne pouvait plus payer ses dettes, c’est la cessation de paiements (découvert de '+eur(Math.min(0,B.cash))+').'); return {fail:true,N:N}; }
  if (I.cca) cash(I.cca,'compte courant'); if (I.boni-I.tax>0) cash(I.boni-I.tax,'liquidation'); ST.yr.divTax+=I.tax;
  ST.bizPast.push({name:B.name,born:B.born,end:ST.year,q:ST.q,why:'Liquidation amiable',cca:0});
  logL('Liquidation amiable de '+B.name,I.pocket); ST.prof='chomage'; ST.cho={are:0,left:0,ref:Math.max(1600*ST.cpi,B.pay||0),title:'Chargé·e de développement',emp2:'Nord Distribution'}; ST.biz=null;
  return I; }

/* ===== MOTEUR : le trimestre complet (entreprise + perso) ===== */
function playQuarter(dec){ if (ST.over||ST.q>4) return null; if (ST.qev) qevAuto('safe'); var N=[], R=null, B=ST.biz;
  if (B){ var d=cleanDec(B,dec), sp=SEC(B).sup[d.sup], ordered=sum(Object.keys(d.order),function(p){return d.order[p];})>0;
    var X={noise:{},late:ordered&&rnd()<sp.late,conj:conjOf(ST.ecoY),fit:{}};
    lineKeys(B).forEach(function(p){ X.fit[p]=B.lines[p].fit; }); X.zf={}; openZones(B).forEach(function(z){ X.zf[z]=B.zones[z].fit; });
    var nzF=SEC(B).pos[d.pos].nz||1; SEC(B).zoneOrder.forEach(function(z){ X.noise[z]=Math.exp(SEC(B).noise*nzF*gauss()); });
    var need=payNeeded(); B.dec=d; R=runQuarter(B,d,X);
    if (d.pay<need-5) N.push('⚠️ Ton salaire ('+eur(d.pay)+') ne couvre pas ton budget perso : il te faudrait '+eur(need)+' net par mois. '+(B.cash<2*monthlyFixed(B)?'Ta boîte n’a pas la trésorerie pour te le verser.':'Monte ton salaire dans tes décisions.'));
    // L'accueil de chaque produit est révélé après deux trimestres de ventes.
    lineKeys(B).forEach(function(p){ var L=B.lines[p]; L.n=(L.n||0)+1; if (!L.known&&L.n>=2){ L.known=true; L.fitEst=L.fit; var fe=(R.fitEff&&R.fitEff[p])||0;
      N.push('🔎 '+PRODK(B,p).n+' : '+(Math.abs(fe)<.02?'ton produit plaît comme prévu.':(fe<0?'ton produit plaît moins que prévu : ':'ton produit plaît plus que prévu : ')+(fe>=0?'+':'−')+Math.round(Math.abs(fe)*100)+' % de demande.')+(fe<-.12?' Tu peux changer de produit ou de positionnement, ou en lancer un autre.':'')); } });
    openZones(B).forEach(function(z){ var Zs=B.zones[z]; Zs.n=(Zs.n||0)+1; if (Zs.fitEst!==Zs.fit&&Zs.n>=2){ Zs.fitEst=Zs.fit; var g=Zs.fit-1; N.push('🔎 '+SEC(B).zones[z].n+' : '+(Math.abs(g)<.03?'ta marque y est accueillie comme prévu.':'ta marque y est '+(g<0?'moins':'mieux')+' accueillie que prévu ('+(g<0?'−':'+')+Math.round(Math.abs(g)*100)+' % d’attractivité).')); } });
    rivals(B,R,N); bizTreasury(B,R,N); }
  // l'argent perso du trimestre : trois mois de budget
  var bud=budget(); cash(bud.rest*3,'epargne'); if (ST.cash<0) cover(-ST.cash,N);
  var out={y:ST.year,q:ST.q,R:R,N:N,rest:bud.rest*3}; ST.lastQ=out.R?slim(out.R):null; ST.lastQN=N; ST.q++; drawQev();
  return out; }
// La concurrence réagit (§4.1) : guerre des prix, et un nouvel entrant annoncé un trimestre à l'avance quand ta marge et ta part sont fortes.
function rivals(B,R,N){ var RV=SEC(B).rival;
  if (R.war.length) N.push('⚔️ Guerre des prix '+zoneIn(R.war[0])+' : tes concurrents suivent ta baisse.');
  if (R.entrant) N.push('🏪 Le concurrent annoncé est arrivé '+zoneIn(R.entrant)+' : la concurrence y est plus forte.');
  if (B.threat) return; var H=B.hist.slice(-4), ca=sum(H,function(h){return h.ca;}), mg=ca>0?sum(H,function(h){return h.ebe;})/ca:0; if (H.length<4||mg<RV.minMg) return;
  var Z=openZones(B).filter(function(z){ return (B.last.sh[z]||0)>RV.minSh; }); if (!Z.length) return;
  if (rnd()<RV.p){ var z=Z[Math.floor(rnd()*Z.length)]; B.threat={z:z,at:qi()+1}; N.push('📢 Un concurrent annonce son arrivée '+zoneIn(z)+' le trimestre prochain : la concurrence y grimpera de 25 %. Soigne ta notoriété et tes prix.'); } }
// Trésorerie dans le rouge au-delà du découvert autorisé : apport automatique en compte courant si tu peux sans te mettre en danger
// (moins de la moitié de ton argent disponible), sinon cessation de paiements et liquidation (v2 §5). Le message dit toujours pourquoi.
function bizTreasury(B,R,N){ var lim=B.odL=Math.round(odLimit(B)); if (B.cash>=-lim) { B.red=0; if (B.cash<0) N.push('⚠️ '+B.name+' est à découvert : '+eur(B.cash)+' (autorisé jusqu’à '+eur(-lim)+'). Agios à 9 % par an.'); return; }
  var need=Math.ceil(-B.cash), liq=Math.max(0,ST.cash)+ST.livret;
  if (need<=liq*.5){ var t=Math.min(need,Math.max(0,ST.cash)); if (t) cash(-t,'compte courant'); var l2=need-t; if (l2>0){ ST.livret-=l2; } bizCash(need,'compte courant',B); B.cca+=need;
    N.push('💸 Trésorerie de '+B.name+' au-delà du découvert autorisé : tu apportes '+eur(need)+' en compte courant d’associé.'); logL('Apport en compte courant',-need); return; }
  // Premier dépassement : la banque laisse un trimestre pour revenir sous le découvert autorisé (sauf au-delà du double).
  if (!B.red&&B.cash>=-2*lim){ B.red=1; N.push('🚨 '+B.name+' dépasse son découvert autorisé ('+eur(B.cash)+' pour '+eur(-lim)+'). La banque te laisse un trimestre pour revenir dans les clous : vends ton stock, réduis tes commandes ou ton salaire, ou apporte de l’argent en compte courant.'); return; }
  bizFail(N,(B.red?'Deuxième trimestre au-delà du découvert autorisé':'Trésorerie de '+eur(B.cash)+', plus du double du découvert autorisé ('+eur(-lim)+')')+' : la banque refuse de payer, c’est la cessation de paiements.'); }
function bizFail(N,why){ var B=ST.biz; B.dead=true; ST.flags.fails=(ST.flags.fails||0)+1; ST.flags.everFail=1;
  ST.bizPast.push({name:B.name,born:B.born,end:ST.year,q:ST.q,why:why,cca:B.cca});
  N.push('💀 Faillite de '+B.name+'. '+why+' La société est liquidée'+(B.cca?' et ton compte courant de '+eur(B.cca)+' est perdu':'')+'. Président·e de SAS, tu n’as pas droit au chômage.');
  logL('Faillite : '+B.name); bump('hum',-15); bump('rep',-5);
  ST.prof='chomage'; ST.cho={are:0,left:0,ref:Math.max(1600*ST.cpi,B.pay||0),title:'Chargé·e de développement',emp2:'Nord Distribution'}; ST.biz=null; }

/* ===== MOTEUR : clôture annuelle de l'entreprise (§3.3) ===== */
function bizYearData(B){ var H=B.hist.filter(function(h){return h.y===ST.year;});
  return {n:H.length,ca:sum(H,function(h){return h.ca;}),mb:sum(H,function(h){return h.mb;}),ebe:sum(H,function(h){return h.ebe;}),res:sum(H,function(h){return h.res;})}; }
function primeMax(){ var B=ST.biz; if (!B) return 0; return Math.max(0,Math.floor(Math.min(B.cash,Math.max(0,bizYearData(B).res))/100)*100); }
// Que fais-tu du résultat ? prime = coût pour la société ; div = dividende brut. Fonction pure : le curseur montre tout en direct.
function affectPreview(prime,div){ var B=ST.biz, Y=bizYearData(B); prime=clamp(Math.round(prime||0),0,primeMax());
  var res=Y.res-prime, base=Math.max(0,res-B.lossCarry), is=isCalc(base), net=res-is, dmax=Math.max(0,Math.floor(Math.min(B.ran+net,B.cash-prime-is))); div=clamp(Math.round(div||0),0,dmax);
  var pNet=prime/DIR_COST, tb=taxBase(), irD=pNet>0?irCalc(tb+pNet*.9,parts())-irCalc(tb,parts()):0, dNet=div*(1-PFU_IR-PS);
  return {Y:Y,prime:prime,res:res,is:is,net:net,divMax:dmax,div:div,primeNet:pNet-irD,primeIR:irD,divNet:dNet,divTax:div-dNet,pocket:pNet-irD+dNet,stay:B.cash-prime-is-div}; }
function bizAffect(prime,div){ var B=ST.biz; if (!B||B.affY===ST.year) return null; var A=affectPreview(prime,div);
  if (A.prime){ bizCash(-A.prime,'prime',B); cash(A.primeNet,'prime'); ST.yr.prime+=A.primeNet; ST.yr.primeTax+=A.primeIR; }
  if (A.is) bizCash(-A.is,'is',B);
  if (A.res<0) B.lossCarry+=-A.res; else B.lossCarry=Math.max(0,B.lossCarry-A.res);
  B.ran+=A.net;
  if (A.div){ bizCash(-A.div,'dividendes',B); B.ran-=A.div; B.divs+=A.div; cash(A.divNet,'dividendes'); ST.yr.div+=A.divNet; ST.yr.divTax+=A.divTax; }
  // compte courant d'associé rendu quand la trésorerie dépasse 3 mois de charges fixes
  var fx=monthlyFixed(B)*3, back=Math.max(0,Math.min(B.cca,B.cash-fx));
  if (back>=1){ back=Math.floor(back); bizCash(-back,'compte courant',B); cash(back,'compte courant'); B.cca-=back; }
  B.years.push({y:ST.year,ca:Math.round(A.Y.ca),ebe:Math.round(A.Y.ebe),res:Math.round(A.res),is:Math.round(A.is),net:Math.round(A.net),div:A.div,prime:A.prime,cash:Math.round(B.cash),val:Math.round(bizValue(B).v)});
  (ST.bizY=ST.bizY||[]).push({y:ST.year,n:B.name,ca:Math.round(A.Y.ca),res:Math.round(A.res)});
  B.affY=ST.year; logL('Clôture des comptes de '+B.name+' : résultat net '+sgn(A.net)+(A.div?' · dividende '+eur(A.div):'')+(A.prime?' · prime '+eur(A.prime):''));
  return A; }

/* ===== MOTEUR : valorisation calculée (§4.7) ===== */
// Valeur = EBE retraité × Multiple + Trésorerie nette − Dette. Multiple = Base × croissance sur 3 ans × récurrence × marge × dépendance au dirigeant
// × concentration des clients × conjoncture. Le détail s'affiche dans l'onglet Entreprise. Sans EBE positif : actif net (trésorerie + stock au coût − dettes).
function bizValue(B){ var S=SEC(B), V=S.val, k=ST.cpi, H=B.hist, L4=H.slice(-4), f=[];
  var ca4=sum(L4,function(h){return h.ca;}), ebe4=sum(L4,function(h){return h.ebe;}), dir4=sum(L4,function(h){return h.dir||0;}), sc=L4.length?4/L4.length:0;
  ca4*=sc; ebe4*=sc; dir4*=sc;
  var ebeR=ebe4+dir4-V.dirNorm*k, debt=bankLeft(B)+B.cca+Math.max(0,-B.cash)+payablesV(B), tn=Math.max(0,B.cash);
  var floor=Math.max(0,tn+stockV(B)+pipeV(B)+recvV(B)-debt); // actif net : trésorerie + stock au coût − dettes
  var old=H.length>=16?H.slice(-16,-12):H.length>=8?H.slice(0,4):null, g3=0, span=H.length>=16?3:1;
  if (old&&old.length===4){ var c0=sum(old,function(h){return h.ca;}); g3=c0>0?Math.pow(Math.max(.01,ca4/c0),1/span)-1:0; }
  var fg=clamp(1+2*(g3-.05),.6,2); f.push(['Croissance',fg,old?'CA '+(g3>=0?'+':'−')+Math.round(Math.abs(g3)*100)+' % par an sur '+(span===3?'3 ans':'1 an'):'trop jeune pour juger']);
  f.push(['Récurrence du chiffre d’affaires',V.rec,'des clients qui ne reviennent pas forcément']);
  var mg=ca4>0?ebeR/ca4:0, fm=clamp(1+3*(mg-.08),.6,1.6); f.push(['Marge',fm,'EBE retraité '+Math.round(mg*100)+' % du CA']);
  // Marque : 1 + 0,1 × la meilleure notoriété, jusqu'à × 1,4 (valeur de jeu validée par Flo le 14 novembre 2026).
  var an=Math.max.apply(null,openZones(B).map(function(z){ return notOf(B.zones[z])-1; })), fb=clamp(1+.1*an,1,1.4); f.push(['Marque',fb,'notoriété '+String(Math.round(an*10)/10).replace('.',',')+' là où on te connaît le mieux']);
  var T=B.team, n=staffOf(T), fd=T.cad?1.1:T.man?1:n>=3?.85:.75; f.push(['Dépendance au dirigeant',fd,T.cad?'une direction en place':T.man?'un·e chef·fe d’équipe':'tout repose sur toi']);
  var rv4=sum(L4,function(h){return h.rev||0;}), rs=ca4>0?rv4*sc/ca4:0, fk=rs>.4?Math.max(.8,1-.5*(rs-.4)):1; f.push(['Concentration des clients',fk,rs>.4?'les revendeurs font '+Math.round(rs*100)+' % de ton CA':'des particuliers, aucun client ne pèse lourd']);
  var fc=ST.ecoY&&ST.q>1?conjOf(ST.ecoY):conjOf(ST.eco); fc=clamp(fc+(fc<1?-.05:0),.75,1.05); f.push(['Conjoncture',fc,conjName(ST.q>1?ST.ecoY:ST.eco)]);
  var mult=V.base; f.forEach(function(x){ mult*=x[1]; });
  var v=ebeR>0?Math.max(floor,ebeR*mult+tn-debt):floor;
  return {v:Math.max(0,v),ebeR:ebeR,mult:mult,base:V.base,f:f,tn:tn,debt:debt,floor:floor,ca4:ca4}; }
// Charges fixes d'un mois (local, frais, équipe, toi) : sert aux « mois de trésorerie restants ».
function monthlyFixed(B){ B=B||ST.biz; var S=SEC(B), n=staffOf(B.team), pep=iqOf(B)<S.pep.q?S.pep.f:1; return city().rent.t2*ST.cpi*S.rentK*(1+S.rentStaff*n)*pep+(S.frais+S.lineCost*(lineKeys(B).length-1)+(B.ch.mp?S.ch.mp.sub:0)+zoneFix(B))*ST.cpi+teamCost(B.team)+B.shops*shopMonthly(B)+B.pay*DIR_COST; }
// Le salaire net qu'il te faut pour que ton budget perso du mois ne soit pas dans le rouge (fonction pure).
function payNeeded(){ var B=ST.biz; if (!B) return 0; var p0=B.pay, lo=0, hi=20000*ST.cpi; B.pay=0; if (monthRest()>=0){ B.pay=p0; return 0; }
  for (var i=0;i<22;i++){ var m=(lo+hi)/2; B.pay=m; if (monthRest()>=0) hi=m; else lo=m; } B.pay=p0; return Math.ceil(hi/10)*10; }

