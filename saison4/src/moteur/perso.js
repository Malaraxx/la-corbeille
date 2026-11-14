/* ===== MOTEUR : état ===== */
var SAVE_V=5;
function fresh(){ return {v:SAVE_V,seed:1,rs:1,sexe:'h',pseudo:'',city:'lille',start:'auto',prof:'',home:'coloc',fmt:'standard',endY:Y0+STD_YEARS-1,
  year:Y0,q:1,age:A0,cpi:1,eco:{infl:.015,rate:.02,livA:.015,mort:.033,m:0,crash:false},ecoY:null,
  cash:0,livret:0,env:{pea:{open:0,hold:{},dep:0},cto:{open:0,hold:{}},av:{open:0,hold:{}},pee:{open:0,hold:{},lots:[]}},
  props:[],owned:{},subs:0,hum:65,couple:null,partner:'',pInc:0,married:false,kids:0,rep:50,
  job:null,biz:null,cho:null,surend:null,debts:[],doss:[],ev:null,evDone:'',evY:{},flags:{},bizPast:[],
  fits:null,wb:[],scores:{},bizY:[],given:0,exitDone:'',tutoFc:0,xp:0,ach:{},hist:[],log:[],seenTips:{},yr:null,last:{r:{}},une:null,over:false,konami:false,flow:{},humH:[]}; }
function yrFresh(){ return {inv:0,out:0,shop:0,casino:0,tax:0,ev:'',div:0,divTax:0,prime:0,primeTax:0,start:0}; }
function g(m,f){ return ST&&ST.sexe==='f'?f:m; }
// Accords : « Chargé·e », « Infirmier·ère », « Développeur·se », « Directeur·rice », « patron·ne », « sportif·ve ».
function gz(s){ return String(s).replace(/([A-Za-zÀ-ÿ’]+)·(e|ère|se|rice|ne|ve|le)(s?)\b/g,function(_,a,b,pl){ if (!ST||ST.sexe!=='f') return a+pl;
  if (b==='ère') return a.replace(/er$/,'ère')+pl; if (b==='se') return a.replace(/eur$/,'euse')+pl; if (b==='rice') return a.replace(/eur$/,'rice')+pl;
  if (b==='ve') return a.replace(/f$/,'ve')+pl; return a+b+pl; }); }
function city(){ return CITIES[ST.city]; }
function ownRP(){ for (var i=0;i<ST.props.length;i++) if (ST.props[i].use==='rp') return ST.props[i]; return null; }
function inCouple(){ return ST.couple!==null; }
// Numéro du trimestre depuis janvier 2026 (0, 1, 2…).
function qi(){ return (ST.year-Y0)*4+Math.min(4,ST.q)-1; }
function qLab(y,q){ return 'T'+q+' '+y; }

// Argent perso : tout mouvement du compte courant passe par cash() (invariant ST.cash = Σ ST.flow).
function cash(d,cat){ if (!d) return; d=Math.round(d*100)/100; ST.cash+=d; cat=cat||'autre'; ST.flow[cat]=(ST.flow[cat]||0)+d; }
function bump(k,d){ if (k==='couple'&&ST.couple===null) return; ST[k]=clamp(Math.round(ST[k]+d),0,100); }
function logL(txt,d){ ST.log.push({y:ST.year,q:ST.q,txt:txt,d:d===undefined?undefined:Math.round(d)}); if (ST.log.length>400) ST.log.splice(0,ST.log.length-400); }

/* ===== MOTEUR : patrimoine ===== */
function envVal(k){ var h=ST.env[k].hold, t=0; for (var id in h) t+=h[id].v; return t; }
function invTot(){ return envVal('pea')+envVal('cto')+envVal('av')+envVal('pee'); }
function placed(){ return ST.livret+invTot(); }
function propVal(){ return sum(ST.props,function(p){return p.val;}); }
function propDebt(){ return sum(ST.props,function(p){return p.left+(p.ptz?p.ptz.left:0);}); }
function propNet(){ return propVal()-propDebt(); }
function debtTot(){ return sum(ST.debts,function(d){return d.left;}); }
function dossVal(){ return sum(ST.doss,function(d){return d.stake||0;}); }
// Ta part de ta société (valorisation calculée, §4.7), nette de la flat tax latente sur la plus-value (31,4 % au-delà de ton apport) :
// garder l'argent dans la boîte ou le verser en dividendes se compare ainsi à armes égales. Plus ce que ta société te doit (compte courant).
function bizGross(){ var B=ST.biz; return B&&!B.dead?B.share*bizValue(B).v:0; }
function bizLatentTax(){ var B=ST.biz; return B&&!B.dead?Math.max(0,bizGross()-B.capIn)*(PFU_IR+PS):0; }
function bizVal(){ return Math.round(bizGross()-bizLatentTax()); }
function ccaVal(){ var B=ST.biz; return B&&!B.dead?B.cca:0; }
function net(){ return ST.cash+placed()+propNet()-debtTot()+bizVal()+ccaVal()+dossVal(); }
function real(x){ return x/ST.cpi; }  // en euros de 2026

