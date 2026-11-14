'use strict';

/* ===== MOTEUR : outils ===== */
var nf=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
function eur(n){ n=Math.round(n||0); if (n===0) n=0; return (n<0?'−':'')+nf.format(Math.abs(n)).replace(/\s/g,' ')+' €'; }
function sgn(n){ return (Math.round(n)>0?'+':'')+eur(n); }
function pct(x,d){ d=d===undefined?1:d; var v=Math.round(x*100*Math.pow(10,d))/Math.pow(10,d); return (v>0?'+':v<0?'−':'')+String(Math.abs(v)).replace('.',',')+' %'; }
function pc(x,d){ d=d===undefined?1:d; return String(Math.round(x*100*Math.pow(10,d))/Math.pow(10,d)).replace('.',',')+' %'; }
function clamp(x,a,b){ return Math.max(a,Math.min(b,x)); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function r10(x){ return Math.round(x/10)*10; }
function sum(L,f){ var t=0; for (var i=0;i<L.length;i++) t+=f?f(L[i]):L[i]; return t; }
function mensu(P,ra,n){ if (!P) return 0; var r=ra/12; return r?P*r/(1-Math.pow(1+r,-n)):P/n; }

/* ===== MOTEUR : hasard (mulberry32, état rangé dans la sauvegarde : ST.rs) ===== */
var ST=null;
function rnd(){ var a=ST.rs=(ST.rs+0x6D2B79F5)|0; var t=Math.imul(a^(a>>>15),a|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
function gauss(){ var u=1-rnd(), v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function pick(L){ return L[Math.floor(rnd()*L.length)]; }

/* ===== MOTEUR : paramètres officiels 2026 ===== */
// Départ (cahier des charges v3, §1.2) : janvier 2026, 22 ans. Format Standard : 20 ans, soit 80 trimestres (§1.1).
var Y0=2026, A0=22, STD_YEARS=20;
// Âge légal de départ : 64 ans pour les assuré·es né·es à partir du 1er janvier 1969 (génération 2004 comprise).
// Source : service-public.fr, fiche F14043, vérifiée le 14 août 2026. Utile au format « Carrière » (étape G).
var RETIRE_AGE=64;
// Formats de partie (cahier unique §3.3). Carrière : jusqu'à l'âge légal de départ (RETIRE_AGE), soit 42 ans de jeu.
// rk : seuils de score des rangs 🥈 🥇 🏆 👑 (valeurs du jeu, propres à chaque format : un classement par format, jamais mélangés).
var FORMATS={
  rapide:{n:'Rapide',e:'⚡',years:10,d:'10 ans, 40 trimestres : fin en décembre 2035, à 31 ans.',rk:[20,80,250,1000]},
  standard:{n:'Standard',e:'🎯',years:20,d:'20 ans, 80 trimestres : fin en décembre 2045, à 41 ans.',rk:[50,250,700,3000]},
  carriere:{n:'Carrière',e:'🏛️',years:RETIRE_AGE-A0,d:'Jusqu’à la retraite, à 64 ans (fin 2067). Avant de partir : céder, transmettre ou garder ta société.',rk:[150,700,2000,8000]}};
var FMT_K=['rapide','standard','carriere'];
// « Passer des années » (§3.3) : la boîte tourne au pilote automatique, ni placement ni dilemme, −5 d'humeur et −5 de couple par an.
var PASS_COST=5, PASS_N=[1,2,3,5];
// Céder sa société en partant à la retraite : abattement fixe de 500 000 € sur la plus-value (impôt sur le revenu ; les prélèvements sociaux
// restent dus), art. 150-0 D ter du CGI, prorogé jusqu'au 31 décembre 2031 (loi de finances pour 2025, art. 70). Sources : impots.gouv.fr
// (« Dirigeant de société, je cède mes parts pour partir en retraite »), Bpifrance Création, vérifiées le 14 novembre 2026.
// Hypothèse validée par Flo le 15 novembre 2026 : le dispositif est reconduit au-delà de 2031, comme il l'a été en 2024.
var RETIRE_ABAT=500000;
// Transmettre (pacte Dutreil, art. 787 B du CGI) : 75 % de la valeur des titres exonérés, puis abattement de 100 000 € par enfant en ligne
// directe, puis le barème ; droits réduits de 50 % pour une donation en pleine propriété avant 70 ans. Sources : Bpifrance Création,
// notaires de Paris, vérifiées le 14 novembre 2026. TODO : barème des droits en ligne directe à vérifier sur service-public.fr (F14203).
var DUTREIL_EXO=.75, CHILD_ABAT=100000, DON_RED=.5;
var DON_BAREME=[[8072,.05],[12109,.10],[15932,.15],[552324,.20],[902838,.30],[1805677,.40],[Infinity,.45]];
var SMIC=1823.03;       // SMIC mensuel brut 2026, 35 h (cahier des charges v1, §4.1)
var SMIC_NET=1443;      // ≈ net correspondant
var LIVRET_CAP=22950, PEA_CAP=150000;
// Barème de l'impôt 2026 (revenus 2025), par part. Source : service-public.fr, fiche F1419, vérifiée le 15 avril 2026.
var IR_BAREME=[[11600,0],[29579,.11],[84577,.30],[181917,.41],[Infinity,.45]];
var QF_HALF=1807;       // plafonnement de l'avantage par demi-part (même source)
// Prélèvements sociaux 2026 : 18,6 % sur les placements financiers (CTO, PEA, dividendes), 17,2 % pour l'assurance vie et l'immobilier.
// Décision de Flo du 8 novembre 2026.
var PS=.186, PSF=.172, PFU_IR=.128;
// Impôt sur les sociétés : 15 % jusqu'à 42 500 € de bénéfice (PME : CA < 10 M€, capital détenu par des personnes physiques), 25 % au-delà.
// Source : entreprendre.service-public.gouv.fr, actualité A16250 (loi de finances pour 2023, art. 219 du CGI), vérifiée le 14 novembre 2026.
var IS_LOW=.15, IS_CAP=42500, IS_HIGH=.25;
// Prêt d'honneur : à 0 %, sans garantie ni caution, accordé à la personne (qui l'apporte à sa société) ; montant moyen 10 000 €,
// remboursé en 2 à 5 ans. Source : Bpifrance Création, « Prêt d'honneur » (bpifrance-creation.fr/pid530) et Initiative France,
// vérifiés le 14 novembre 2026. Le jeu plafonne au montant moyen, 10 000 €, remboursé sur 5 ans.
var HONOR_MAX=10000, HONOR_N=60;
// Délais de paiement entre professionnels : 60 jours après la date de la facture au plus (ou 45 jours fin de mois).
// Source : Code de commerce, art. L441-10 ; Banque de France, fiche 601 ; Bpifrance Création « Les principaux délais de paiement ».
// Vérifié le 14 novembre 2026. Aucun fournisseur du jeu ne dépasse ce plafond.
var PAY_MAX_DAYS=60;
// Prêt étudiant de l'école de commerce (§1.2 v3) : 15 000 €, remboursé sur 10 ans à 2,5 % (taux du prêt garanti de la v2, valeur du jeu).
var STU_LOAN=15000, STU_RATE=.025;
// Prêt bancaire de création : 5,5 % sur 5 ans (valeur du jeu depuis la v2), au plus 2 fois l'apport et 50 000 €.
// Il sera remplacé par l'étude de dossier (bilan, EBE, caution) à l'étape F.
var BANK_RATE=.055, BANK_NQ=20, BANK_LEV=2, BANK_MAX=50000;
// Découvert autorisé de la société : au plus 15 % du chiffre d'affaires des 4 derniers trimestres, 5 000 € au minimum.
// TODO (étape F) : taux réel d'un découvert professionnel à vérifier (Banque de France, taux d'usure). Valeur prudente : 9 % par an.
var OD_RATE=.09;

