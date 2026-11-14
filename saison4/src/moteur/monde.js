/* ===== MOTEUR : données du monde ===== */
// Loyers de marché charges comprises, ordres de grandeur 2026 (valeurs du jeu).
var CITIES={
  lille:{n:'Lille',sal:1,rent:{coloc:420,studio:560,t2:760,t3:980,maison:1250},d:'Loyers abordables, ville étudiante.'},
  lyon:{n:'Lyon',sal:1.04,rent:{coloc:500,studio:640,t2:880,t3:1150,maison:1500},d:'Logement plus cher, grosse clientèle.'},
  paris:{n:'Paris',sal:1.15,rent:{coloc:780,studio:950,t2:1450,t3:2050,maison:2700},d:'Le plus grand marché, des loyers hors de prix.'},
  bordeaux:{n:'Bordeaux',sal:1.01,rent:{coloc:480,studio:620,t2:850,t3:1100,maison:1450},d:'Douceur de vivre, prix élevés pour la province.'},
  marseille:{n:'Marseille',sal:1,rent:{coloc:430,studio:560,t2:780,t3:1000,maison:1350},d:'Soleil, loyers modérés.'},
  toulouse:{n:'Toulouse',sal:1.01,rent:{coloc:430,studio:560,t2:760,t3:980,maison:1300},d:'Ville jeune, loyers raisonnables.'},
  nantes:{n:'Nantes',sal:1.01,rent:{coloc:440,studio:580,t2:790,t3:1010,maison:1350},d:'Dynamique, loyers en hausse.'}
};
var CITY_E={lille:'🧇',lyon:'🦁',paris:'🗼',bordeaux:'🍷',marseille:'⛵',toulouse:'🚀',nantes:'🐘'};
var HOMES={parents:{e:'🏡',t:'Chez tes parents'},coloc:{e:'🛋️',t:'En colocation'},studio:{e:'🛏️',t:'Un studio'},t2:{e:'🏠',t:'Un T2'},t3:{e:'🏠',t:'Un T3'},maison:{e:'🏡',t:'Une maison'}};
// Profil de départ (§1.2 v3) : un petit bonus, jamais un plafond. sav = épargne de départ (2 000 à 8 000 €).
var STARTS={
  com:{e:'💼',n:'École de commerce',d:'+10 % d’efficacité marketing la première année. Prêt étudiant de 15 000 € à rembourser sur 10 ans.',sav:3000,stu:STU_LOAN,mk:.1},
  alt:{e:'🔧',n:'Alternance ou apprentissage',d:'Pas de dette. Une compétence technique : plus de qualité en BTP et en restauration (secteurs à venir).',sav:3000},
  ing:{e:'⚙️',n:'École d’ingénieurs ou informatique',d:'Coût de développement −15 % en logiciel SaaS (secteur à venir).',sav:3000,dev:.15},
  auto:{e:'🧭',n:'Autodidacte',d:'Rien en plus, sauf 3 000 € d’épargne de plus.',sav:6000}
};
var BIZN=['Maison Lumen','Atelier Phoenix','Comptoir du Nord','Totem & Fils','Bellevue Paris','Karma Studio'];
var PSEUDOS={h:['Le Loup de Lille','Tom Krach','Max Dividende','Le Baron du PEA','Hugo Cash'],f:['Reine du PEA','Lou Dividende','La Baronne','Inès Krach','Jade Rendement']};
var PARTN={h:['Julie','Camille','Sarah','Léa','Manon','Inès','Chloé'],f:['Thomas','Hugo','Karim','Lucas','Maxime','Yanis','Paul']};

