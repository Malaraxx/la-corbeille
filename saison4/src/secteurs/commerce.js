/* ===== MOTEUR : secteurs (tous les paramètres d'entreprise, cahier des charges v3, §10) ===== */
// Un seul objet pour tous les paramètres. Montants en euros de 2026, indexés par ST.cpi. Ajouter un secteur = une entrée ici + sa mécanique.
// Paramètres de jeu (élasticités, tailles de marché, concurrence) : calibrés par balance:s4, ce ne sont pas des chiffres officiels.
// Les prix du jeu sont hors taxes : la TVA française est neutre pour la société (elle la collecte et la reverse).
var SECTORS={
 commerce:{n:'Marque et commerce',e:'🛍️',tag:'le stratège',on:true,
  d:'Tu crées une marque, tu choisis tes fournisseurs et tu gères ton stock : on commande avant de connaître la demande.',
  season:[.9,.95,.85,1.3],          // demande par trimestre : creux d'été, fêtes au T4 (§5.1)
  soldes:[true,false,true,false],   // soldes possibles en janvier (T1) et en juillet (T3)
  // Positionnement (§4.6) : eps = élasticité au prix ; pm = prix de marché (× le milieu de gamme) ; qx = qualité attendue ;
  // alpha = poids de la qualité ; mat = coût et qualité des matières ; vol = volumes du segment (× le milieu de gamme).
  pos:{
   entree:{n:'Entrée de gamme',eps:2.8,pm:.72,qx:.8,alpha:.6,mat:.75,vol:1.67,cy:-.5,nz:.4,fw:.3,hk:1.25,nw:.5,risk:{e:'🟢',l:'Le choix prudent, potentiel limité',c:'g',d:'Démarrage plus facile (une première année en perte sur six), demande régulière, résiste aux crises. Mais marges fines et croissance limitée : environ une partie sur quatre connaît une faillite, et les meilleures dépassent rarement 1,5 M€.'}},
   milieu:{n:'Milieu de gamme',eps:1.9,pm:1,qx:1,alpha:1,mat:1,vol:1,cy:1,risk:{e:'🟡',l:'Risque modéré, bon potentiel',c:'o',d:'Environ une partie sur cinq connaît une faillite, mais la première année est plus dure (une fois sur deux en perte) ; de la place pour grandir jusqu’à plusieurs millions.'}},
   premium:{n:'Premium',eps:1.4,pm:1.63,qx:1.25,alpha:1.7,mat:1.48,vol:.3,cy:2.2,risk:{e:'🔴',l:'Gros potentiel, gros risque',c:'r',d:'Une partie sur deux connaît une faillite, mais c’est là que se font les plus grosses réussites. Très sensible aux crises.'}}},
  // risk : ce que montre balance:s4 avec la même gestion (bot raisonnable, 300 parties, graine 11, 14 novembre 2026) : faillite au moins une fois
  // entrée 23 % (médiane 357 k€, meilleure 1,6 M€, 1re année en perte 16 %), milieu 22 % (405 k€, 9 M€, 45 %), premium 57 % (108 k€, 16 M€, 70 %).
  // Mesuré par balance:s4 (« Positionnement, même gestion »). À remesurer si l'équilibrage change.
  // nz : aléa de la demande (× le bruit) ; fw : poids de l’accueil du produit (accueil^fw). L’entrée de gamme vend des produits courants
  // achetés par habitude : demande plus régulière, moins dépendante d’un coup de cœur (demande de Flo du 14 novembre 2026).
  // nw : poids de la notoriété (attractivité × (1 + N)^nw) : en entrée de gamme, on achète d’abord un prix, la marque compte moins.
  // hk : capacité de préparation (× ; produits simples, sans finition ni conseil : on en prépare plus à l’heure).
  // cy : sensibilité à la conjoncture (demande × conjoncture^cy). En crise, les clients descendent en gamme : l'entrée de gamme en profite.
  // Produits (§5.1) : p = prix de marché du milieu de gamme ; c = coût unitaire chez un fournisseur européen ;
  // mkt = marché de ta ville en unités par trimestre (milieu de gamme) ; hk = unités traitées par heure de travail (× le café) ;
  // pv = taille des segments premium et entrée de gamme propre au produit ; start = proposé à la création (les autres se lancent ensuite).
  // duty = droits de douane à l'import depuis l'Asie (tarif extérieur commun de l'UE). TODO : taux à vérifier dans la base TARIC
  // (Commission européenne) ; valeurs prudentes : t-shirts et sweats en maille ≈ 12 %, café torréfié ≈ 7,5 %, soins de beauté 0 %,
  // accessoires et objets de déco ≈ 4 %.
  prods:{
   vet:{n:'Vêtements',e:'👕',u:'pièce',us:'pièces',p:45,c:18,mkt:6400,hk:.3,pv:{premium:1,entree:1},duty:.12,start:true,d:'Sweats et t-shirts à ton nom. Gros ticket, stock encombrant.'},
   cosm:{n:'Cosmétiques',e:'🧴',u:'flacon',us:'flacons',p:24,c:7.5,mkt:12000,hk:.55,pv:{premium:1.7,entree:.8},duty:0,start:true,d:'Des soins naturels. Forte marge, clients exigeants sur la qualité.'},
   cafe:{n:'Café de spécialité',e:'☕',u:'paquet',us:'paquets',p:12,c:5.4,mkt:24000,hk:1,pv:{premium:.6,entree:1.2},duty:.075,start:true,d:'Un café torréfié pour les particuliers. Petit prix, gros volumes.'},
   acc:{n:'Accessoires',e:'👜',u:'pièce',us:'pièces',p:32,c:11,mkt:5200,hk:.45,pv:{premium:1.5,entree:.9},duty:.04,fsd:.45,d:'Sacs, bonnets et ceintures à ton nom. Profite de la notoriété de ta marque.'},
   deco:{n:'Objets de déco',e:'🕯️',u:'objet',us:'objets',p:26,c:8.5,mkt:7000,hk:.5,pv:{premium:1.2,entree:1},duty:.04,fsd:.45,d:'Bougies et petits objets. Un cadeau facile, porté par les fêtes.'}},
  // Fournisseurs (§5.1) : cost = coût × (fret jusqu'à ton entrepôt compris) ; q = qualité ; moq = minimum de commande (× hk) ;
  // lead = délai en trimestres ; late = risque de retard d'un trimestre ; pay = délai de paiement en jours (0 = à la commande).
  sup:{
   fr:{n:'France',e:'🇫🇷',cost:1.2,q:1.12,moq:150,lead:0,late:.03,pay:30,d:'Cher, très bonne qualité, livré dans le trimestre.'},
   eu:{n:'Europe',e:'🇪🇺',cost:1,q:1,moq:400,lead:0,late:.08,pay:45,d:'Le bon compromis. Livré dans le trimestre.'},
   as:{n:'Asie',e:'🌏',cost:.68,q:.8,moq:1500,lead:1,late:.15,pay:0,d:'Le moins cher, mais payé à la commande, livré le trimestre suivant et soumis aux droits de douane. Qualité moindre.'}},
  // Zones (§4.6) : size = taille du marché (× ta ville) ; pm = prix de marché (× ta ville) ; comp = concurrence (attractivité cumulée
  // des concurrents) ; trans = transport et frais de paiement par unité (× le prix de marché du produit) ; entry = coût d'ouverture
  // (dépôt, référencement, traduction, normes), amorti sur 8 trimestres ; shops = boutiques pour couvrir la zone ; local = presse locale possible.
  // vat : ventes à distance dans l'UE au-delà de 10 000 € par an (seuil unique UE) : TVA du pays de l'acheteur, déclarée au guichet
  // unique (OSS). Source : impots.gouv.fr, « Suis-je concerné ? » (guichet de TVA UE), vérifié le 14 novembre 2026. TODO : taux moyen
  // des pays clients à vérifier (≈ 21,5 % contre 20 %, valeur prudente) : à prix égal pour le client, tu touches ≈ 1,2 % de moins.
  // duty : hors UE, l'export est exonéré de TVA française, mais tu livres droits acquittés : droits et taxes d'import du pays de destination.
  // TODO : moyenne prudente de 10 % du prix, à vérifier selon les pays visés.
  zones:{
   ville:{n:'Ta ville',e:'🏙️',in:'dans ta ville',size:1,pm:1,comp:11,trans:.08,entry:0,vat:1,duty:0,shops:1,local:true,adq:{entree:.95,milieu:1,premium:1.12}},
   region:{n:'Ta région',e:'🗺️',in:'dans ta région',size:4,pm:1,comp:22,trans:.12,entry:15000,vat:1,duty:0,shops:3,local:true,adq:{entree:1.05,milieu:1,premium:.8}},
   france:{n:'La France',e:'🇫🇷',in:'en France',size:22,pm:1,comp:250,fit:.25,trans:.14,entry:60000,fix:4000,vat:1,duty:0,shops:20,adq:{entree:.75,milieu:1,premium:.95}},
   europe:{n:'L’Europe',e:'🇪🇺',in:'en Europe',size:120,pm:1.06,comp:450,fit:.45,trans:.2,entry:150000,fix:10000,vat:.988,duty:0,shops:0,adq:{entree:.6,milieu:1,premium:1.05}},
   inter:{n:'L’international',e:'🌍',in:'à l’international',size:600,pm:1.2,comp:1400,fit:.7,trans:.3,entry:300000,fix:20000,vat:1,duty:.1,shops:0,adq:{entree:.5,milieu:1,premium:1.2}}},
  // International : prix de marché × 1,2 celui de ta ville (une marque française se vend plus cher à l'étranger), valeur de jeu validée par Flo
  // le 14 novembre 2026.
  // fix : frais fixes par mois d'une zone lointaine (prestataire logistique, service client, conformité). TODO : valeurs prudentes à vérifier.
  // fit : accueil de ta marque dans la zone (écart-type en log), tiré à l'ouverture et révélé après deux trimestres : s'exporter est un pari.
  zoneOrder:['ville','region','france','europe','inter'],
  // Canaux de vente (§4.6, §5.1) : r = part du marché d'une zone que le canal touche (accès = 1 − Π(1 − r), ramené au site seul) ;
  // take = ce que le canal garde sur le prix. Places de marché : commission de 15 % (TODO : barème des places de marché à vérifier par
  // catégorie et par prix, de 5 à 15 % selon des relevés privés ; valeur prudente : le haut de la fourchette) et abonnement de 39 € HT
  // par mois (relevés privés concordants, à vérifier). Revendeurs : on leur vend environ 50 % sous le prix public (cahier des charges v3,
  // §5.1), payés à 60 jours (plafond légal, Code de commerce L441-10) ; livrés en gros, le transport par unité coûte moitié moins.
  // Boutiques : un bail commercial (TODO : loyer de 2,5 fois un T2 de ta ville, valeur prudente), un·e vendeur·se, 20 000 € d'agencement
  // amortis sur 5 ans (TODO : valeur prudente) ; une vitrine rend la marque plus attirante dans la zone couverte.
  ch:{
   site:{n:'Ton site',e:'🛒',r:.5,take:0,d:'Toujours ouvert. Tu gardes tout le prix.'},
   mp:{n:'Places de marché',e:'🏬',r:.35,take:.15,sub:39,d:'Beaucoup plus de clients, mais 15 % de commission et 39 € d’abonnement par mois.'},
   rev:{n:'Revendeurs',e:'🤝',r:.35,take:.5,pay:60,transF:.5,d:'Des boutiques vendent ta marque : du volume, mais tu leur vends à moitié prix et ils paient à 60 jours.'},
   shop:{n:'Boutiques',e:'🏪',r:.3,d:'Un bail, un·e vendeur·se, une vitrine qui attire : 1 boutique couvre ta ville, 3 de plus ta région, 20 de plus la France.'}},
  shop:{rentK:2.5,fitout:20000,amortQ:20,vit:.15},
  // Promotion par canal (§4.3) : k = efficacité (× √(budget / marché en €)) ; to = où va l'effet : notoriété durable (N, s'use de 15 %
  // par trimestre), buzz (s'use de 55 %), référencement (s'use de 4 %), réseau professionnel (pro : les revendeurs te connaissent, 12 %).
  promo:{
   reseaux:{n:'Réseaux sociaux',e:'📱',k:1.2,to:{N:.5,buzz:.5},d:'Rapides, mais l’effet s’use vite.'},
   influence:{n:'Influence',e:'🤳',k:1.5,to:{buzz:1},d:'Un pic de ventes à court terme, presque rien qui reste.'},
   salons:{n:'Salons pro',e:'🎪',k:.9,to:{N:.5,pro:.5},d:'Lents mais durables. Les revendeurs te découvrent.'},
   seo:{n:'Référencement',e:'🔎',k:.28,to:{seo:1},d:'Très lent au début, mais il dure des années.'},
   presse:{n:'Presse locale',e:'📰',k:1.3,to:{N:1},local:true,d:'Bon marché et durable, seulement dans ta ville et ta région.'}},
  // reach : se faire connaître d'un marché 22 fois plus grand ne coûte pas 22 fois plus cher (une campagne en ligne touche tout le pays) :
  // le budget se compare au marché de ta ville × taille^0,6.
  N:{wear:{N:.15,buzz:.55,seo:.04,pro:.12},wom:.4,max:4,reach:.6},
  noise:.14,                        // aléa de la demande, par zone et par trimestre (écart-type en log)
  // Accueil de chaque produit par le marché, tiré à la création et révélé après 2 trimestres de ventes (écart-type en log).
  // Une étude de marché (TODO : coût d'une étude pour une TPE à vérifier ; valeur prudente 2 000 €) l'annonce dès le départ, à ±7 % près.
  fit:.2, study:{cost:2000,err:.07},
  ret:{base:.02,slope:.3,max:.25},  // retours et réclamations : base + pente × manque de qualité
  shrink:.025,                      // démarque (casse, vol, erreurs) par trimestre sur le stock, sans temps de gestion
  decote:{age:4,f:.5},              // un invendu de plus de 4 trimestres perd la moitié de sa valeur (§4.4)
  // Capacité : unités de café traitées par trimestre (un produit compte 1 / hk). Le dirigeant à plein temps sur la production : 6 500 (≈ 100 paquets par jour ouvré), un·e employé·e 4 000.
  capF:6500, capEmp:4000,
  // Frais fixes par mois : local (loyer d'un T2 de ta ville, +15 % par salarié) ; assurance, expert-comptable, logiciels, site.
  // TODO : coût d'un expert-comptable et d'une assurance RC pro pour une SAS à vérifier ; valeur prudente 700 € par mois en tout.
  // pep : la première année, un local en pépinière d'entreprises à demi-tarif (TODO : loyers de pépinière à vérifier ; valeur prudente).
  // lineCost : chaque produit en plus du premier (photos, fiches, gestion de la gamme et du stock), par mois ; launchP : lancer un produit
  // (conception, prototypes, emballages, évaluation de sécurité des cosmétiques…). TODO : valeurs prudentes à vérifier.
  // stretch : une marque est d’abord connue pour son produit phare ; sa notoriété ne compte qu’à 60 % pour les autres produits de la gamme.
  stretch:.6, rentK:1, rentStaff:.15, frais:700, launch:1200, pep:{q:4,f:.5}, lineCost:800, launchP:15000, maxLines:4,
  // Concurrence qui réagit (§4.1). Nouvel entrant : quand ta marge (EBE) dépasse 12 % et que ta part d'une zone dépasse 12 %, 15 % de
  // risque par trimestre qu'un concurrent s'annonce ; il arrive le trimestre suivant (concurrence × 1,25, puis 2 % de moins par trimestre).
  // Guerre des prix : si ton prix passe plus de 4 % sous le marché, les concurrents s'alignent sur 60 % de ta baisse (35 % du chemin par
  // trimestre, jusqu'à −30 %) ; ils remontent quand tu remontes.
  rival:{p:.15,minSh:.12,minMg:.12,hit:1.25,max:2.5,relax:.02,gap:.04,match:.6,follow:.35,back:.2,floor:.7},
  // Valorisation (§4.7) : base = multiple de l'EBE retraité. TODO : multiples de transactions de PME du commerce à vérifier
  // (indices de transactions non cotées) ; valeur prudente 3,5. Une marque forte se vend plus cher (facteur « Marque »). rec = récurrence du CA (clients qui ne reviennent pas forcément) ;
  // dirNorm = coût normal d'un dirigeant remplaçant, par an (euros de 2026).
  val:{base:3.5,rec:.95,dirNorm:54000}
 },
 resto:{n:'Restauration',e:'🍽️',tag:'l’accessible',on:false,d:'Étape C.'},
 btp:{n:'BTP',e:'🏗️',tag:'le tendu',on:false,d:'Étape D.'},
 saas:{n:'Logiciel SaaS',e:'💻',tag:'le risqué',on:false,d:'Étape E.'}
};
// Équipe (§4.5) : coût employeur par mois, charges comprises, euros de 2026.
// Employé·e au SMIC : ≈ 1 900 à 1 980 € (réduction générale dégressive unique 2026 ; estimations de simulateurs privés, pas d'URSSAF).
// TODO : vérifier sur le simulateur de l'URSSAF ; les autres rôles (salaires bruts usuels × 1,3 à 1,45) sont des valeurs prudentes à vérifier
// sur les conventions collectives du commerce. Recruter coûte 1 mois de salaire, se séparer de quelqu'un 2 mois.
var ROLES={
  emp:{n:'Employé·e logistique',e:'📦',c:1970,d:'Prépare et expédie : +4 000 unités par trimestre (café).'},
  com:{n:'Commercial·e',e:'🤝',c:3300,d:'Fait connaître la marque : attractivité en hausse dans tes zones.'},
  man:{n:'Chef·fe d’équipe',e:'🧑‍💼',c:4300,d:'Encadre 8 personnes : sans lui ou elle, une grosse équipe perd en efficacité.'},
  cad:{n:'Directeur·rice des opérations',e:'🎓',c:7200,d:'Indispensable au-delà de 25 personnes. Rend la boîte moins dépendante de toi.'}
};
var ROLE_K=['emp','com','man','cad'];
// Rémunération du président de SAS (assimilé salarié) : environ 80 % de charges sur le net, soit un coût de 1,8 × le net.
// Ordre de grandeur utilisé depuis la v2 ; TODO : à vérifier sur le simulateur de l'URSSAF.
var DIR_COST=1.8;
// ACRE (aide aux créateurs) : 12 mois d’exonération partielle des cotisations du président de SAS ; depuis 2026, 25 % des cotisations
// Urssaf éligibles (hors retraite complémentaire) sous 75 % du plafond de la Sécurité sociale. Sources : relevés de cabinets (Clementine,
// Hayot Expertise, Weblex), 14 novembre 2026. TODO : à vérifier sur urssaf.fr ; valeur prudente : coût de 1,7 × le net la première année.
var ACRE_COST=1.7;
function dirCost(B){ return B&&iqOf(B)<4?ACRE_COST:DIR_COST; }