/* ===== MOTEUR : fiscalité ===== */
function parts(){ var p=ST.married?2:1, k=ST.kids; p+=Math.min(2,k)*.5+Math.max(0,k-2); return p; }
// Impôt progressif, barème indexé sur les prix, avec plafonnement du quotient familial.
function irCalc(rev,np){ var k=ST?ST.cpi:1;
  function raw(n){ var q=rev/n, t=0, lo=0; for (var i=0;i<IR_BAREME.length;i++){ var hi=IR_BAREME[i][0]*k; if (q>lo) t+=(Math.min(q,hi)-lo)*IR_BAREME[i][1]; lo=hi; if (q<=hi) break; } return t*n; }
  var base=np>=2?2:1, tb=raw(base), tf=raw(np), cap=tb-QF_HALF*k*(np-base)*2; return Math.max(0,Math.max(tf,cap));
}
function tmi(rev,np){ var q=rev/np, k=ST.cpi; for (var i=0;i<IR_BAREME.length;i++) if (q<=IR_BAREME[i][0]*k) return IR_BAREME[i][1]; return .45; }
function envAge(k){ var o=ST.env[k].open; return o?ST.year-o:0; }
// Impôt sur une vente : gain = plus-value réalisée sur la partie vendue.
function taxOn(k,gain,abatUsed){ if (gain<=0) return 0; var age=envAge(k);
  if (k==='cto') return gain*(PFU_IR+PS);
  if (k==='pea') return gain*(age>=5?PS:PFU_IR+PS);
  if (k==='pee') return gain*PS;
  if (k==='av'){ if (age<8) return gain*(PFU_IR+PSF); var ab=(ST.married?9200:4600)-(abatUsed||0); return Math.max(0,gain-Math.max(0,ab))*.075+gain*PSF; }
  return 0; }

/* ===== MOTEUR : revenus et budget du mois ===== */
function profName(){ var p=ST.prof;
  if (p==='salarie') return gz(ST.job.title)+(ST.job.cdd?' · CDD':'');
  if (p==='chef') return g('Président de ','Présidente de ')+ST.biz.name;
  if (p==='chomage') return g('Demandeur','Demandeuse')+' d’emploi';
  if (p==='retraite') return g('Retraité','Retraitée');
  return ''; }
function profShort(){ return {salarie:g('Salarié','Salariée'),chef:g('Chef d’entreprise','Cheffe d’entreprise'),chomage:'Sans emploi',retraite:g('Retraité','Retraitée')}[ST.prof]||''; }
function workLines(){ var L=[], p=ST.prof, k=ST.cpi;
  if (p==='salarie'){ var j=ST.job; L.push({t:'Salaire net',a:j.net,s:gz(j.title)+' · '+j.emp+(j.cdd?' · CDD jusqu’en '+(j.cdd-1):'')}); }
  else if (p==='chef'){ var B=ST.biz; if (B.pay) L.push({t:'Ton salaire de président·e',a:B.pay,s:'Versé par '+B.name+' · lui coûte '+eur(B.pay*DIR_COST)+' par mois'}); }
  else if (p==='chomage'){ var c=ST.cho; L.push(c.left>0?{t:'Allocation chômage (ARE)',a:c.are,s:'57 % de ton ancien salaire brut · encore '+c.left+' mois'}:{t:'RSA',a:646.52*k,s:'Revenu de solidarité active, personne seule'});
    if (c.left<=0&&ST.home!=='parents'&&!ownRP()) L.push({t:'APL',a:(ST.home==='coloc'?180:230)*k,s:'Aide au logement de la CAF'}); }
  else if (p==='retraite') L.push({t:'Pension de retraite',a:ST.pension||0,s:'Régime général et complémentaire'});
  return L; }
function patLines(){ return []; }
function homeRent(){ var r=city().rent[ST.home]; if (r===undefined) return 0; return r*ST.cpi; }
function lifeCost(inc){ var k=ST.cpi, base=ST.home==='parents'&&!ownRP()?160:380;
  var extra=Math.max(0,inc-1200*k)*.25; // le train de vie suit les revenus
  var c=base*k+extra; if (inCouple()) c*=.85; return c; }
