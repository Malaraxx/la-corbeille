/* ===== MOTEUR : événements d'entreprise (cahier unique §4.2) ===== */
// 0 ou 1 par trimestre (environ 1 sur 3), tiré à la fin du trimestre pour le suivant : un dilemme en versus ou un pari au curseur,
// avec les effets chiffrés affichés avant le choix. Jamais deux fois le même en 5 ans. Filtrés par la taille de la boîte, ses zones,
// ses canaux et son équipe. Certains ouvrent un dossier en cours (ST.bdoss) qui se dénoue 1 à 3 ans plus tard, avec une nouvelle entre les deux.
// safe : le choix prudent (bots raisonnable, premium, radin, pilote automatique et « Passer des années ») ; l'autre est le choix risqué (bot agressif).
// Les montants sont des ordres de grandeur du jeu, proportionnés au chiffre d'affaires de la boîte (aucun n'est un chiffre officiel).
// QEV_K : échelle des montants (valeur du jeu, calibrée par balance:s4) ; QEV_Q0 : les 3 premiers trimestres d’une boîte sont calmes ;
// aucun événement quand la trésorerie est sous un mois de charges fixes (on n’accable pas une boîte déjà au bord du découvert).
var QEV_P=.4, QEV_GAP=5, QEV_K=.4, QEV_Q0=3;
var QFAM={clients:'CLIENTS',fournisseurs:'FOURNISSEURS',equipe:'ÉQUIPE',concurrence:'CONCURRENCE',etat:'ÉTAT',chance:'COUP DU SORT',argent:'ARGENT'};
// Outils des effets
function caYear(B){ var H=B.hist.slice(-4); return Math.max(40000*ST.cpi,sum(H,function(h){return h.ca;})*(H.length?4/H.length:1)); }
function rd(x){ return Math.max(100,Math.round(x*QEV_K/100)*100); }
// Une charge ou un produit exceptionnel, payé tout de suite et compté dans le résultat du prochain trimestre (x < 0 : une charge).
function bHit(B,x){ if (!x) return; x=Math.round(x*100)/100; bizCash(x,'evenement',B); B.adj=B.adj||{c:0,l:0}; B.adj.c-=x; }
// Un effet pendant n trimestres : dem (demande), cost (coût d'achat), qual (qualité), cap (capacité), px (prix encaissé), od (découvert autorisé),
// revreach (portée des revendeurs), revtake (ce que tu gardes sur leurs ventes).
function bMod(B,k,f,n,lab){ (B.mods=B.mods||[]).push({k:k,f:f,n:n,lab:lab}); }
function modF(B,k){ var f=1; (B.mods||[]).forEach(function(m){ if (m.k===k) f*=m.f; }); return f; }
function bN(B,d,zs){ openZones(B).forEach(function(z){ if (!zs||zs.indexOf(z)>=0){ var Zs=B.zones[z]; Zs.N=clamp(Zs.N+d,0,SECTORS.commerce.N.max); } }); }
function bTeam(B,r,d){ B.team[r]=Math.max(0,B.team[r]+d); if (B.dec&&B.dec.team) B.dec.team[r]=B.team[r]; }
// Un dossier d'entreprise : o = {t, e, d (années), s ([[an, texte]] : nouvelles intermédiaires), o ([[proba, montant, texte]])}.
function bDoss(B,o){ (ST.bdoss=ST.bdoss||[]).push({uid:(ST.flags.duid=(ST.flags.duid||0)+1),biz:B.name,born:B.born,e:o.e||'📁',t:o.t,open:ST.year,due:ST.year+o.d,steps:o.s||[],o:o.o,last:o.n||''}); }
function fill(s,P){ return String(s).replace(/\{(\w+)\}/g,function(_,k){ var v=P[k]; return typeof v==='number'?eur(v):v===undefined?'':v; }); }
function hasStaff(B){ return staffOf(B.team)>0; }
function stockAll(B){ return stockN(B); }
function QE(o){ return o; }

