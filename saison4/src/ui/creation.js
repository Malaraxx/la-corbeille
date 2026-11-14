/* ===== UI : création ===== */
// Graine imposée par le lien (#graine-123456) : même monde, même accueil du produit, même hasard pour les mêmes choix.
function seedFromHash(){ var m=/graine-(\d{1,9})/.exec(location.hash||''); return m?(+m[1]>>>0):0; }
var D=null, mk=0;
var FLOW=['qui','format','ville','profil','maison','secteur','produit','tuto','argent','recap'];
// Tutoriel (cahier unique §3.2) : un retour en arrière, 2025, 21 ans, en stage dans une PME du secteur. 4 écrans avec Sophie.
// Obligatoire à la première partie (KEY+'-tuto' absent), passable ensuite. Il ne compte pas dans les trimestres de la partie.
function tutoDone(){ return store(KEY+'-tuto')==='1'; }
var TU=[
  {t:'Ton budget perso',q:'Si ta société te verse 1 500 € net par mois, combien lui coûtes-tu ?',a:[['1 500 €',0],['≈ 2 700 €',1],['≈ 4 000 €',0]],ok:'Oui : un président de SAS coûte environ 1,8 fois son net, à cause des cotisations. Ton salaire est ta première charge fixe.',ko:'Pas tout à fait : un président de SAS coûte environ 1,8 fois son net (les cotisations), soit ≈ 2 700 €.'},
  {t:'Lire un compte de résultat',q:'Quelle ligne dit si le métier lui-même rapporte, avant les amortissements, les intérêts et l’impôt ?',a:[['Le chiffre d’affaires',0],['La marge brute',0],['L’EBE',1]],ok:'Exactement. L’EBE, c’est ce que l’activité dégage chaque année. Un gros chiffre d’affaires peut cacher un EBE négatif.',ko:'C’est l’EBE (excédent brut d’exploitation) : ce que l’activité dégage, une fois payés les achats, les salaires, le loyer et la promotion.'},
  {t:'La trésorerie',q:'Maison Verdier est rentable sur l’année. Que se passe-t-il en novembre ?',a:[['Rien : la boîte est rentable',0],['Le compte passe à −15 000 € : au-delà du découvert, la banque bloque',1],['Les clients paient d’avance',0]],ok:'Voilà pourquoi une boîte rentable peut mourir : le stock se paie avant d’être vendu. Cet argent immobilisé, c’est le BFR.',ko:'Le stock se paie avant d’être vendu : le compte passe à −15 000 €, au-delà des 10 000 € autorisés. Une boîte rentable peut mourir de trésorerie.'},
  {t:'Préparer ta création',q:'Ton premier prévisionnel : quel chiffre d’affaires vises-tu pour 2026 ?',fc:true}
];
function tutoFcOpts(){ return trial(function(B){ var S=SEC(B), r=forecastQ(B,B.dec,1,true), y=r.ca/S.season[0]*sum(S.season); return [['Prudent',Math.round(y*.75/1000)*1000],['Central',Math.round(y/1000)*1000],['Ambitieux',Math.round(y*1.4/1000)*1000]]; }); }
function tutoH(){ var i=D.tu||0, T=TU[i], P=SECTORS.commerce.prods[D.prod||'cafe'], h='<span class="lab">Il y a un an · 2025 · tu as 21 ans · écran '+(i+1)+' sur 4</span><h1>'+T.t+'</h1>'+
    '<div class="card pad sec"><div style="display:flex;gap:10px;align-items:flex-start"><span style="font-size:30px;line-height:1">👩‍💼</span><p class="note" style="font-size:14.5px;color:var(--ink);margin:0"><b>Sophie, ta mentore.</b> ';
  if (i===0){ var need=trial(function(){ return payNeeded(); }), cy=CITIES[D.city];
    h+='Ton stage chez Maison Verdier, une petite marque de '+P.n.toLowerCase()+' à '+cy.n+', se termine. En janvier, tu lances ta boîte : plus de salaire tombé du ciel. Pour vivre à '+cy.n+' ('+HOMES[D.home].t.toLowerCase()+'), il te faudra environ <b>'+eur(need)+' net par mois</b>. C’est ta société qui devra te les verser.</p></div></div>'; }
  else if (i===1) h+='Voici les comptes 2025 de Maison Verdier. Regarde d’où vient le résultat.</p></div>'+
    kv('Chiffre d’affaires','300 000 €')+kv('Achats et transport','−135 000 €')+kv('<b>Marge brute</b>','<b>165 000 € · 55 %</b>')+kv('Loyer, salaires, frais','−140 000 €')+kv('Promotion','−10 000 €')+kv('<b>EBE</b>','<b>15 000 €</b>')+kv('Amortissements','−5 000 €')+kv('Résultat avant impôt','10 000 €')+kv('Impôt sur les sociétés (15 %)','−1 500 €')+'</div>';
  else if (i===2) h+='Novembre 2025 : la patronne commande 40 000 € de stock pour Noël, payé à la commande. En banque : 25 000 €, découvert autorisé : 10 000 €. Les clients paieront en décembre.</p></div></div>';
  else h+='Tu crées une <b>SAS</b> : tu en es président·e, assimilé·e salarié·e (bonne protection sociale, mais pas de chômage si la boîte coule). Ton financement : ton épargne, un <b>prêt d’honneur</b> à 0 % (10 000 € au plus) et la banque (au plus 2 fois ton apport). Dernière étape : un prévisionnel. Il sera comparé au réel fin 2026.</p></div></div>';
  h+='<p class="sub" style="font-weight:600;color:var(--ink)">'+T.q+'</p><div class="sec">';
  if (T.fc) h+=tutoFcOpts().map(function(o){ return '<button class="opt" data-tfc="'+o[1]+'" aria-pressed="'+(D.tutoFc===o[1])+'"><span class="e">'+(o[0]==='Prudent'?'🐢':o[0]==='Central'?'🎯':'🚀')+'</span><span><b>'+o[0]+' · '+eur(o[1])+'</b><small>'+(o[0]==='Central'?'Ce que donne le marché de ta ville, au prix du marché.':o[0]==='Prudent'?'Un quart de moins : de la marge pour les mauvaises surprises.':'40 % de plus : il faudra une belle promotion et un bon accueil.')+'</small></span></button>'; }).join('');
  else h+=T.a.map(function(a,k){ return '<button class="opt" data-tq="'+k+'" aria-pressed="'+(D.tq===k)+'"><span><b>'+a[0]+'</b></span></button>'; }).join('');
  h+='</div>';
  if (!T.fc&&D.tq!==undefined&&D.tq!==null) h+='<div class="card pad"><p class="note" style="font-size:14px;color:var(--ink)">'+(T.a[D.tq][1]?'✅ '+T.ok:'💡 '+T.ko)+'</p></div>';
  var can=T.fc?!!D.tutoFc:(D.tq!==undefined&&D.tq!==null);
  h+='<button class="btn" id="tu-next" style="margin-top:auto"'+(can?'':' disabled')+'><span>'+(i<3?'Continuer':'Retour en janvier 2026')+'</span></button>'+(tutoDone()?'<button class="btn ghost" id="tu-skip"><span>Passer le tutoriel</span></button>':'');
  return h; }
