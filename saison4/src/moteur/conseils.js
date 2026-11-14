/* ===== MOTEUR : conseils (purs, sans hasard) ===== */
function bizTips(){ var B=ST.biz, L=[]; if (!B) return L; var r=B.last, F=bizValue(B);
  var fx=monthlyFixed(B), mo=B.cash>0?B.cash/fx:0, nz=nextZone(B);
  if (mo<2) L.push(['Ta trésorerie est courte','Il te reste '+String(Math.round(mo*10)/10).replace('.',',')+' mois de charges fixes. Une grosse commande ou un mauvais trimestre, et c’est le découvert. Commande moins à la fois ou baisse ton salaire le temps de te refaire.']);
  if (r&&r.lostStock>0) L.push(['Tu as manqué de stock','Une rupture, ce sont des ventes perdues et des clients déçus. Commande un peu plus, ou chez un fournisseur qui livre dans le trimestre.']);
  if (r&&r.lostCap>0) L.push(['Ton équipe ne suit plus','Ta demande dépasse ce que vous pouvez préparer. Embauche un·e employé·e logistique, ou passe plus de ton temps sur la production.']);
  if (lineKeys(B).some(function(p){ return B.lines[p].lots.some(function(l){return l.age>=3;}); })) L.push(['Du stock qui dort','Un invendu de plus d’un an perd la moitié de sa valeur. Les soldes de janvier et de juillet servent à ça.']);
  var hb=B.hist.slice(-8); if (hb.length>=8){ var b0=bfrOf(B), ca=sum(hb.slice(-4),function(h){return h.ca;}), ca0=sum(hb.slice(0,4),function(h){return h.ca;}); if (ca0>0&&b0>ca*.35) L.push(['Ton BFR grossit','Ton activité immobilise '+eur(b0)+', plus d’un tiers de ton chiffre d’affaires annuel. Regarde tes commandes : de l’argent dort dans les cartons.']); }
  if (r&&r.ca>0&&r.ebe/r.ca<.08&&r.ebe>0) L.push(['Une marge fragile','Un EBE à '+Math.round(r.ebe/r.ca*100)+' % du chiffre d’affaires ne laisse aucune place à un imprévu.']);
  if (staffOf(B.team)>8*(1+B.team.man)) L.push(['Trop de monde sans encadrement','Au-delà de 8 personnes par chef·fe d’équipe, chacun perd en efficacité.']);
  var lz=openZones(B).pop(); if (nz&&notOf(B.zones[lz])>2.2) L.push(['On te connaît '+zoneIn(lz).replace(/^dans |^en |^à /,'là : '),'Ta notoriété y est forte. La croissance viendra maintenant d’une nouvelle zone ('+lc(SEC(B).zones[nz].n)+'), d’un nouveau canal ou d’un nouveau produit.']);
  if (B.last&&B.last.fitEff){ for (var p in B.last.fitEff) if (B.lines[p]&&B.lines[p].known&&B.last.fitEff[p]<-.12){ L.push(['Ton produit plaît moins que prévu',PRODK(B,p).n+' : −'+Math.round(-B.last.fitEff[p]*100)+' % de demande. Tu peux le remplacer par un autre produit (onglet Entreprise, « Ta gamme »), changer de positionnement, ou lancer un deuxième produit.']); break; } }
  if (B.last&&B.last.war&&B.last.war.length) L.push(['Guerre des prix','Tes concurrents suivent tes baisses de prix. Plus tu casses, plus ils cassent : ton avantage fond et ta marge avec.']);
  if (B.threat) L.push(['Un concurrent arrive','Il s’installe '+zoneIn(B.threat.z)+' le trimestre prochain. Ta notoriété et la qualité t’aideront à garder tes clients.']);
  return L; }
function tipsFor(tab){ var L=[], B=budget();
  if (tab==='biz') L=bizTips().concat([['Le prévisionnel','Il donne une fourchette, jamais un chiffre exact : la demande a sa part de hasard.'],['« Pourquoi ? »','Après chaque trimestre, il décompose ce qui a fait bouger tes ventes, ta marge et ta trésorerie.']]);
  if (tab==='home'){ if (ST.ev) L.push(['La décision de l’année','Elle t’attend juste en dessous. Tu ne peux pas clôturer l’année sans l’avoir prise.']);
    L.push(['Un trimestre, trois écrans','Le tableau de bord, tes décisions (ou « Garder mes réglages »), puis le résultat et son « Pourquoi ? ». Après le T4 : les comptes de l’année et ta vie perso.']); }
  if (tab==='budget'){ if (B.rest<0) L.push(['Ton budget est dans le rouge','Chaque mois coûte '+eur(-B.rest)+' de plus que ce qui rentre. Ton Livret A comblera le trou, puis la banque te prêtera à 6,5 %.']);
    L.push(['Salaire ou dividendes ?','Un salaire coûte environ 1,8 fois son montant net à ta société, mais il est régulier. Un dividende se prend sur le bénéfice après impôt sur les sociétés, puis il est taxé à 31,4 %.']); }
  if (tab==='profil') L.push(['Les niveaux','Chaque année jouée, chaque décision et chaque succès donnent de l’expérience.']);
  return L.slice(0,3); }

/* ===== MOTEUR : rang final ===== */
// Rang final selon le score et le format (seuils FORMATS[…].rk : un classement par format, jamais mélangés).
var RANKS=[['🥉','Petit·e commerçant·e'],['🥈','Patron·ne de PME'],['🥇','Belle réussite'],['🏆','Baron·ne de la Corbeille'],['👑','Légende de la Corbeille']];
function rankOf(score,fmt){ var t=FORMATS[fmt||ST.fmt].rk, i=0; while (i<t.length&&score>=t[i]) i++; return RANKS[i]; }