var QEVS=[
 /* ---------- clients ---------- */
 QE({id:'chaine',f:'clients',e:'🏬',c:function(B){ return B.ch.rev; },mk:function(B){ return {}; },
  t:'Une chaîne de magasins veut ta marque partout',p:'Elle double tes volumes chez les revendeurs pendant un an, mais exige 15 % de remise en plus.',safe:'b',
  a:{e:'🤝',t:'Signer',fx:'Ventes des revendeurs ×2 pendant 4 trimestres · tu gardes 15 % de moins sur ces ventes',run:function(B){ bMod(B,'revreach',2,4,'Contrat avec une chaîne'); bMod(B,'revtake',.85,4,'Contrat avec une chaîne'); return 'Contrat signé : ta marque entre dans toute la chaîne.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Rien ne change',run:function(){ return 'Tu gardes tes marges.'; }}}),
 QE({id:'impaye',f:'clients',e:'🧾',c:function(B){ return B.ch.rev&&recvV(B)>1000*ST.cpi; },mk:function(B){ var a=rd(Math.max(1500*ST.cpi,recvV(B)*.4)); return {a:a,b:rd(a*.8),c:rd(500*ST.cpi)}; },
  t:'Un revendeur ne te paie pas',p:'Il te doit {a} et ne répond plus. Son magasin est en difficulté.',safe:'b',
  a:{e:'⚖️',t:'Lancer un recouvrement',fx:'−{c} de frais d’huissier · 6 chances sur 10 de récupérer {b} d’ici deux ans',run:function(B,P){ bHit(B,-P.c); bHit(B,-P.a); bDoss(B,{e:'⚖️',t:'Recouvrement contre ton revendeur',d:2,s:[[1,'L’huissier a retrouvé ton revendeur : une audience est fixée.']],o:[[.6,P.b,'Le tribunal t’a donné raison : ton revendeur paie.'],[.4,0,'Ton revendeur est en liquidation : tu ne reverras rien.']]}); return 'Le dossier est ouvert.'; }},
  b:{e:'✂️',t:'Passer en perte',fx:'−{a} tout de suite, l’affaire est close',run:function(B,P){ bHit(B,-P.a); return 'Créance passée en perte.'; }}}),
 QE({id:'bad_buzz',f:'clients',e:'📱',c:function(B){ return B.hist.length>=2; },mk:function(B){ return {a:rd(caYear(B)*.01+300*ST.cpi)}; },
  t:'Une cliente mécontente publie une vidéo',p:'200 000 vues : elle montre un produit abîmé à la livraison.',safe:'a',
  a:{e:'💬',t:'Rembourser et répondre publiquement',fx:'−{a} · notoriété +0,1',run:function(B,P){ bHit(B,-P.a); bN(B,.1); return 'Ta réponse est saluée : la vidéo tourne en ta faveur.'; }},
  b:{e:'🙈',t:'Ne rien dire',fx:'Notoriété −0,2 partout',run:function(B){ bN(B,-.2); return 'Les commentaires s’enveniment. Ton image en prend un coup.'; }}}),
 QE({id:'concept_store',f:'clients',e:'🛍️',c:function(B){ return stockAll(B)>200; },mk:function(B){ var n=Math.round(Math.min(stockAll(B)*.4,600)/10)*10; return {n:String(n),q:n,a:rd(n*pmOf(B)*.6)}; },
  t:'Un concept-store te commande d’un coup',p:'Il veut {n} unités, à 60 % du prix public, payées tout de suite.',safe:'a',
  a:{e:'📦',t:'Accepter',fx:'+{a} de ventes · {n} unités sortent du stock',run:function(B,P){ var c=0, left=P.q; lineKeys(B).forEach(function(p){ var t=Math.min(left,stockN(B,p)); if (t>0){ c+=takeStock(B,p,t); left-=t; } }); bHit(B,P.a); B.adj.l=(B.adj.l||0)+c; return 'Commande livrée.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Tu gardes ton stock pour tes clients',run:function(){ return 'Tu gardes ton stock.'; }}}),
 QE({id:'cadeaux_entreprise',f:'clients',e:'🎁',c:function(B){ return B.hist.length>=3; },mk:function(B){ return {a:rd(caYear(B)*.04),b:rd(caYear(B)*.015)}; },
  t:'Une entreprise veut des coffrets pour ses salariés',p:'Des coffrets personnalisés à ton nom pour Noël : un beau chiffre, mais ton équipe sera débordée.',safe:'a',
  a:{e:'🎁',t:'Accepter',fx:'+{a} de ventes, −{b} d’achats · capacité −20 % ce trimestre',run:function(B,P){ bHit(B,P.a-P.b); bMod(B,'cap',.8,1,'Coffrets à préparer'); return 'Coffrets livrés à temps, de justesse.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Rien ne change',run:function(){ return 'Une autre marque prend la commande.'; }}}),
 QE({id:'celebrite',f:'clients',e:'🌟',c:function(B){ return true; },mk:function(B){ return {a:rd(600*ST.cpi)}; },
  t:'Une célébrité porte ta marque sans contrat',p:'Elle apparaît dans une émission avec ton produit. Personne ne t’a prévenu·e.',safe:'a',
  a:{e:'📦',t:'Lui envoyer toute la collection',fx:'−{a} · notoriété +0,4 dans ta ville et ta région',run:function(B,P){ bHit(B,-P.a); bN(B,.4,['ville','region']); return 'Elle poste une photo de remerciement.'; }},
  b:{e:'🙂',t:'Profiter sans rien faire',fx:'Notoriété +0,1',run:function(B){ bN(B,.1); return 'Un joli coup de projecteur.'; }}}),
 /* ---------- fournisseurs ---------- */
 QE({id:'hausse_fournisseur',f:'fournisseurs',e:'📈',c:function(B){ return true; },mk:function(B){ var k=Math.round(4+rnd()*5); return {k:String(k),f:1+k/100,a:rd(caYear(B)*.012)}; },
  t:'Ton fournisseur augmente ses prix de {k} %',p:'Il invoque le coût des matières et de l’énergie.',safe:'a',
  a:{e:'🤝',t:'Accepter',fx:'Coût d’achat +{k} % pendant 2 trimestres',run:function(B,P){ bMod(B,'cost',P.f,2,'Hausse du fournisseur'); return 'Tu acceptes la hausse.'; }},
  b:{e:'🔍',t:'Changer de fournisseur',fx:'−{a} de démarches · 3 chances sur 10 que la qualité baisse un an',run:function(B,P){ bHit(B,-P.a); if (rnd()<.3){ bMod(B,'qual',.9,4,'Nouveau fournisseur décevant'); return 'Le nouveau fournisseur est moins bon que prévu.'; } return 'Nouveau fournisseur : même qualité, ancien prix.'; }}}),
 QE({id:'lot_defectueux',f:'fournisseurs',e:'🧪',c:function(B){ return stockAll(B)>100; },mk:function(B){ var n=Math.round(stockAll(B)*.15); return {n:String(n),q:n}; },
  t:'Un lot défectueux dans ton stock',p:'{n} unités ont un défaut. Ton fournisseur refuse de les reprendre.',safe:'a',
  a:{e:'🗑️',t:'Tout rappeler et détruire',fx:'{n} unités perdues, ton image intacte',run:function(B,P){ var c=0, left=P.q; lineKeys(B).forEach(function(p){ var t=Math.min(left,stockN(B,p)); if (t>0){ c+=takeStock(B,p,t); left-=t; } }); B.adj=B.adj||{c:0,l:0}; B.adj.l+=c; return 'Lot détruit : tu perds '+eur(c)+' de stock.'; }},
  b:{e:'🏷️',t:'Les vendre quand même',fx:'Qualité −10 % pendant 2 trimestres · notoriété −0,15',run:function(B){ bMod(B,'qual',.9,2,'Lot défectueux vendu'); bN(B,-.15); return 'Les retours affluent.'; }}}),
 QE({id:'exclusivite',f:'fournisseurs',e:'✍️',c:function(B){ return B.hist.length>=4; },mk:function(B){ return {a:rd(caYear(B)*.06)}; },
  t:'Ton fournisseur te propose l’exclusivité',p:'−10 % sur tes achats pendant 3 ans, si tu ne commandes que chez lui.',safe:'b',
  a:{e:'✍️',t:'Signer pour 3 ans',fx:'Coût d’achat −10 % pendant 3 ans · 1 risque sur 4 qu’il défaille (−{a})',run:function(B,P){ bMod(B,'cost',.9,12,'Exclusivité fournisseur'); bDoss(B,{e:'✍️',t:'Exclusivité avec ton fournisseur',d:2,s:[[1,'Ton fournisseur exclusif a des retards de paiement chez ses propres fournisseurs.']],o:[[.25,-P.a,'Ton fournisseur exclusif a fait faillite : rupture et commandes d’urgence.'],[.75,0,'Ton fournisseur exclusif tient ses engagements.']]}); return 'Exclusivité signée.'; }},
  b:{e:'🙅',t:'Rester libre',fx:'Rien ne change',run:function(){ return 'Tu gardes la main sur tes achats.'; }}}),
 QE({id:'conteneur',f:'fournisseurs',e:'🚢',c:function(B){ return pipeN(B)>0||(B.dec&&B.dec.sup==='as'); },mk:function(B){ return {a:rd(caYear(B)*.015+500*ST.cpi)}; },
  t:'Ton conteneur est bloqué au port',p:'Une grève des dockers : ta marchandise attend sur le quai.',safe:'a',
  a:{e:'✈️',t:'Payer un transport express',fx:'−{a}',run:function(B,P){ bHit(B,-P.a); return 'La marchandise arrive à temps.'; }},
  b:{e:'⏳',t:'Attendre',fx:'Demande servie −10 % ce trimestre (rayons à moitié vides)',run:function(B){ bMod(B,'dem',.9,1,'Conteneur bloqué'); return 'Tu attends la fin de la grève.'; }}}),
 QE({id:'matieres',f:'fournisseurs',e:'🧶',c:function(B){ return true; },mk:function(B){ return {a:rd(caYear(B)*.02)}; },
  t:'Les matières premières flambent',p:'Ton fournisseur propose de bloquer ses prix si tu paies une avance.',safe:'a',
  a:{e:'🔒',t:'Bloquer les prix',fx:'−{a} d’avance non remboursable · prix inchangés',run:function(B,P){ bHit(B,-P.a); return 'Prix bloqués pour un an.'; }},
  b:{e:'🎲',t:'Suivre le marché',fx:'Coût d’achat +6 % pendant 2 trimestres',run:function(B){ bMod(B,'cost',1.06,2,'Flambée des matières'); return 'Tu paieras le prix du marché.'; }}}),
 QE({id:'atelier_portugais',f:'fournisseurs',e:'🇵🇹',c:function(B){ return true; },mk:function(B){ return {}; },
  t:'Un atelier portugais propose un essai',p:'Une qualité annoncée supérieure, au même prix. Tu ne le connais pas.',safe:'b',
  a:{e:'🧵',t:'Faire l’essai',fx:'7 chances sur 10 : qualité +10 % pendant 2 ans · sinon −10 % pendant 2 trimestres',run:function(B){ if (rnd()<.7){ bMod(B,'qual',1.1,8,'Atelier portugais'); return 'Superbe travail : tes clients le sentent.'; } bMod(B,'qual',.9,2,'Atelier portugais décevant'); return 'Déception : finitions bâclées.'; }},
  b:{e:'🙅',t:'Rester avec ton fournisseur',fx:'Rien ne change',run:function(){ return 'Tu ne changes rien.'; }}}),
 /* ---------- équipe ---------- */
 QE({id:'demission',f:'equipe',e:'🚪',c:function(B){ return B.team.man>0||B.team.com>0; },mk:function(B){ var r=B.team.man>0?'man':'com'; return {r:r,who:gz(ROLES[r].n).toLowerCase(),a:rd(ROLES[r].c*ST.cpi*12*.15)}; },
  t:'Ton {who} démissionne',p:'Un concurrent lui offre mieux. Il ou elle te laisse une chance de surenchérir.',safe:'a',
  a:{e:'💶',t:'Proposer +15 %',fx:'−{a} sur l’année',run:function(B,P){ bHit(B,-P.a); return 'Il ou elle reste.'; }},
  b:{e:'👋',t:'Le laisser partir',fx:'Un poste en moins · capacité −10 % pendant 2 trimestres',run:function(B,P){ bTeam(B,P.r,-1); bMod(B,'cap',.9,2,'Départ d’un cadre'); return 'Un pot de départ, et un poste vide.'; }}}),
 QE({id:'augmentation',f:'equipe',e:'💬',c:function(B){ return B.team.emp>=2; },mk:function(B){ return {n:String(B.team.emp),a:rd(teamCost(B.team)*12*.05)}; },
  t:'Ton équipe demande une augmentation de 5 %',p:'{n} employé·es : l’inflation pèse sur leurs fins de mois.',safe:'a',
  a:{e:'🤝',t:'Accepter',fx:'−{a} sur l’année · capacité +5 % pendant un an',run:function(B,P){ bHit(B,-P.a); bMod(B,'cap',1.05,4,'Équipe motivée'); return 'L’ambiance est au beau fixe.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Capacité −5 % pendant 2 trimestres · 1 risque sur 5 qu’un·e employé·e parte',run:function(B){ bMod(B,'cap',.95,2,'Équipe démotivée'); if (rnd()<.2){ bTeam(B,'emp',-1); return 'Un·e employé·e claque la porte.'; } return 'L’équipe grince des dents.'; }}}),
 QE({id:'arret_maladie',f:'equipe',e:'🤒',c:function(B){ return B.team.emp>=1; },mk:function(B){ return {a:rd(ROLES.emp.c*ST.cpi*3*1.2)}; },
  t:'Un·e employé·e en arrêt pour trois mois',p:'Une opération prévue de longue date.',safe:'a',
  a:{e:'🧑‍🔧',t:'Prendre un·e intérimaire',fx:'−{a}',run:function(B,P){ bHit(B,-P.a); return 'L’intérimaire assure.'; }},
  b:{e:'💪',t:'Faire sans',fx:'Capacité −20 % ce trimestre',run:function(B){ bMod(B,'cap',.8,1,'Arrêt maladie'); return 'Tout le monde met les bouchées doubles.'; }}}),
 QE({id:'conflit',f:'equipe',e:'⚡',c:function(B){ return staffOf(B.team)>=3; },mk:function(B){ return {a:rd(1500*ST.cpi),b:rd(ROLES.emp.c*ST.cpi*8)}; },
  t:'Deux salariés en conflit ouvert',p:'L’ambiance est électrique, les erreurs se multiplient.',safe:'a',
  a:{e:'🕊️',t:'Payer une médiation',fx:'−{a}',run:function(B,P){ bHit(B,-P.a); return 'La médiation apaise les choses.'; }},
  b:{e:'🔨',t:'Trancher toi-même',fx:'1 risque sur 2 de prud’hommes : −{b} dans un ou deux ans',run:function(B,P){ bDoss(B,{e:'⚖️',t:'Prud’hommes',d:1+Math.floor(rnd()*2),s:[[1,'L’audience de conciliation aux prud’hommes a échoué.']],o:[[.5,-P.b,'Condamnation aux prud’hommes : indemnités à payer.'],[.5,0,'Le salarié retire sa plainte.']]}); return 'Tu tranches. Le salarié lésé prend un avocat.'; }}}),
 QE({id:'alternant',f:'equipe',e:'🎓',c:function(B){ return B.hist.length>=2; },mk:function(B){ return {a:rd(9000*ST.cpi)}; },
  t:'Un·e alternant·e brillant·e frappe à ta porte',p:'Un an en alternance : il ou elle prépare et expédie, et apprend vite.',safe:'a',
  a:{e:'🤝',t:'L’embaucher',fx:'−{a} sur l’année (aides déduites) · capacité +15 % pendant un an',run:function(B,P){ bHit(B,-P.a); bMod(B,'cap',1.15,4,'Alternant·e'); return 'Bienvenue dans l’équipe.'; }},
  b:{e:'🙅',t:'Pas cette année',fx:'Rien ne change',run:function(){ return 'Tu gardes ta masse salariale.'; }}}),
 QE({id:'talent_concurrent',f:'equipe',e:'🦊',c:function(B){ return B.hist.length>=4&&B.cash>6*monthlyFixed(B); },mk:function(B){ return {a:rd(ROLES.com.c*ST.cpi*2),b:rd(caYear(B)*.05)}; },
  t:'Le meilleur commercial d’un concurrent veut te rejoindre',p:'Il arrive avec son carnet d’adresses… et une clause de non-concurrence.',safe:'b',
  a:{e:'🤝',t:'L’embaucher',fx:'Un·e commercial·e de plus · −{a} de prime d’arrivée · 3 risques sur 10 de procès (−{b})',run:function(B,P){ bTeam(B,'com',1); bHit(B,-P.a); bDoss(B,{e:'⚖️',t:'Clause de non-concurrence',d:1+Math.floor(rnd()*2),s:[[1,'Ton concurrent a saisi le tribunal de commerce.']],o:[[.3,-P.b,'Le tribunal condamne ta société pour concurrence déloyale.'],[.7,0,'Le tribunal juge la clause abusive : affaire classée.']]}); return 'Recrue de choc.'; }},
  b:{e:'🙅',t:'Décliner',fx:'Rien ne change',run:function(){ return 'Pas de risque juridique.'; }}}),
 /* ---------- concurrence ---------- */
 QE({id:'enseigne',f:'concurrence',e:'🏪',c:function(B){ return !B.threat&&openZones(B).length>=1; },mk:function(B){ var Z=openZones(B), z=Z[Math.floor(rnd()*Z.length)]; return {z:z,in:zoneIn(z),a:rd(caYear(B)*.03)}; },
  t:'Une enseigne nationale arrive {in}',p:'Elle ouvre le trimestre prochain, avec de gros moyens.',safe:'a',
  a:{e:'📣',t:'Contre-attaquer en promotion',fx:'−{a} · notoriété +0,3 dans la zone',run:function(B,P){ bHit(B,-P.a); bN(B,.3,[P.z]); B.threat={z:P.z,at:qi()+1}; return 'Tu occupes le terrain avant son arrivée.'; }},
  b:{e:'😐',t:'Laisser faire',fx:'Concurrence +25 % dans la zone dès le trimestre prochain',run:function(B,P){ B.threat={z:P.z,at:qi()+1}; return 'Elle arrive.'; }}}),
 QE({id:'casse_prix',f:'concurrence',e:'⚔️',c:function(B){ return B.hist.length>=2; },mk:function(B){ return {}; },
  t:'Ton principal concurrent casse ses prix de 15 %',p:'Une offensive pour gagner des parts de marché.',safe:'b',
  a:{e:'✂️',t:'Suivre : −5 % sur tes prix',fx:'Prix encaissé −5 % pendant 2 trimestres, demande intacte',run:function(B){ bMod(B,'px',.95,2,'Riposte sur les prix'); return 'Tu t’alignes.'; }},
  b:{e:'🧱',t:'Tenir ton prix',fx:'Demande −6 % pendant 2 trimestres',run:function(B){ bMod(B,'dem',.94,2,'Concurrent agressif'); return 'Tu tiens ta marge.'; }}}),
 QE({id:'rachat_concurrent',f:'concurrence',e:'🏷️',c:function(B){ return B.hist.length>=6&&B.cash>caYear(B)*.25; },mk:function(B){ return {a:rd(caYear(B)*.2),b:rd(caYear(B)*.12)}; },
  t:'Un petit concurrent est à vendre',p:'Son fondateur part à la retraite : une clientèle fidèle et une jolie marque locale.',safe:'b',
  a:{e:'🤝',t:'Le racheter',fx:'−{a} · notoriété +0,5 en ville et en région · intégration : 7 chances sur 10 de +{b} l’an prochain',run:function(B,P){ bHit(B,-P.a); bN(B,.5,['ville','region']); bMod(B,'dem',1.08,8,'Clientèle rachetée'); bDoss(B,{e:'🏷️',t:'Intégration de la marque rachetée',d:1,o:[[.7,P.b,'L’intégration réussit : clients et fournisseurs suivent.'],[.3,0,'L’intégration est laborieuse : aucune économie.']]}); return 'Rachat signé.'; }},
  b:{e:'🙅',t:'Passer ton tour',fx:'Rien ne change',run:function(){ return 'Un autre le rachète.'; }}}),
 QE({id:'copie',f:'concurrence',e:'🥸',c:function(B){ return B.hist.length>=4; },mk:function(B){ return {a:rd(3000*ST.cpi),b:rd(caYear(B)*.04)}; },
  t:'Une marque copie ton produit phare',p:'Même nom à une lettre près, même emballage.',safe:'b',
  a:{e:'⚖️',t:'Mettre en demeure',fx:'−{a} d’avocat · 6 chances sur 10 d’obtenir {b} de dommages',run:function(B,P){ bHit(B,-P.a); bDoss(B,{e:'⚖️',t:'Procès en contrefaçon',d:1+Math.floor(rnd()*2),s:[[1,'Le juge a ordonné le retrait des copies en attendant le jugement.']],o:[[.6,P.b,'Contrefaçon reconnue : dommages et intérêts versés.'],[.4,0,'Le juge estime que la ressemblance ne suffit pas.']]}); return 'Ton avocat attaque.'; }},
  b:{e:'🙈',t:'Ignorer',fx:'Demande −4 % pendant un an',run:function(B){ bMod(B,'dem',.96,4,'Copie de ton produit'); return 'La copie te prend des clients.'; }}}),
 QE({id:'coffret_commun',f:'concurrence',e:'🤝',c:function(B){ return true; },mk:function(B){ return {a:rd(1200*ST.cpi)}; },
  t:'Une marque voisine propose un coffret commun',p:'Vos clients se ressemblent sans être les mêmes.',safe:'a',
  a:{e:'🎁',t:'Accepter',fx:'−{a} · demande +8 % pendant un an',run:function(B,P){ bHit(B,-P.a); bMod(B,'dem',1.08,4,'Coffret commun'); return 'Le coffret se vend bien.'; }},
  b:{e:'🙅',t:'Rester seul·e',fx:'Rien ne change',run:function(){ return 'Tu restes concentré·e sur ta marque.'; }}}),
 QE({id:'stand_salon',f:'concurrence',e:'🎪',c:function(B){ return B.hist.length>=2; },mk:function(B){ return {a:rd(2500*ST.cpi)}; },
  t:'Ton concurrent rafle le meilleur stand du salon',p:'Il reste un emplacement, plus cher, à l’entrée.',safe:'b',
  a:{e:'🎪',t:'Prendre le stand de l’entrée',fx:'−{a} · notoriété +0,2',run:function(B,P){ bHit(B,-P.a); bN(B,.2); return 'Tout le salon passe devant toi.'; }},
  b:{e:'🙅',t:'Faire l’impasse',fx:'Notoriété −0,1',run:function(B){ bN(B,-.1); return 'On ne t’a pas vu·e cette année.'; }}}),
 /* ---------- État ---------- */
 QE({id:'urssaf',f:'etat',e:'🏛️',c:function(B){ return B.hist.length>=4&&hasStaff(B); },mk:function(B){ return {a:rd(900*ST.cpi),b:rd(teamCost(B.team)*1.5+2000*ST.cpi)}; },
  t:'Contrôle de l’URSSAF',p:'Un inspecteur veut voir tes déclarations des trois dernières années.',safe:'a',
  a:{e:'📚',t:'Tout préparer avec ton comptable',fx:'−{a} · 15 % de risque de redressement ({b})',run:function(B,P){ bHit(B,-P.a); bDoss(B,{e:'🏛️',t:'Contrôle de l’URSSAF',d:1,o:[[.15,-P.b,'L’URSSAF redresse quelques primes mal déclarées.'],[.85,0,'Contrôle de l’URSSAF sans observation.']]}); return 'Dossier carré.'; }},
  b:{e:'🎲',t:'Recevoir l’inspecteur seul·e',fx:'1 risque sur 2 de redressement ({b})',run:function(B,P){ bDoss(B,{e:'🏛️',t:'Contrôle de l’URSSAF',d:1,o:[[.5,-P.b,'L’URSSAF redresse des erreurs de déclaration.'],[.5,0,'Contrôle de l’URSSAF sans observation.']]}); return 'Tu reçois l’inspecteur.'; }}}),
 QE({id:'fiscal',f:'etat',e:'🧮',c:function(B){ return B.years.length>=2; },mk:function(B){ return {a:rd(1500*ST.cpi),b:rd(caYear(B)*.03)}; },
  t:'Contrôle fiscal',p:'L’administration examine ta TVA et tes charges déductibles.',safe:'a',
  a:{e:'📚',t:'Te faire assister par un avocat fiscaliste',fx:'−{a} · 1 risque sur 10 de rappel ({b})',run:function(B,P){ bHit(B,-P.a); bDoss(B,{e:'🧮',t:'Contrôle fiscal',d:1,s:[],o:[[.1,-P.b,'Rappel d’impôt après le contrôle fiscal.'],[.9,0,'Le contrôle fiscal est clos sans rappel.']]}); return 'Ton avocat répond point par point.'; }},
  b:{e:'🎲',t:'Gérer seul·e',fx:'4 risques sur 10 de rappel ({b}, majoré de 40 %)',run:function(B,P){ bDoss(B,{e:'🧮',t:'Contrôle fiscal',d:1,o:[[.4,-P.b*1.4,'Rappel d’impôt majoré après le contrôle fiscal.'],[.6,0,'Le contrôle fiscal est clos sans rappel.']]}); return 'Tu réponds toi-même.'; }}}),
 QE({id:'norme',f:'etat',e:'🏷️',c:function(B){ return true; },mk:function(B){ return {a:rd(caYear(B)*.015+800*ST.cpi),b:rd(caYear(B)*.04)}; },
  t:'Une nouvelle norme d’étiquetage',p:'Toutes tes étiquettes doivent changer d’ici six mois.',safe:'a',
  a:{e:'🏷️',t:'Se mettre en conformité',fx:'−{a}',run:function(B,P){ bHit(B,-P.a); return 'Étiquettes refaites.'; }},
  b:{e:'⏳',t:'Attendre un contrôle',fx:'4 risques sur 10 d’amende ({b}) l’an prochain',run:function(B,P){ bDoss(B,{e:'🏷️',t:'Étiquettes non conformes',d:1,o:[[.4,-P.b,'La répression des fraudes t’inflige une amende.'],[.6,0,'Aucun contrôle : tu as eu de la chance.']]}); return 'Tu attends.'; }}}),
 QE({id:'subvention_export',f:'etat',e:'🇪🇺',c:function(B){ var z=nextZone(B); return z==='france'||z==='europe'||z==='inter'; },mk:function(B){ return {a:rd(1500*ST.cpi),b:rd(Math.min(30000*ST.cpi,zoneCost(B,nextZone(B))*.3))}; },
  t:'Ta région subventionne les entreprises qui s’étendent',p:'Un dossier épais, un comité qui statue dans un an.',safe:'a',
  a:{e:'📝',t:'Monter le dossier',fx:'−{a} de conseil · 6 chances sur 10 de recevoir {b}',run:function(B,P){ bHit(B,-P.a); bDoss(B,{e:'📝',t:'Subvention régionale',d:1,o:[[.6,P.b,'La région t’accorde la subvention.'],[.4,0,'Dossier refusé : trop de demandes cette année.']]}); return 'Dossier déposé.'; }},
  b:{e:'🙅',t:'Pas le temps',fx:'Rien ne change',run:function(){ return 'Tu laisses passer.'; }}}),
 QE({id:'concours',f:'etat',e:'🏆',c:function(B){ return B.born>=ST.year-5; },mk:function(B){ return {b:rd(10000*ST.cpi)}; },
  t:'Un concours de jeunes entreprises',p:'{b} et une belle visibilité pour le lauréat. Il faut un dossier et un oral.',safe:'b',
  a:{e:'🎤',t:'Candidater',fx:'Capacité −10 % ce trimestre (ton temps) · 1 chance sur 4 de gagner {b} et de la notoriété',run:function(B,P){ bMod(B,'cap',.9,1,'Préparation du concours'); bDoss(B,{e:'🏆',t:'Concours de jeunes entreprises',d:1,o:[[.25,P.b,'Tu remportes le concours ! La presse en parle.'],[.75,0,'Pas cette fois : le jury a préféré une autre start-up.']]}); if (rnd()<.25) bN(B,.2); return 'Candidature envoyée.'; }},
  b:{e:'🙅',t:'Rester concentré·e',fx:'Rien ne change',run:function(){ return 'Tu restes concentré·e.'; }}}),
 QE({id:'greve_transport',f:'etat',e:'🚚',c:function(B){ return openZones(B).length>=2; },mk:function(B){ return {a:rd(caYear(B)*.012)}; },
  t:'Grève des transporteurs',p:'Les livraisons sont bloquées partout en France.',safe:'a',
  a:{e:'🚐',t:'Payer un transporteur privé',fx:'−{a}',run:function(B,P){ bHit(B,-P.a); return 'Tes colis passent.'; }},
  b:{e:'⏳',t:'Attendre',fx:'Demande servie −10 % ce trimestre',run:function(B){ bMod(B,'dem',.9,1,'Grève des transporteurs'); return 'Tes clients attendent.'; }}}),
 /* ---------- coups du sort ---------- */
 QE({id:'presse',f:'chance',e:'📰',c:function(B){ return true; },mk:function(B){ return {}; },
  t:'Un grand quotidien veut faire ton portrait',p:'Une page entière sur ta marque et ton parcours.',safe:'a',
  a:{e:'🎙️',t:'Accepter l’interview',fx:'Notoriété +0,4 partout · une demi-journée',run:function(B){ bN(B,.4); return 'Le portrait est flatteur.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Rien ne change',run:function(){ return 'Tu préfères la discrétion.'; }}}),
 QE({id:'influenceur',f:'chance',e:'🤳',c:function(B){ return B.cash>2000*ST.cpi; },mk:function(B){ return {m:rd(Math.min(Math.max(0,B.cash)*.5,caYear(B)*.1))}; },
  t:'Un influenceur propose une campagne',p:'Il annonce 2 millions d’abonnés. Combien mets-tu ? L’effet est incertain : un vrai pic, ou un flop.',
  bet:{max:function(B,P){ return P.m; },t:'Investir',run:function(B,P,x){ if (x<=0) return 'Tu passes ton tour.'; bHit(B,-x); var meur=zoneMkt(B,'ville',B.pos,B.prod)*pmOf(B), f=Math.exp(.6*gauss()), up=1.5*Math.sqrt(x/Math.max(1,meur))*f; openZones(B).forEach(function(z){ var Zs=B.zones[z]; Zs.buzz=clamp(Zs.buzz+up,0,4); }); return f>1.2?'Carton ! Tes ventes s’envolent.':f<.7?'Flop : ses abonnés n’ont pas accroché.':'Un joli pic de ventes.'; }},safe:.2}),
 QE({id:'degat_eaux',f:'chance',e:'💧',c:function(B){ return stockAll(B)>100; },mk:function(B){ var q=Math.round(stockAll(B)*.25); return {n:String(q),q:q,a:rd(300*ST.cpi)}; },
  t:'Dégât des eaux dans ton entrepôt',p:'{n} unités trempées. Ton contrat d’assurance a une franchise.',safe:'a',
  a:{e:'📞',t:'Déclarer à l’assurance',fx:'Stock perdu, franchise −{a}, l’assurance rembourse 80 % l’an prochain (9 chances sur 10)',run:function(B,P){ var c=0, left=P.q; lineKeys(B).forEach(function(p){ var t=Math.min(left,stockN(B,p)); if (t>0){ c+=takeStock(B,p,t); left-=t; } }); B.adj=B.adj||{c:0,l:0}; B.adj.l+=c; bHit(B,-P.a); bDoss(B,{e:'💧',t:'Sinistre dégât des eaux',d:1,o:[[.9,c*.8,'Ton assurance rembourse le sinistre.'],[.1,0,'L’expert de l’assurance refuse : défaut d’entretien.']]}); return 'Sinistre déclaré.'; }},
  b:{e:'🧽',t:'Sauver ce qui peut l’être',fx:'La moitié du stock touché est perdue, l’autre vendue en soldes',run:function(B,P){ var c=0, left=Math.round(P.q/2); lineKeys(B).forEach(function(p){ var t=Math.min(left,stockN(B,p)); if (t>0){ c+=takeStock(B,p,t); left-=t; } }); B.adj=B.adj||{c:0,l:0}; B.adj.l+=c; return 'Tu sèches ce que tu peux.'; }}}),
 QE({id:'piratage',f:'chance',e:'💻',c:function(B){ return B.hist.length>=2; },mk:function(B){ return {a:rd(2000*ST.cpi+caYear(B)*.005)}; },
  t:'Ton site est piraté',p:'Une page de rançon à la place de ta boutique en ligne.',safe:'a',
  a:{e:'🛡️',t:'Faire appel à un expert',fx:'−{a} · site rétabli en deux jours',run:function(B,P){ bHit(B,-P.a); return 'Site rétabli et sécurisé.'; }},
  b:{e:'🔧',t:'Réparer toi-même',fx:'1 risque sur 2 : demande −20 % ce trimestre',run:function(B){ if (rnd()<.5){ bMod(B,'dem',.8,1,'Site en panne'); return 'Une semaine de site en panne.'; } return 'Réparé, avec des sueurs froides.'; }}}),
 QE({id:'viral',f:'chance',e:'🚀',c:function(B){ return B.hist.length>=2; },mk:function(B){ var n=Math.round(caYear(B)/4/pmOf(B)*.4/10)*10; return {n:String(n),q:n,a:rd(n*unitCost(B,'fr',B.pos))}; },
  t:'Une vidéo de ton produit devient virale',p:'Tout le monde en parle ce trimestre. Ton stock suivra-t-il ?',safe:'a',
  a:{e:'📦',t:'Commander en urgence en France',fx:'+{n} unités livrées tout de suite, −{a} · demande +40 % ce trimestre',run:function(B,P){ var S=SEC(B); bizCash(-P.a,'achats',B); B.lines[B.prod].lots.push({n:P.q,uc:P.a/Math.max(1,P.q),q:S.sup.fr.q*S.pos[B.pos].qx,age:0}); bMod(B,'dem',1.4,1,'Vidéo virale'); return 'Stock renforcé, tu es prêt·e.'; }},
  b:{e:'🍿',t:'Profiter sans rien changer',fx:'Demande +40 % ce trimestre (gare à la rupture)',run:function(B){ bMod(B,'dem',1.4,1,'Vidéo virale'); return 'Tu profites de la vague.'; }}}),
 QE({id:'incendie_voisin',f:'chance',e:'🔥',c:function(B){ return true; },mk:function(B){ return {a:rd(1500*ST.cpi)}; },
  t:'Un incendie chez ton voisin',p:'Ton local est fermé deux semaines pour sécurité.',safe:'a',
  a:{e:'🏢',t:'Louer un local provisoire',fx:'−{a}',run:function(B,P){ bHit(B,-P.a); return 'Tu déménages pour deux semaines.'; }},
  b:{e:'⏳',t:'Attendre la réouverture',fx:'Capacité −15 % ce trimestre',run:function(B){ bMod(B,'cap',.85,1,'Local fermé'); return 'Deux semaines au ralenti.'; }}}),
 QE({id:'soldeur',f:'chance',e:'📦',c:function(B){ return B.cash>3000*ST.cpi; },mk:function(B){ return {m:rd(Math.min(Math.max(0,B.cash)*.4,caYear(B)*.08)),u:unitCost(B,'eu',B.pos)*.55}; },
  t:'Un soldeur liquide le stock d’une marque en faillite',p:'Des produits proches des tiens à 55 % de ton prix d’achat. Combien en prends-tu ? Leur qualité est inégale.',
  bet:{max:function(B,P){ return P.m; },t:'Acheter',run:function(B,P,x){ if (x<=0) return 'Tu laisses passer.'; var S=SEC(B), n=Math.floor(x/P.u), q=S.sup.eu.q*S.pos[B.pos].qx*(.75+.3*rnd()); bizCash(-x,'achats',B); B.lines[B.prod].lots.push({n:n,uc:P.u,q:q,age:0}); return n+' unités en stock, de qualité '+(q<.9?'moyenne':'correcte')+'.'; }},safe:.1}),
 /* ---------- argent ---------- */
 QE({id:'banque_decouvert',f:'argent',e:'🏦',c:function(B){ return B.hist.length>=4; },mk:function(B){ return {a:rd(800*ST.cpi)}; },
  t:'Ta banque revoit ton découvert',p:'Le nouveau directeur d’agence veut des comptes prévisionnels, sinon il divise ton découvert par deux.',safe:'a',
  a:{e:'📊',t:'Fournir un prévisionnel',fx:'−{a} de comptable · découvert maintenu',run:function(B,P){ bHit(B,-P.a); return 'Découvert maintenu.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Découvert autorisé ×0,7 pendant 2 trimestres',run:function(B){ bMod(B,'od',.7,2,'Découvert réduit par la banque'); return 'Ton découvert est divisé par deux.'; }}}),
 QE({id:'investisseur',f:'argent',e:'💼',c:function(B){ return B.share>=.8&&bizValue(B).v>100000*ST.cpi; },mk:function(B){ var v=bizValue(B).v; return {a:rd(v*.2*.9)}; },
  t:'Un investisseur veut entrer au capital',p:'Il apporte {a} à ta société contre 20 % des parts.',safe:'b',
  a:{e:'🤝',t:'Accepter',fx:'+{a} de trésorerie · tu ne détiens plus que '+'80 % de ta boîte',run:function(B,P){ bizCash(P.a,'augmentation de capital',B); B.share=Math.round(B.share*.8*1000)/1000; return 'Nouvel associé à bord.'; }},
  b:{e:'🙅',t:'Garder 100 %',fx:'Rien ne change',run:function(){ return 'Tu gardes le contrôle.'; }}}),
 QE({id:'ami_parts',f:'argent',e:'🧑‍🤝‍🧑',c:function(B){ return B.share>=.9&&B.hist.length>=4&&B.cash<4*monthlyFixed(B); },mk:function(B){ return {a:rd(Math.max(10000*ST.cpi,bizValue(B).v*.1))}; },
  t:'Un ami veut prendre 10 % de ta boîte',p:'Il propose {a}. Il croit en toi… et voudra des nouvelles.',safe:'a',
  a:{e:'🤝',t:'Accepter',fx:'+{a} de trésorerie · 10 % de tes parts',run:function(B,P){ bizCash(P.a,'augmentation de capital',B); B.share=Math.round(B.share*.9*1000)/1000; return 'Ton ami devient associé.'; }},
  b:{e:'🙅',t:'Refuser',fx:'Rien ne change, mais il est un peu vexé',run:function(){ bump('hum',-2); return 'Ton ami comprend… à peu près.'; }}}),
 QE({id:'avance_remboursable',f:'argent',e:'🏦',c:function(B){ return B.hist.length>=2&&!B.flagAR; },mk:function(B){ return {a:rd(Math.min(30000*ST.cpi,caYear(B)*.15))}; },
  t:'Une avance remboursable à taux zéro',p:'Un organisme public te prête {a} sans intérêts, à rendre dans deux ans.',safe:'b',
  a:{e:'✍️',t:'L’accepter',fx:'+{a} de trésorerie · −{a} dans deux ans',run:function(B,P){ B.flagAR=1; bizCash(P.a,'emprunt',B); bDoss(B,{e:'🏦',t:'Avance remboursable',d:2,s:[[1,'Rappel : ton avance à taux zéro est à rembourser l’an prochain.']],o:[[1,-P.a,'Avance remboursable rendue.']]}); return 'Trésorerie renforcée.'; }},
  b:{e:'🙅',t:'Ne pas t’endetter',fx:'Rien ne change',run:function(){ return 'Tu restes sans dette.'; }}}),
 QE({id:'placement_treso',f:'argent',e:'🏦',c:function(B){ return B.cash>9*monthlyFixed(B); },mk:function(B){ return {a:rd((B.cash-6*monthlyFixed(B))*.5),b:0}; },
  t:'Ton banquier propose de placer ta trésorerie qui dort',p:'Un compte à terme à 2,5 % sur un an, bloqué jusqu’à l’échéance.',safe:'b',
  a:{e:'🔒',t:'Placer {a}',fx:'{a} bloqués un an · +2,5 % à l’échéance',run:function(B,P){ bizCash(-P.a,'placement',B); bDoss(B,{e:'🔒',t:'Compte à terme',d:1,o:[[1,P.a*1.025,'Ton compte à terme est arrivé à échéance (+2,5 %).']]}); return 'Placement fait.'; }},
  b:{e:'💶',t:'Garder ta trésorerie disponible',fx:'Rien ne change',run:function(){ return 'Ta trésorerie reste disponible.'; }}}),
 QE({id:'mecene',f:'argent',e:'🎭',c:function(B){ return B.hist.length>=4&&caYear(B)>80000*ST.cpi; },mk:function(B){ return {a:rd(caYear(B)*.01)}; },
  t:'Un festival local cherche des mécènes',p:'Ton logo sur toutes les affiches de la ville.',safe:'b',
  a:{e:'🎭',t:'Devenir mécène',fx:'−{a} · notoriété +0,2 dans ta ville',run:function(B,P){ bHit(B,-P.a); bN(B,.2,['ville']); return 'Ton logo est partout cet été.'; }},
  b:{e:'🙅',t:'Pas cette année',fx:'Rien ne change',run:function(){ return 'Une autre marque prend la place.'; }}})
];
function qevById(id){ for (var i=0;i<QEVS.length;i++) if (QEVS[i].id===id) return QEVS[i]; return null; }
// Tirage (à la fin d'un trimestre, pour le suivant) : environ 1 trimestre sur 3, jamais le même événement en 5 ans.
function drawQev(){ var B=ST.biz; if (!B||B.dead||ST.over||ST.q>4||ST.qev||ST.flags.noQev||B.hist.length<QEV_Q0||B.cash<monthlyFixed(B)) return null;
  if (rnd()>=QEV_P) return null;
  var pool=QEVS.filter(function(e){ var y=(ST.qevY||{})[e.id]; if (y!==undefined&&ST.year-y<QEV_GAP) return false; try{ return !!e.c(B); }catch(x){ return false; } });
  if (!pool.length) return null; var e=pool[Math.floor(rnd()*pool.length)];
  ST.qev={id:e.id,P:e.mk(B),y:ST.year,q:ST.q}; return ST.qev; }
// Répondre : k = 'a' ou 'b' (versus), ou un montant pour un pari au curseur.
function qevMax(){ var Q=ST.qev, e=Q&&qevById(Q.id); return e&&e.bet?Math.max(0,Math.floor(Math.min(e.bet.max(ST.biz,Q.P),Math.max(0,ST.biz.cash)))):0; }
function answerQev(k){ var Q=ST.qev, B=ST.biz; if (!Q) return null; var e=qevById(Q.id); ST.qev=null; if (!e||!B||B.dead) return null;
  var msg, lab; if (e.bet){ var x=clamp(Math.round(+k||0),0,qevMax()); lab=x>0?e.bet.t+' '+eur(x):'Rien'; msg=e.bet.run(B,Q.P,x); }
  else { var o=e[k==='b'?'b':'a']; lab=fill(o.t,Q.P); msg=o.run(B,Q.P); }
  (ST.qevY=ST.qevY||{})[e.id]=ST.year; (ST.yr.qev=ST.yr.qev||[]).push({q:Q.q,t:fill(e.t,Q.P),c:lab,m:msg}); ST.flags.nQev=(ST.flags.nQev||0)+1;
  logL(fill(e.t,Q.P)+' · '+lab); return {t:fill(e.t,Q.P),c:lab,m:msg}; }
// Réponse automatique : 'safe' (prudent), 'risky' (risqué) ou 'random'.
function qevAuto(mode){ var Q=ST.qev; if (!Q) return null; var e=qevById(Q.id); if (!e) { ST.qev=null; return null; }
  if (e.bet){ var m=qevMax(); return answerQev(mode==='risky'?m:mode==='random'?Math.floor(m*rnd()):Math.floor(m*(e.safe||0))); }
  var k=mode==='random'?(rnd()<.5?'a':'b'):mode==='risky'?(e.safe==='a'?'b':'a'):e.safe; return answerQev(k); }
// Les dossiers d'entreprise : une nouvelle chaque année, puis le dénouement (l'argent va à la société si elle existe encore).
function resolveBDoss(y){ var out=[], keep=[];
  (ST.bdoss||[]).forEach(function(D){ (D.steps||[]).forEach(function(s){ if (D.open+s[0]===y&&y<D.due){ D.last=s[1]; out.push({txt:D.e+' '+s[1]}); } });
    if (D.due>y){ keep.push(D); return; }
    var u=rnd(), acc=0, o=D.o[D.o.length-1]; for (var i=0;i<D.o.length;i++){ acc+=D.o[i][0]; if (u<acc){ o=D.o[i]; break; } }
    var B=ST.biz, alive=B&&!B.dead&&B.name===D.biz&&B.born===D.born, amt=Math.round(o[1]);
    if (alive&&amt){ if (/Compte à terme|Avance remboursable/.test(D.t)) bizCash(amt,amt>0?'placement':'emprunt',B); else bHit(B,amt); }
    out.push({txt:(amt>0?'✅ ':amt<0?'❌ ':'📁 ')+o[2]+(amt&&alive?' ('+sgn(amt)+')':alive?'':' (la société n’existe plus)')}); logL(D.t+' : '+o[2],amt); });
  ST.bdoss=keep; return out; }