function trial(fn){ var o=ST; try{ newGame(D); var b=createBiz({name:D.name,prod:D.prod||'cafe',put:D.put===null?undefined:D.put,honor:D.honor,bank:D.bank,study:D.study}); return fn(b); } finally { ST=o; } }
// Ce que dirait l’étude de marché : l’accueil de chaque produit de départ, tiré par la graine de la partie (à ±7 % du vrai).
function studyEst(){ var o=ST; try{ newGame(D); return ST.fits.e; } finally { ST=o; } }
function renderMake(){
  var id=FLOW[mk], cy=CITIES[D.city], h='<div class="steps">'+(mk>0?'<button class="back" id="mk-back" aria-label="Étape précédente">←</button>':'<button class="back" id="mk-home" aria-label="Écran titre">✕</button>');
  for (var i=0;i<FLOW.length-1;i++) h+='<i class="'+(i<=mk?'on':'')+'"></i>'; h+='</div>';
  var G=function(s){ var o=ST; ST={sexe:D.sexe,city:D.city}; var r=gz(s); ST=o; return r; };
  if (id==='format'){
    h+='<span class="lab">Étape 2 · Ta partie</span><h1>Combien de temps ?</h1><p class="sub">Chaque format a son propre classement. En Rapide ou en Standard, tu pourras continuer jusqu’à la retraite à la fin.</p><div class="sec">'+FMT_K.map(function(k){ var F=FORMATS[k]; return '<button class="opt" data-fmt="'+k+'" aria-pressed="'+(D.fmt===k)+'"><span class="e">'+F.e+'</span><span><b>'+F.n+(k==='standard'?' (conseillé)':'')+'</b><small>'+F.d+'</small></span></button>'; }).join('')+'</div>';
  } else if (id==='tuto'){ h+=tutoH();
  } else if (id==='qui'){ if (!D.pseudo) D.pseudo=PSEUDOS[D.sexe][0];
    h+='<span class="lab">Étape 1 · Toi</span><h1>Qui es-tu ?</h1><div class="grid2">'+['h','f'].map(function(s){return '<button class="opt" data-sx="'+s+'" aria-pressed="'+(D.sexe===s)+'" style="flex-direction:column;text-align:center"><span class="e" style="width:72px;height:72px">'+avatar(s,72)+'</span><b>'+(s==='h'?'Un homme':'Une femme')+'</b></button>';}).join('')+'</div>'+
      '<label class="lab" for="pseudo">Ton pseudo</label><div class="field"><input id="pseudo" maxlength="18" autocomplete="off" value="'+esc(D.pseudo)+'"><button class="dice" id="dice" aria-label="Pseudo au hasard">🎲</button></div>'+
      '<p class="sub">Janvier 2026. Tu as 22 ans et une idée de marque.</p><button class="btn" id="mk-next" style="margin-top:auto"><span>Continuer</span></button>';
  } else if (id==='ville'){
    h+='<span class="lab">Étape 3 · Ta ville</span><h1>Où lances-tu ta boîte ?</h1><p class="sub">Ta ville est ton premier marché. Elle fixe aussi ton loyer et celui de ton local.</p><div class="sec">'+Object.keys(CITIES).map(function(k){ var c=CITIES[k]; return '<button class="opt" data-city="'+k+'"><span class="e">'+CITY_E[k]+'</span><span><b>'+c.n+'</b><small>'+c.d+'</small>'+chipsH([['Studio '+eur(c.rent.studio),c.rent.studio>700?'r':''],['Local '+eur(c.rent.t2)+' / mois',c.rent.t2>900?'r':'']])+'</span></button>'; }).join('')+'</div>';
  } else if (id==='profil'){
    h+='<span class="lab">Étape 4 · Ton parcours</span><h1>D’où viens-tu ?</h1><p class="sub">Un petit avantage de départ, jamais un plafond.</p><div class="sec">'+Object.keys(STARTS).map(function(k){ var p=STARTS[k]; return '<button class="opt" data-start="'+k+'"><span class="e">'+p.e+'</span><span><b>'+p.n+'</b><small>'+G(p.d)+'</small>'+chipsH([['Épargne '+eur(p.sav),p.sav>3000?'g':'']].concat(p.stu?[['Prêt étudiant '+eur(p.stu),'r']]:[]))+'</span></button>'; }).join('')+'</div>';
  } else if (id==='maison'){
    h+='<span class="lab">Étape 5 · Logement</span><h1>Où habites-tu à '+cy.n+' ?</h1><p class="sub">Ton loyer pèse sur le salaire que ta boîte devra te verser.</p><div class="sec">'+[['parents','Pas de loyer : tu participes 100 € par mois. Ta liberté en prend un coup.',[['0 € de loyer','g'],['Humeur −','r']]],['coloc','Une chambre dans une grande colocation.',[[eur(cy.rent.coloc)+' charges comprises','o'],['Humeur +','g']]],['studio','Un studio rien qu’à toi.',[[eur(cy.rent.studio)+' charges comprises','r'],['Liberté','g']]]].map(function(x){return '<button class="opt" data-home="'+x[0]+'"><span class="e">'+HOMES[x[0]].e+'</span><span><b>'+HOMES[x[0]].t+'</b><small>'+x[1]+'</small>'+chipsH(x[2])+'</span></button>';}).join('')+'</div>';
  } else if (id==='secteur'){
    h+='<span class="lab">Étape 6 · Ton secteur</span><h1>Quelle boîte ?</h1><p class="sub">Quatre secteurs très différents. Le premier est ouvert, les autres arrivent.</p><div class="sec">'+Object.keys(SECTORS).map(function(k){ var s=SECTORS[k]; return '<button class="opt" data-sector="'+k+'"'+(s.on?'':' disabled style="opacity:.55;cursor:default"')+'><span class="e">'+s.e+'</span><span><b>'+s.n+'</b><small>'+(s.on?s.d:'Bientôt ('+s.d.replace('.','')+').')+'</small>'+chipsH([[s.tag,s.on?'g':'']])+'</span></button>'; }).join('')+'</div>';
  } else if (id==='produit'){ var S=SECTORS[D.sector];
    h+='<span class="lab">Étape 7 · Ton produit</span><h1>Que vends-tu ?</h1><p class="sub">Tu choisiras ensuite ton positionnement, tes fournisseurs et ton prix, chaque trimestre. Certains produits prennent moins bien que d’autres : tu le sauras après deux trimestres de ventes, ou tout de suite avec une étude de marché.</p>'+
      '<button class="btn ghost sm" id="study" aria-pressed="'+!!D.study+'"><span>'+(D.study?'✓ Étude de marché commandée · 2 000 € payés par ta boîte':'🔎 Commander une étude de marché · 2 000 €')+'</span></button><div class="sec">'+(function(){ var E=D.study?studyEst():null; return startProds().map(function(k){ var p=S.prods[k], ch=[['Prix de marché '+eur(p.p)+' / '+p.u,''],['Coût ≈ '+String(p.c).replace('.',',')+' €','o']];
        if (E) ch.push(['Étude : accueil '+(E[k]>=1?'+':'−')+Math.round(Math.abs(E[k]-1)*100)+' % (±7 %)',E[k]>=1?'g':'r']); return '<button class="opt" data-prod="'+k+'"><span class="e">'+p.e+'</span><span><b>'+p.n+'</b><small>'+p.d+'</small>'+chipsH(ch)+'</span></button>'; }).join(''); })()+'</div>';
  } else if (id==='argent'){ var P=STARTS[D.start];
    if (!D.name) D.name=BIZN[D.seed%BIZN.length]; if (D.put===null) D.put=P.sav; if (D.honor===undefined) D.honor=0;
    h+='<span class="lab">Étape 8 · Financement</span><h1>Ton apport</h1><p class="sub">Jamais tes parents : ton épargne, un prêt d’honneur et la banque.</p>'+
      '<label class="lab" for="bname">Nom de ta boîte</label><div class="field"><input id="bname" maxlength="26" autocomplete="off" value="'+esc(D.name)+'"><button class="dice" id="bdice" aria-label="Nom au hasard">🎲</button></div>'+
      '<div class="card pad sec"><label class="lab" for="f-put">Ton épargne apportée (sur '+eur(P.sav)+')</label><input type="range" id="f-put" min="0" max="'+P.sav+'" step="100" value="'+D.put+'">'+kv('Apport','<span id="f-put-v"></span>')+
      '<label class="lab" for="f-hon">Prêt d’honneur · 0 %, sans garantie, 10 000 € au plus</label><input type="range" id="f-hon" min="0" max="'+HONOR_MAX+'" step="500" value="'+D.honor+'">'+kv('Prêt d’honneur','<span id="f-hon-v"></span>')+
      '<label class="lab" for="f-bank">Prêt bancaire · 5,5 % sur 5 ans, 2 fois ton apport au plus</label><input type="range" id="f-bank" min="0" max="'+bankMaxD()+'" step="500" value="'+D.bank+'">'+kv('Prêt bancaire','<span id="f-bank-v"></span>')+
      '<div id="f-sum"></div><p class="note">Le prêt d’honneur est à toi (remboursé sur 5 ans par ton budget perso), tu l’apportes au capital. Le prêt bancaire est à ta société.</p></div>'+
      '<button class="btn" id="mk-next" style="margin-top:auto"><span>Continuer</span></button>';
  } else {
    h+='<span class="lab">Récapitulatif</span><div style="display:flex;gap:14px;align-items:center"><span style="width:72px;height:72px;border-radius:16px;overflow:hidden;flex:none">'+avatar(D.sexe,72)+'</span><div style="min-width:0"><h1 style="overflow-wrap:anywhere">'+esc(D.name)+'</h1><p class="sub">'+esc(D.pseudo)+' · 22 ans · '+cy.n+' · janvier 2026</p></div></div><div class="card pad">'+trial(function(B){ var P=SECTORS.commerce.prods[B.prod]; return kv('Produit',P.e+' '+P.n)+kv('Positionnement','Milieu de gamme (tu pourras changer)')+(D.study?kv('Étude de marché','accueil '+pct(B.lines[B.prod].fitEst-1,0)+' (±7 %)'):'')+kv('Trésorerie de départ',eur(B.cash))+kv('Stock de lancement',Math.round(stockN(B))+' '+P.us+' · '+eur(stockV(B)))+(B.bank?kv('Prêt bancaire',eur(B.bank.left)+' · '+eur(B.bank.pmt)+' par trimestre'):'')+kv('Ton salaire de départ',eur(B.pay)+' net par mois')+kv('Ton budget perso',sgn(monthRest())+' par mois',monthRest()>=0?'up':'dn'); })+'</div>'+
      '<p class="note">Format Standard : 20 ans, 80 trimestres. Chaque trimestre : tableau de bord, décisions, résultat. Chaque fin d’année : tes comptes et ta vie perso.</p>'+
      '<button class="btn gold" id="go" style="margin-top:auto"><span>Créer ma boîte</span></button>';
  }
  $('make').innerHTML=h; $('make').scrollTop=0; bindMake(id); }