function fixedLines(incWork){ var L=[], k=ST.cpi;
  if (ST.home==='parents') L.push({t:'Participation chez tes parents',a:100*k,s:'Courses et factures',c:'log'});
  else { var r=homeRent(); L.push({t:'Loyer',a:inCouple()?r/2:r,s:HOMES[ST.home].t+' à '+city().n+' · charges comprises'+(inCouple()?' · '+ST.partner+' paie l’autre moitié':''),c:'log'}); }
  L.push({t:'Vie courante',a:lifeCost(incWork),s:'Courses, vêtements, santé, loisirs'+(incWork>1200*k?' · suit tes revenus':''),c:'vie'});
  L.push({t:'Transports',a:45*k,s:'Abonnement',c:'vie'});
  L.push({t:'Téléphone et internet',a:35*k,s:'',c:'vie'});
  L.push({t:'Assurances et mutuelle',a:55*k,s:'Habitation, responsabilité civile, mutuelle',c:'vie'});
  if (ST.kids) L.push({t:ST.kids>1?'Tes '+ST.kids+' enfants':'Ton enfant',a:ST.kids*200*k,s:'≈ 200 € par mois et par enfant : crèche, cantine, vêtements',c:'vie'});
  var ir=irShare(); if (ir>0) L.push({t:'Impôt sur le revenu',a:ir/12,s:'Prélevé à la source · taux '+pc(ir/Math.max(1,taxBase()),1)+(ST.married?' · foyer de '+String(parts()).replace('.',',')+' parts':''),c:'imp'});
  return L.filter(function(x){return x.a>0.5;}); }
function credLines(){ var L=[];
  ST.debts.forEach(function(d){ if (d.left>0&&d.mens>0) L.push({t:d.t,a:Math.min(d.mens,d.left),s:'Reste '+eur(d.left)+(d.rate?' · taux '+pc(d.rate,1):' · à 0 %'),c:'cred'}); });
  return L; }
// Base imposable annuelle du joueur (salaires après abattement de 10 %).
function taxBase(){ var p=ST.prof;
  if (p==='salarie') return ST.job.net*12*.93;
  if (p==='chef') return ST.biz.pay*12*.93;
  if (p==='chomage') return ST.cho.left>0?ST.cho.are*Math.min(12,ST.cho.left)*.93:0;
  if (p==='retraite') return (ST.pension||0)*12*.9;
  return 0; }
// Part du joueur dans l'impôt du foyer (marié·e : imposition commune avec le revenu du conjoint).
function irShare(){ var b=taxBase(); if (b<=0) return 0; if (!ST.married) return irCalc(b,parts());
  var pb=ST.pInc*12*.93, t=irCalc(b+pb,parts()); return t*b/(b+pb); }
function budget(){ var W=workLines(), P=patLines(), inW=sum(W,function(x){return x.a;}), F=fixedLines(inW), C=credLines();
  var tin=inW+sum(P,function(x){return x.a;}), tout=sum(F,function(x){return x.a;})+sum(C,function(x){return x.a;});
  return {W:W,P:P,F:F,C:C,tin:tin,tout:tout,rest:tin-tout}; }
function monthRest(){ return budget().rest; }
// « Où vont tes 100 € » : logement, vie courante, crédits, impôts, épargne.
function where100(B){ B=B||budget(); var c={log:0,vie:0,cred:0,imp:0}; B.F.concat(B.C).forEach(function(x){ c[x.c]=(c[x.c]||0)+x.a; });
  var tot=Math.max(1,B.tin); return [['Logement',c.log/tot,'#1D3A63'],['Vie courante',c.vie/tot,'#5B6B82'],['Crédits',c.cred/tot,'#C9A227'],['Impôts',c.imp/tot,'#C8102E'],['Épargne',Math.max(0,B.rest)/tot,'#1F8A5B']]; }

/* ===== MOTEUR : création de la partie ===== */
// o = {seed, sexe, pseudo, city, start, home, fmt}. L'entreprise se crée ensuite avec createBiz().
function newGame(o){ ST=fresh(); ST.seed=(o.seed>>>0)||1; ST.rs=ST.seed; ST.sexe=o.sexe||'h'; ST.pseudo=o.pseudo||PSEUDOS[ST.sexe][0]; ST.city=CITIES[o.city]?o.city:'lille';
  ST.start=STARTS[o.start]?o.start:'auto'; ST.home=o.home||'coloc'; ST.yr=yrFresh(); var P=STARTS[ST.start];
  ST.fmt=FORMATS[o.fmt]?o.fmt:'standard'; ST.endY=Y0+FORMATS[ST.fmt].years-1; ST.tutoFc=Math.max(0,Math.round(+o.tutoFc||0));
  cash(P.sav,'depart');
  if (P.stu){ ST.debts.push({k:'stu',t:'Prêt étudiant (école de commerce)',left:P.stu,mens:Math.round(mensu(P.stu,STU_RATE,120)*100)/100,rate:STU_RATE}); }
  ST.prof='';
  ST.hum=clamp(66+(ST.home==='coloc'?5:ST.home==='parents'?-6:2),0,100);
  ST.ecoY=drawEco(); ST.fits=drawFits();
  ST.hist=[{y:Y0-1,n:Math.round(net()),r:Math.round(net())}];
  logL('Début à '+city().n+' · '+P.n);
  ST.une=yearNews(); ST.ev=pickEvent(); ST.yr.start=net();
  return ST; }

