/* ===== MOTEUR : placements ===== */
var ENV={
  livret:{n:'Livret A',e:'🐷'},
  pea:{n:'PEA',e:'🇫🇷',lim:5,d:'Actions européennes. Avant 5 ans, un retrait clôture le plan et les gains sont taxés à 31,4 %. Après 5 ans : seulement les prélèvements sociaux, 18,6 %. Versements plafonnés à 150 000 €.'},
  cto:{n:'Compte-titres',e:'🌍',lim:0,d:'Le monde entier, sans plafond. Plus-values et dividendes taxés à 31,4 % (flat tax : 12,8 % d’impôt + 18,6 % de prélèvements sociaux).'},
  av:{n:'Assurance vie',e:'🛡️',lim:8,d:'Avant 8 ans : 30 % sur les gains retirés. Après 8 ans : abattement de 4 600 € de gains par an (9 200 € en couple marié), puis 7,5 % + 17,2 % de prélèvements sociaux.'},
  pee:{n:'PEE',e:'🏢',lim:5,d:'Plan d’épargne entreprise. Ton employeur ajoute 50 % de tes versements (jusqu’à 1 500 € par an). Bloqué 5 ans. Gains soumis aux prélèvements sociaux seulement.'}
};
// mu : rendement moyen (nominal) ; b : sensibilité au marché ; i : risque propre ; sri : indicateur de risque 1 à 7 (comme le DIC).
var ASSETS={
  pea:[
    {id:'cac',e:'🇫🇷',n:'ETF CAC 40',s:'Les 40 plus grosses entreprises françaises',mu:.068,b:1,i:.03,sri:4},
    {id:'monp',e:'🌍',n:'ETF Monde (éligible PEA)',s:'1 500 entreprises, version PEA',mu:.072,b:.95,i:.025,sri:4},
    {id:'luxe',e:'👜',n:'Maison Vendôme',s:'Luxe · très cyclique',mu:.08,b:1.2,i:.18,sri:6},
    {id:'aero',e:'✈️',n:'Aéro Atlantique',s:'Aéronautique · sensible aux crises',mu:.072,b:1.3,i:.2,sri:6},
    {id:'bnq',e:'🏦',n:'Banque Rhodanienne',s:'Banque · gros dividendes, gros risques',mu:.068,b:1.35,i:.2,sri:6},
    {id:'phar',e:'💊',n:'Sanoris',s:'Pharmacie · défensive',mu:.062,b:.55,i:.12,sri:5}
  ],
  cto:[
    {id:'mond',e:'🌍',n:'ETF Monde',s:'La base d’un portefeuille long terme',mu:.072,b:1,i:.02,sri:4},
    {id:'sp',e:'🇺🇸',n:'ETF S&P 500',s:'Les 500 géants américains',mu:.076,b:1.05,i:.04,sri:4},
    {id:'ndq',e:'💻',n:'ETF Nasdaq 100',s:'La tech américaine',mu:.085,b:1.3,i:.07,sri:5},
    {id:'emg',e:'🌏',n:'ETF Pays émergents',s:'Chine, Inde, Brésil…',mu:.07,b:1.15,i:.09,sri:5},
    {id:'neur',e:'🤖',n:'Neuronia',s:'Startup d’IA cotée · tout ou rien',mu:.08,b:1.6,i:.45,sri:7},
    {id:'or',e:'🥇',n:'Or',s:'Valeur refuge en temps de crise',mu:.04,b:-.3,i:.13,sri:4},
    {id:'oat',e:'📜',n:'Obligations d’État',s:'Prêter à l’État français · peu de risque',mu:.03,b:-.1,i:.035,sri:2}
  ],
  av:[
    {id:'feur',e:'🔒',n:'Fonds euros',s:'Capital garanti · suit les taux',fixed:true,sri:1},
    {id:'ucm',e:'🌍',n:'Unité de compte ETF Monde',s:'Les actions mondiales, dans l’assurance vie',mu:.068,b:1,i:.02,sri:4},
    {id:'scpi',e:'🏢',n:'Unité de compte SCPI',s:'De l’immobilier de bureaux en parts · ≈ 4,5 % par an',mu:.042,b:.15,i:.04,sri:3}
  ],
  pee:[
    {id:'peef',e:'🏭',n:'Fonds de ton entreprise',s:'Actions de ton employeur',mu:.07,b:1.1,i:.15,sri:6},
    {id:'peed',e:'⚖️',n:'Fonds diversifié',s:'Moitié actions, moitié obligations',mu:.05,b:.5,i:.02,sri:3}
  ]
};
function asset(id){ for (var k in ASSETS) for (var i=0;i<ASSETS[k].length;i++) if (ASSETS[k][i].id===id) return ASSETS[k][i]; return null; }
function envOf(id){ for (var k in ASSETS) for (var i=0;i<ASSETS[k].length;i++) if (ASSETS[k][i].id===id) return k; return null; }
// Une mauvaise année (environ 1 an sur 10) pour une mise donnée.
function badYear(a,x){ if (a.fixed) return 0; var r=a.mu+a.b*(-.25-.07)-1.3*a.i; if (a.b<0) r=a.mu-.12-1.3*a.i; return Math.min(0,Math.round(x*Math.max(-.95,r))); }