function bankMaxD(){ var P=STARTS[D.start]; return Math.floor(BANK_LEV*((D.put===null?P.sav:D.put)+(D.honor||0))/500)*500; }
function bindMake(id){
  var b=$('mk-back'); if (b) b.addEventListener('click',function(){ if (FLOW[mk]==='tuto'&&D.tu>0){ D.tu--; D.tq=null; renderMake(); return; } mk--; renderMake(); });
  var hm=$('mk-home'); if (hm) hm.addEventListener('click',renderTitle);
  var nx=$('mk-next');
  if (id==='qui'){
    document.querySelectorAll('[data-sx]').forEach(function(x){ x.addEventListener('click',function(){ var was=D.sexe; D.sexe=x.dataset.sx; if (PSEUDOS[was].indexOf(D.pseudo)>=0) D.pseudo=PSEUDOS[D.sexe][0]; renderMake(); }); });
    $('pseudo').addEventListener('input',function(e){ D.pseudo=e.target.value; });
    $('dice').addEventListener('click',function(){ var L=PSEUDOS[D.sexe]; D.pseudo=L[(L.indexOf(D.pseudo)+1)%L.length]; $('pseudo').value=D.pseudo; });
    nx.addEventListener('click',function(){ D.pseudo=(D.pseudo||'').trim(); if (!D.pseudo){ shake($('pseudo')); return; } mk++; renderMake(); }); }
  if (id==='format') document.querySelectorAll('[data-fmt]').forEach(function(x){ x.addEventListener('click',function(){ D.fmt=x.dataset.fmt; mk++; renderMake(); }); });
  if (id==='tuto'){
    document.querySelectorAll('[data-tq]').forEach(function(x){ x.addEventListener('click',function(){ D.tq=+x.dataset.tq; renderMake(); }); });
    document.querySelectorAll('[data-tfc]').forEach(function(x){ x.addEventListener('click',function(){ D.tutoFc=+x.dataset.tfc; renderMake(); }); });
    $('tu-next').addEventListener('click',function(){ D.tq=null; if ((D.tu||0)<3){ D.tu=(D.tu||0)+1; renderMake(); return; } store(KEY+'-tuto','1'); D.tu=0; mk++; renderMake(); });
    var sk=$('tu-skip'); if (sk) sk.addEventListener('click',function(){ D.tq=null; D.tu=0; D.tutoFc=0; mk++; renderMake(); }); }
  if (id==='ville') document.querySelectorAll('[data-city]').forEach(function(x){ x.addEventListener('click',function(){ D.city=x.dataset.city; mk++; renderMake(); }); });
  if (id==='profil') document.querySelectorAll('[data-start]').forEach(function(x){ x.addEventListener('click',function(){ D.start=x.dataset.start; D.put=null; D.bank=0; mk++; renderMake(); }); });
  if (id==='maison') document.querySelectorAll('[data-home]').forEach(function(x){ x.addEventListener('click',function(){ D.home=x.dataset.home; mk++; renderMake(); }); });
  if (id==='secteur') document.querySelectorAll('[data-sector]').forEach(function(x){ x.addEventListener('click',function(){ if (!SECTORS[x.dataset.sector].on) return; D.sector=x.dataset.sector; mk++; renderMake(); }); });
  if (id==='produit') $('study').addEventListener('click',function(){ D.study=!D.study; renderMake(); });
  if (id==='produit') document.querySelectorAll('[data-prod]').forEach(function(x){ x.addEventListener('click',function(){ D.prod=x.dataset.prod; mk++; renderMake(); }); });
  if (id==='argent'){ var rp=$('f-put'), rh=$('f-hon'), rb=$('f-bank');
    var upd=function(){ D.put=+rp.value; D.honor=+rh.value; rb.max=bankMaxD(); D.bank=Math.min(+rb.value,bankMaxD()); [rp,rh,rb].forEach(rangeFill);
      $('f-put-v').textContent=eur(D.put); $('f-hon-v').textContent=D.honor?eur(D.honor)+' · '+eur(D.honor/HONOR_N)+' par mois':'Aucun'; $('f-bank-v').textContent=D.bank?eur(D.bank)+' · '+eur(qpay(D.bank,BANK_RATE,BANK_NQ))+' par trimestre':'Aucun';
      var ok=D.put+D.honor>=1000;
      $('f-sum').innerHTML=ok?trial(function(B){ var P=SECTORS.commerce.prods[B.prod]; return kv('Stock de lancement',Math.round(stockN(B))+' '+P.us+' · '+eur(-stockV(B)))+kv('Frais de création (statuts, site)',eur(-SECTORS.commerce.launch))+(D.study?kv('Étude de marché',eur(-SECTORS.commerce.study.cost)):'')+'<div class="kv tot"><span>Trésorerie de départ</span><b class="'+(B.cash>=0?'up':'dn')+'">'+eur(B.cash)+'</b></div>'+kv('Ton budget perso du mois',sgn(monthRest()),monthRest()>=0?'up':'dn'); }):'<p class="note" style="color:var(--red)">Il faut au moins 1 000 € d’apport (épargne et prêt d’honneur).</p>';
      nx.disabled=!ok; };
    [rp,rh,rb].forEach(function(r){ r.addEventListener('input',upd); }); upd();
    $('bname').addEventListener('input',function(e){ D.name=e.target.value; });
    $('bdice').addEventListener('click',function(){ D.name=BIZN[(BIZN.indexOf(D.name)+1)%BIZN.length]; $('bname').value=D.name; });
    nx.addEventListener('click',function(){ D.name=(D.name||'').trim(); if (!D.name){ shake($('bname')); return; } mk++; renderMake(); }); }
  if (id==='recap') tap($('go'),function(){ confirmSheet('Créer '+D.name,trial(function(B){ return kv('Ton épargne apportée',eur(D.put===null?STARTS[D.start].sav:D.put))+(D.honor?kv('Prêt d’honneur',eur(D.honor)+' · '+eur(D.honor/HONOR_N)+' par mois sur 5 ans'):'')+(B.bank?kv('Prêt bancaire de ta société',eur(B.bank.left)+' · '+eur(B.bank.pmt)+' par trimestre'):'')+(D.study?kv('Étude de marché',eur(-SECTORS.commerce.study.cost)):'')+kv('Trésorerie de départ',eur(B.cash))+kv('Ton salaire de départ',eur(B.pay)+' net par mois'); })+
      '<p class="note">Ton argent est engagé : en cas de faillite, ton apport est perdu et les prêts restent à rembourser.</p>','Confirmer la création',function(){ newGame(D); createBiz({name:D.name,prod:D.prod,put:D.put,honor:D.honor,bank:D.bank,study:D.study}); save(); bills($('make'),10); setTimeout(function(){ go('biz'); },RM?0:350); },'gold'); });
}

