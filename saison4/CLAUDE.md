# La Corbeille · Saison 4 : brief pour Claude Code

Ce fichier est lu au début de chaque session qui touche à `saison4/`. **La seule référence des règles et des chiffres est le cahier des charges unique** (`saison4/CAHIER_UNIQUE_SAISON4.md`, 14 novembre 2026). En cas de doute, il gagne ; s'il ne dit rien, on pose la question à Flo, on ne va pas chercher dans les archives (`docs/saison4/archives/` : cahiers v1, v2, v3 et prototype, pour l'histoire seulement). Les chiffres marqués « à vérifier » sont confirmés sur une source officielle ou professionnelle avant d'être codés, source en commentaire ; sinon une valeur prudente avec `TODO`. Pour tout le reste (Flo, ton, commits, publication), le `CLAUDE.md` de la racine s'applique.

La version 3.15 (racine, `src/la-corbeille.html`) est **gelée** : plus de retouche, sauf bug (cahier unique §9).

---

## 1. Le jeu (étape 1 du cahier unique livrée le 14 novembre 2026)

Un jeu de gestion d'entreprise au trimestre, avec la vie perso et le patrimoine autour. **Janvier 2026, 22 ans** : sexe, pseudo, ville (`CITIES` : Lille, Lyon, Paris, Bordeaux, Marseille, Toulouse, Nantes), **profil de départ** (`STARTS`, §3.1), logement, **secteur** (seul le Commerce est ouvert), **produit** (vêtements, cosmétiques, café ; étude de marché en option), puis le nom et le financement de la boîte. Création confirmée par une feuille « Tu es sûr·e ? ».

**Formats** (§3.3, `FORMATS`) : ⚡ Rapide (10 ans, fin 2035), 🎯 Standard (20 ans, fin 2045, par défaut), 🏛️ Carrière (jusqu'à 64 ans, fin 2067, `RETIRE_AGE`). Choisi à la création (2e écran). À la fin d'un Rapide ou d'un Standard : « Continuer en Carrière » (`continueCareer`, le score du format fini est gardé dans `ST.scores`). En Carrière, avant la retraite : « Que faire de ta société ? » (`exitInfo`, `careerExit`) : la céder (abattement de 500 000 € sur la plus-value, art. 150-0 D ter, prorogé jusqu'au 31 décembre 2031 ; supposé reconduit après 2031, validé par Flo le 15 novembre 2026), la transmettre à ses enfants (pacte Dutreil : 75 % exonérés, 100 000 € par enfant, droits −50 % avant 70 ans ; ce qui est transmis compte dans le score), ou la garder.

**Tutoriel** (§3.2) : 2025, 21 ans, en stage chez Maison Verdier, une PME du produit choisi. 4 écrans avec Sophie, entre le produit et le financement : budget perso (le salaire nécessaire calculé, coût d'un président ≈ 1,8 × le net), compte de résultat (l'EBE), trésorerie (rentable mais à découvert en novembre : le BFR), préparer sa création (SAS, prêt d'honneur, banque, puis un prévisionnel prudent / central / ambitieux tiré du vrai marché). Obligatoire à la première partie (`la-corbeille-s4-tuto` dans le navigateur), « Passer le tutoriel » ensuite. Le prévisionnel (`ST.tutoFc`) est comparé au CA réel de 2026 dans le bilan de l'année (`tutoCheck`).

**« Passer des années »** (§3.3, `passYears`, accueil en janvier) : 1, 2, 3 ou 5 ans au pilote automatique, la Une de l'année laissée de côté, comptes clôturés sans dividende, −5 d'humeur et −5 de couple par an ; impossible avec un dossier urgent (`passBlock` : découvert de la boîte ou du compte, moins de 2 mois de charges en trésorerie, année entamée) ; s'arrête dès que la boîte passe à découvert ou fait faillite.

**Score et fin** (§3.4) : `scoreOf()` = (patrimoine net en euros de 2026 + transmis) / 1 000 × (0,4 + 1,2 × bien-être moyen / 100), bien-être de chaque année `ST.wb` = 0,6 × humeur + 0,4 × couple (30 si célibataire). Rangs 🥉 à 👑 avec des seuils propres à chaque format (`FORMATS[…].rk`, valeurs du jeu). Écran de fin : rang, score détaillé, patrimoine, bien-être, histoire de la société (`ST.bizY` : créations, faillites, meilleure et pire année), succès, scores gardés, classement du format, résultat à copier. **Classement local par format** (`la-corbeille-s4-lb`, 10 meilleurs scores du navigateur, jamais mélangés), aussi sur l'écran titre.

**Dilemmes de vie** (§7.4, `moteur/catalogue.js`, `EVENTS`) : 60 dilemmes, la décision de l’année (au plus une, à prendre avant la clôture, jamais la même en 5 ans), étiquetés par âge et par situation (`tg(âge min, âge max, seul / couple / marie / enfants)`). Chaînes : Karim (le prêt, sa startup en pari au curseur dénouée 2 ou 3 ans plus tard, puis la suite selon le résultat, `ST.flags.dos_kstart`), les parents (malaise, aide, déménagement, maison de retraite 2 400 €/an pendant 5 ans, héritage de 40 000 à 100 000 € sous l’abattement de 100 000 €), l’amour (rencontre, appli, ex, mariage, voyage de noces, enfants, crèche, nuits, ados). Partenaire du sexe opposé, accords selon le sexe du joueur (testé). Les parents ne paient jamais, sauf un billet de 200 € à Noël « à investir » ; la donation pour une première résidence principale viendra avec l’immobilier. 5 paris au curseur (krach, IA du cousin, jeton, toile, vin en primeur). Bots : `evAuto` (prudent = le moins coûteux, risqué = le choix actif, hasard).

**Événements d’entreprise** (§4.2, `moteur/evenements-entreprise.js`, `QEVS`) : 43 événements en 7 familles (clients, fournisseurs, équipe, concurrence, État, coups du sort, argent), dont 2 paris au curseur (influenceur, soldeur) et 14 qui ouvrent un dossier (`ST.bdoss`, dénouement 1 à 3 ans plus tard, nouvelle intermédiaire sur l’accueil, « Dossiers en cours »). Tiré à la fin d’un trimestre pour le suivant (`drawQev`, `QEV_P` = 1/3), jamais pendant les 3 premiers trimestres d’une boîte (`QEV_Q0`), jamais deux fois en 5 ans, filtré par la boîte (taille, zones, canaux, équipe, trésorerie). Effets : charge ou produit exceptionnel compté dans le résultat (`bHit`), effets temporaires (`bMod` : demande, coût d’achat, qualité, capacité, prix encaissé, découvert, revendeurs), notoriété, équipe, concurrent annoncé. Montants proportionnels au CA (`QEV_K` = 0,6, valeurs du jeu). À trancher avant de jouer le trimestre (carte en tête de l’onglet Entreprise et de l’accueil) ; sans réponse, le choix prudent (`safe`) s’applique ; « Passer des années » le prend aussi et le résume (« Ce que le pilote a tranché pour toi ») ; le bilan de l’année liste les événements.

**Stratégie commerciale** (cahier unique §5.7, §6.1) : cinq zones (Ville → Région → France → Europe → International), canaux (site, places de marché, revendeurs, boutiques), promotion par zone et par canal, concurrence qui réagit (guerre des prix, nouvel entrant annoncé un trimestre avant), gamme de produits (lancer, remplacer, arrêter), fermeture de la boîte (liquidation amiable ou dépôt de bilan).

**Interactions** (cahier unique §2) : un simple appui partout, aucun « Maintenir ». Seules les actions irréversibles passent par une feuille « Tu es sûr·e ? » qui rappelle les chiffres, puis « Confirmer » (`confirmSheet`) : créer la boîte, emprunter, ouvrir une zone, déposer le bilan ou fermer, changer, lancer ou arrêter un produit. Les messages (`toast`) ne recouvrent jamais le texte : dans une feuille ou sur l'écran de résultat, ils prennent place dans le flux (`.toast.inl`, `pinToast`). Le prévisionnel est replié sur mobile (résultat, trésorerie, bouton ; moins d'un quart de l'écran), dépliable, toujours déplié sur ordinateur. Format **Standard** : 20 ans, 80 trimestres, fin en décembre 2045 (`ST.endY`).

**Boucle d'un trimestre** (§4.1) : tableau de bord (onglet 🏢 Entreprise : 6 chiffres clés, courbe sur 8 trimestres, alertes) → décisions préremplies (« Garder mes réglages » d'un appui, ou « Décider le T… » avec un prévisionnel en fourchette en direct) → résultat animé et « Pourquoi ? ». **Après le T4** : la décision de l'année (la Une), « Que fais-tu du résultat ? » (réinvestir, prime, dividende), le récap (vie pro, patrimoine, vie perso), puis le bilan animé de l'année.

Publié sur GitHub Pages : `https://malaraxx.github.io/la-corbeille/saison4/`. Un lien `#graine-123456` impose la graine (tests et parties à comparer).

---

## 2. Fichiers et commandes

```
saison4/CAHIER_UNIQUE_SAISON4.md ← la seule référence
saison4/src/                      ← LA source, en morceaux (cahier unique §9) ; ordre d'assemblage dans src/ORDRE.txt
  page/tete.html, style.css, page/corps.html, page/fin.html   ← <title>, CSS, balisage des écrans
  moteur/   outils, monde, placements, perso, entreprise, annee, evenements, sauvegarde, catalogue, conseils
  secteurs/ commerce.js (SECTORS, ROLES : tous les paramètres d'entreprise)
  ui/       demarrage, creation, hub, entreprise, cloture, perso (fragments d'une même fonction, ne se lisent pas seuls)
saison4/index.html                ← généré, ne jamais éditer
saison4/tools/build.mjs           ← assemble les morceaux (assemble(), source au format artifact) et ajoute le squelette (marqueur : <main class="app" id="app">)
saison4/tests/run.mjs             ← tests du moteur dans node:vm (sans DOM, Math.random interdit) ; --balance pour l'équilibrage
saison4/tests/balance.mjs         ← les 6 bots du §8 (makePlayer) et le rapport ; écrit saison4/tests/balance-s4.json
saison4/tests/e2e.mjs             ← partie Standard complète Playwright, mobile 390×844 et desktop 1440×900, captures
saison4/tests/peek.mjs            ← déroule une partie (node saison4/tests/peek.mjs premium/cosm/lyon 42)
docs/saison4/archives/            ← cahiers v1, v2, v3 et prototype (archives, ne font plus foi)
```

| Commande | Rôle |
|---|---|
| `npm run build:s4` | régénère `saison4/index.html` |
| `npm run test:s4` | vérifie que l'index est à jour, puis les tests du moteur (≈ 5 s) |
| `npm run balance:s4` | 6 bots × 300 parties, Commerce, Standard (≈ 1 min) ; `-- --n=60` pour aller vite |
| `npm run e2e:s4` | partie Standard complète mobile et desktop (≈ 10 min) ; `node saison4/tests/e2e.mjs --years=2` pour un tour rapide |

Playwright s'installe sans l'enregistrer : `npm i --no-save playwright@1.49.1 && npx playwright install chromium`.

---

## 3. Architecture du fichier source

Un seul `<script>` une fois assemblé (les tests chargent la source par `assemble()`), en deux parties. **Ajouter un morceau** : créer le fichier, l'inscrire dans `src/ORDRE.txt` à sa place, `npm run build:s4`. Le découpage du 14 novembre 2026 redonne la source d'avant à l'octet près (tests, équilibrage et e2e identiques).
- **`/* ===== MOTEUR : … ===== */`** : outils, hasard, paramètres officiels, données du monde, **secteurs** (`SECTORS`, `ROLES`), placements, état, patrimoine, fiscalité, budget perso, création, **entreprise** (outils, création, trimestre, « Pourquoi ? », décisions et prévisionnel, actions, trimestre complet, clôture annuelle, valorisation), économie, carrière hors entreprise, vie perso, clôture de l'année, Une, événements, dossiers, succès, sauvegarde, conseils. Aucune référence au DOM.
- **`/* ===== UI : … ===== */`** dans `if (typeof document!=='undefined'&&document.getElementById('app')) (function(){ … })();` : effets, création (`FLOW`), hub (`VIEWS.home`, `VIEWS.biz`, `VIEWS.dec`, `VIEWS.budget`, `VIEWS.inv`, `VIEWS.profil`), résultat du trimestre (`showQuarter`), clôture (`annual`, `affectSheet`, `preRecap`, `showBilan`, `endGame`), conseils « ! ».

**Hasard** : `rnd()` (mulberry32) lit et écrit `ST.rs`. `Math.random` est interdit dans le moteur (le bac à sable des tests lève une erreur). Le cœur du trimestre, `runQuarter(B, d, X)`, ne tire rien : les aléas (bruit de demande par zone, retard de livraison, conjoncture, accueil du produit) arrivent dans `X`, tirés par `playQuarter`. Le prévisionnel rejoue `runQuarter` sur une copie de `BIZ`, sans aléa.

**Vues pures** (testé à chaque trimestre) : `forecast()`, `bizValue()`, `payNeeded()`, `affectPreview()`, `budget()`, `net()`, `tipsFor()`, `yearNews()`, `where100()`.

**Argent** : tout mouvement perso passe par `cash(montant, catégorie)` (invariant `ST.cash = Σ ST.flow`) ; tout mouvement de la société par **`bizCash(montant, catégorie)`** (invariant `BIZ.cash = Σ BIZ.flow`). Les deux sont strictement séparés : seuls le salaire (dans le budget perso), la prime, les dividendes, l'apport (capital, compte courant d'associé) et son remboursement passent de l'un à l'autre. Montants en euros courants ; `ST.cpi` indice des prix (1 en 2026) ; `real(x)` en euros de 2026.

### État `ST` (sauvegardé sous `la-corbeille-s4`, `v` = 3)

| Champ | Contenu |
|---|---|
| `seed`, `rs` | graine et état du hasard |
| `sexe`, `pseudo`, `city`, `start`, `home`, `fmt`, `endY` | identité, ville, profil de départ (`STARTS`), logement, format, dernière année |
| `year`, `q`, `age`, `cpi`, `eco`, `ecoY` | date (q = 1 à 4, 5 = les quatre trimestres sont joués, clôture à faire), économie connue (an dernier) et économie de l'année tirée en janvier (cachée) |
| `prof` | `chef`, `chomage`, `salarie` (CDD de transition), `retraite` (format Carrière) |
| `cash`, `livret`, `env`, `debts`, `doss` | perso : compte, Livret A, enveloppes (pas encore d'interface), dettes (`stu`, `honneur`, `conso`), dossiers |
| `biz` | **BIZ**, ou `null` (voir ci-dessous) ; `bizPast` = boîtes passées (faillites) |
| `job`, `cho`, `surend` | CDD, chômage, plan de surendettement |
| `hum`, `couple`, `partner`, `pInc`, `married`, `kids`, `rep` | vie perso |
| `ev`, `evDone`, `evY`, `une`, `yr`, `flags` | décision de l'année, la Une, compteurs de l'année (`div`, `prime`…) |
| `xp`, `ach`, `hist`, `log`, `humH`, `over`, `lastQ` | niveau, succès, patrimoine par année, journal, fin de partie, dernier trimestre |

**BIZ** (`ST.biz`) : `sector`, `name`, `prod` (produit phare : celui qui fait le plus de CA), `pos` (entrée, milieu, premium), `cash`, `flow`, `share`, `capIn`, `cca` (compte courant d'associé), `zones{ville,region,france,europe,inter:{open,N,buzz,seo,pro,cx,pw,fit,fitEst,n}}` (notoriété durable, buzz, référencement, réseau pro ; concurrence × `cx` ; prix des concurrents × `pw` ; accueil de la marque dans la zone), `lines{produit:{lots[{n,uc,q,age,dep}],pipe[{n,uc,q,at}],fit,fitEst,since,n,known}}` (la gamme : stock au plus ancien d'abord, commandes en route, accueil caché puis révélé), `ch{mp,rev}` (canaux), `shops` (boutiques), `recv[{a,at}]` (revendeurs à encaisser), `payables[{a,at}]` (fournisseurs), `bank{left,rate,pmt}`, `team{emp,com,man,cad}`, `pay` (salaire net mensuel), `dec` (réglages du dernier trimestre : `order{produit:n}`, `promo{zone}`, `pch{zone:canal}`, `ch`, `shops`…), `hist[]` (par trimestre : `i`, `ca`, `mb`, `ebe`, `res`, `cash`, `D`, `Dp{produit}`, `sold`, `dir`, `N`, `util`, `rev`), `years[]` (comptes annuels), `amort[]`, `lossCarry` (déficits reportables), `ran` (report à nouveau), `studied{produit}` (ce qu'a dit l'étude de marché), `threat{z,at}` (concurrent annoncé), `adj{c,l}` (lancements, primes exceptionnelles et pertes de déstockage à passer en charge au prochain trimestre), `red` (trimestre de tolérance au-delà du découvert), `odL` (découvert autorisé au dernier trimestre), `affY`, `last` (résumé du dernier trimestre et son « Pourquoi ? »). `ST.fits{f,e}` : accueil de chaque produit et ce qu'en dirait l'étude, tirés en début de partie et à chaque nouveau projet.

**Migrations** : `migrate()`. Les parties v1 et v2 (études, moteur annuel) ne se convertissent pas : `restore` renvoie `{legacy:true}`, l'écran titre explique et efface. Une partie v3 (étape A) passe en v4 (`migBiz`) : son stock devient la ligne de son produit, ses zones gagnent les nouveaux champs, sa commande devient `{produit:n}` (testé).

---

## 4. Chiffres officiels (sources en commentaire dans le code)

| Paramètre | Valeur | Source |
|---|---|---|
| Âge légal de départ | 64 ans (`RETIRE_AGE`, format Carrière) | service-public.fr F14043, vérifiée le 14 août 2026 |
| Barème de l'impôt 2026 | 0 / 11 / 30 / 41 / 45 %, plafond 1 807 € par demi-part | service-public.fr F1419, vérifiée le 15 avril 2026 |
| Impôt sur les sociétés | 15 % jusqu'à 42 500 € (PME), 25 % au-delà ; déficits reportés | entreprendre.service-public.gouv.fr A16250 (art. 219 du CGI), vérifiée le 14 novembre 2026 |
| Prêt d'honneur | 0 %, sans garantie, à la personne ; moyenne 10 000 € ; 2 à 5 ans → jeu : 10 000 € au plus, 5 ans | Bpifrance Création « Prêt d'honneur » (pid530), Initiative France, vérifiés le 14 novembre 2026 |
| Délais de paiement entre professionnels | 60 jours au plus (ou 45 jours fin de mois) ; fournisseurs du jeu : 0, 30, 45 jours | Code de commerce L441-10, Banque de France fiche 601, Bpifrance Création, vérifiés le 14 novembre 2026 |
| SMIC brut 2026 | 1 823,03 € | cahier des charges v1 |
| Prélèvements sociaux, flat tax | 18,6 % / 17,2 % ; PFU 31,4 % (dividendes, plus-values) | décision de Flo du 8 novembre 2026 |
| Vente à distance dans l'UE | au-delà de 10 000 € par an (seuil unique UE), TVA du pays de l'acheteur, guichet unique OSS | impots.gouv.fr « Suis-je concerné ? » (guichet de TVA UE), vérifié le 14 novembre 2026 |

**Valeurs prudentes avec `TODO`** (aucune source officielle trouvée, à vérifier avant d'être affinées) : coût employeur des rôles (`ROLES` : employé·e 1 970 €/mois, ≈ SMIC avec la réduction générale dégressive 2026 d'après des simulateurs privés ; commercial·e 3 300 €, chef·fe d'équipe 4 300 €, directeur·rice des opérations 7 200 €) ; coût du président de SAS = 1,8 × le net (`DIR_COST`), 1,7 la première année avec l'ACRE (`ACRE_COST` : 25 % des cotisations Urssaf éligibles depuis 2026 selon des cabinets, à confirmer sur urssaf.fr) ; découvert professionnel à 9 % (`OD_RATE`), divisé par deux en crise ; assurance, expert-comptable, logiciels 700 €/mois ; local en pépinière à demi-tarif la première année ; multiple de base du commerce 3,5 × l'EBE retraité ; droits de douane à l'import d'Asie (TARIC, non confirmés : vêtements 12 %, café 7,5 %, cosmétiques 0 %, accessoires et déco 4 %) ; douane et taxes à l'international 10 % du prix ; TVA moyenne des pays de l'UE 21,5 % ; places de marché 15 % de commission et 39 € HT par mois (relevés privés concordants, barème officiel à vérifier par catégorie) ; boutique = 2,5 × le loyer d'un T2 + un·e vendeur·se, agencement 20 000 € ; frais fixes des zones lointaines (France 4 000, Europe 10 000, International 20 000 € par mois) ; étude de marché 2 000 € ; lancement d'un produit 15 000 € et 800 € par mois de gestion de gamme ; remises sur volume. Prêt bancaire de création 5,5 % sur 5 ans et prêt étudiant 2,5 % sur 10 ans : valeurs du jeu depuis la v2, remplacées à l'étape F.

---

## 5. Règles du moteur (valeurs de référence, toutes dans `SECTORS.commerce`)

- **Demande** (§5.1, `runQuarter`) : par produit, par zone ouverte et par canal, `Marché × Saison (0,9 / 0,95 / 0,85 / 1,3) × Conjoncture^cy × Part × Accès des canaux`, `Part = A / (A + Concurrence × cx)`, `A = (prix / prix des concurrents)^−ε × (qualité/attendue)^α × (1 + notoriété) × adéquation × effet commercial × accueil du produit × accueil de la zone × vitrine`. Positionnements (`pos`) : entrée (ε 2,8, prix ×0,72, volumes ×1,35, profite des crises : cy −0,5), milieu (ε 1,9), premium (ε 1,4, prix ×1,63, volumes ×0,3, cy 2,2). Taille du segment premium par produit (`pv`). Bruit de demande 14 % par zone. Conjoncture (`conjOf`) : la Bourse de l'année (krach 0,86, repli 0,94, sinon 0,97 à 1,05).
- **Zones** (`zones`, ouvertes dans l'ordre) : Ville (taille 1, concurrence 11, transport 8 % du prix), Région (×4, 22, 12 %, 15 000 €), France (×22, 250, 14 %, 60 000 € + 4 000 €/mois), Europe (×120, prix ×1,06, 450, 20 %, TVA du pays client −1,2 %, 150 000 € + 10 000 €/mois), International (×600, prix ×1,2 validé par Flo, 1 400, 30 %, douane 10 %, 300 000 € + 20 000 €/mois). Entrée amortie sur 8 trimestres. **Accueil de la marque** dans une zone lointaine tiré à l'ouverture (écart-type 25 / 45 / 70 %) et révélé après deux trimestres : s'étendre est un pari.
- **Accueil du produit** (retour de Flo du 14 novembre 2026) : tiré par produit en début de partie (écart-type 20 % ; 45 % pour les accessoires et la déco, lancés ensuite), caché deux trimestres puis affiché en clair (« ton produit plaît moins que prévu : −16 % de demande ») dans « Pourquoi ? », les nouvelles du trimestre et le tableau de bord. **Étude de marché** (2 000 €, à la création ou à un lancement) : l'accueil à ±7 % près, dès le départ.
- **Gamme** (§6.1) : jusqu'à 4 produits (vêtements, cosmétiques, café, accessoires, déco). Lancer : 15 000 € (+ étude) et 800 €/mois ; la notoriété ne compte qu'à 60 % hors du produit phare (celui qui fait le plus de CA). Changer de produit : lancement + stock de l'ancien vendu à un soldeur à moitié prix (la perte passe en charge) ; −30 % de notoriété si c'était le seul produit. Changer de positionnement : −30 % de notoriété.
- **Canaux** (`ch`, accès = 1 − Π(1 − r), ramené au site) : site (r 0,5), places de marché (r 0,35, 15 % de commission, 39 €/mois), revendeurs (r 0,35 × réseau pro, vendus à moitié prix, payés à 60 jours : créances `recv`, transport moitié moins cher), boutiques (r 0,3 × couverture : 1 pour la ville, 3 de plus pour la région, 20 pour la France ; bail 2,5 × T2 + un·e vendeur·se ; 20 000 € d'agencement sur 5 ans ; vitrine +15 % d'attractivité ; fermer coûte 3 mois de loyer).
- **Promotion par zone et par canal** (§5.3) : `effet = k × √(budget / (marché de ta ville en € × taille^0,6))` (une campagne touche tout un pays), réparti dans quatre stocks qui s'usent différemment : notoriété (−15 %/trimestre), buzz (−55 %), référencement (−4 %), réseau pro (−12 %, nourrit les revendeurs). Réseaux sociaux (k 1,2, moitié buzz), influence (1,5, tout en buzz), salons (0,9, notoriété + réseau pro), référencement (0,28, très lent, très durable), presse locale (1,3, ville et région seulement). Bouche-à-oreille 0,4 × part × qualité ; ruptures et attente l'abîment. +10 % la première année (école de commerce).
- **Positionnement et risque** (demandes de Flo du 14 novembre 2026) : l'entrée de gamme est le choix prudent : demande deux fois moins aléatoire (`nz` 0,4), accueil du produit atténué (`fw` 0,3 : accueil^0,3), préparation plus rapide (`hk` 1,25, produits simples), volumes ×1,65, résiste aux crises (cy −0,5) ; potentiel limité : la marque compte moins (`nw` 0,5 : (1 + N)^0,5), exportation difficile (adéquation 0,75 / 0,6 / 0,5 en France, Europe, International), marges fines. Chaque option affiche son risque mesuré par `balance:s4` avec la même gestion (bot raisonnable, graine 11) : entrée « Le choix prudent, potentiel limité » (23 % de faillites, médiane 357 k€, meilleure 1,6 M€, 1re année en perte 16 %), milieu « Risque modéré, bon potentiel » (22 %, 405 k€, 9 M€, 45 %), premium « Gros potentiel, gros risque » (57 %, 108 k€, 16 M€). Cibles avec les tolérances de Flo : entrée ≤ 28 % et médiane 150 à 350 k€ sous le milieu (**WARN** : 357 k€) ; milieu 20 à 30 % ; premium 45 à 58 %.
- **Concurrence qui réagit** (`rival`) : prix plus de 4 % sous le marché → les concurrents s'alignent sur 60 % de la baisse (35 % du chemin par trimestre, jusqu'à −30 %) et remontent ensuite ; marge (EBE) > 12 % et part > 12 % dans une zone → 15 % de risque par trimestre qu'un concurrent s'annonce, il arrive le trimestre suivant (concurrence × 1,25, puis −2 % par trimestre).
- **Ventes** (§5.2) : par produit `min(demande, stock)`, puis l'équipe prépare au prorata si elle sature. Retours = 2 % + 30 % × manque de qualité. Démarque 2,5 % du stock par trimestre. **Soldes** en T1 et T3. CA net des commissions et de la marge des revendeurs.
- **Fournisseurs** (§6.1, `sup`) : France (coût ×1,2, qualité 1,12, minimum 150, 30 jours), Europe (×1, minimum 400, 45 jours, retard 8 % : la moitié glisse), Asie (×0,68 + droits de douane du produit, qualité 0,8, minimum 1 500, payé à la commande, livré au trimestre suivant, retard 15 %). Remises sur volume au-delà de 10 fois le minimum (jusqu'à −30 %). Invendu de plus de 4 trimestres décoté de moitié.
- **Capacité et équipe** (§5.5) : en unités de café par trimestre (un produit en demande 1 / hk) : dirigeant 6 500 × part de temps sur la production, employé·e 4 000. Complexité au-delà de 8 personnes par chef·fe d'équipe et de 25 sans direction. Recruter : 1 mois de salaire ; se séparer : 2 mois.
- **Charges** : local (T2 de la ville, +15 % par salarié, à demi-tarif en pépinière la 1re année), 700 €/mois de frais + gamme + places de marché + zones lointaines, équipe, boutiques, toi (net × 1,8 ; 1,7 la 1re année avec l'ACRE), promotion, intérêts. IS à la clôture annuelle.
- **Trésorerie** (§5.4) : BFR = stock (en route compris) + revendeurs à encaisser − fournisseurs. Découvert autorisé 15 % du CA des 4 derniers trimestres (5 000 € au moins), divisé par deux pendant un krach. Au-delà : apport automatique en compte courant si c'est moins de la moitié de ton argent disponible ; sinon un trimestre de tolérance, puis faillite (immédiate au-delà du double). **Fermer sa boîte** (`bizClose`) : liquidation amiable si l'actif couvre les dettes (compte courant puis boni, flat tax au-delà de l'apport), sinon dépôt de bilan.
- **Prévisionnel** (§4.1, `forecast`) : trois simulations sur une copie (bruit 0,86 / 1 / 1,15, conjoncture connue, accueils connus ou estimés) ; si le stock ou l'équipe plafonnent, « au plus … ».
- **Salaire** (retour de Flo) : « Garder mes réglages » (`keepDec`) et le pilote (`autoDec`) montent ton salaire au salaire nécessaire (`payNeeded`) tant que la trésorerie garde 2 mois de charges après la hausse (`payFollow`) ; sinon alerte (`payShort`, nouvelles, tableau de bord). Trou sur ton compte perso : Livret A, puis **prime exceptionnelle de ta boîte si elle a plus de 6 mois de charges en trésorerie**, puis ventes forcées, crédit, surendettement (jamais « serrer la ceinture » avec plus de 6 mois de charges dans la boîte, testé).
- **Pilote automatique** (`autoDec`) : garde prix, promotion et canaux, recommande selon la demande passée, embauche ou se sépare d'un·e employé·e, ouvre la zone suivante seulement avec 3 fois son coût et 6 mois de charges en trésorerie.
- **Clôture annuelle** (§4.3) : prime, IS sur le résultat moins les déficits reportés, dividende (PFU 31,4 %), compte courant rendu au-delà de 3 mois de charges.
- **Valorisation** (§5.8, `bizValue`) : `EBE retraité × multiple + trésorerie − dettes` ; multiple = 3,5 × croissance sur 3 ans (0,6 à 2) × récurrence 0,95 × marge (0,6 à 1,6) × marque (1 + 0,1 × la meilleure notoriété, jusqu'à 1,4, validé par Flo) × dépendance au dirigeant × concentration (revendeurs au-delà de 40 % du CA : jusqu'à 0,8) × conjoncture. Dans le patrimoine, ta part compte nette de la flat tax latente.
- **Perso** : budget du mois (`budget()`) payé chaque trimestre (× 3) ; salaire nécessaire affiché (`payNeeded`) ; découvert perso : Livret A, ventes forcées, crédit plafonné à 6 mois de revenus, surendettement (7 ans à 0 %).

---

## 6. Invariants (testés par `npm run test:s4`)

1. `ST.cash = Σ ST.flow` et `BIZ.cash = Σ BIZ.flow` au centime, à chaque trimestre de chaque partie.
2. Aucune valeur non finie ; stock, commandes, fournisseurs, créances, prêt, compte courant, dettes, Livret A jamais négatifs ; notoriété, buzz et référencement entre 0 et 4, réseau pro entre 0 et 1, prix des concurrents entre 0,7 et 1, concurrence entre 1 et 2,5 ; zones ouvertes dans l'ordre ; jauges entre 0 et 100.
3. Les vues ne modifient pas l'état et ne tirent aucun hasard ; même graine, même partie ; une partie rechargée continue à l'identique.
4. Aucun `Math.random` dans le moteur ; aucun reste des études, des anciens secteurs ni de croissance, marge ou valorisation fixées d'avance.
5. Chaque ville × parcours × produit démarre avec un stock, un budget fini, un salaire qui couvre le budget perso et une décision ; chaque partie Standard fait exactement 80 trimestres et finit fin 2045.
6. La trésorerie ne dépasse jamais le double du découvert autorisé à la fin d'un trimestre ; le patrimoine ne passe jamais sous −50 000 € réels.
7. Une faillite dit toujours sa raison (« cessation de paiements », découvert) et un rebond reste possible.
8. Le prévisionnel est une fourchette (ou un plafond annoncé) ; « Pourquoi ? » explique ventes, marge et trésorerie à chaque trimestre, sans texte illisible.
9. Sur mobile (390×844) et desktop : rien ne déborde, aucune cible de moins de 40 px, aucun « NaN » ni « Maintenir » affiché, prévisionnel replié sous un quart de l'écran (déplié sous 60 %), aucun message sur le « Pourquoi ? », tutoriel obligatoire puis passable, rythme compté (« Garder » en 2 appuis, un trimestre décidé en moins de 10), partie Rapide à coups de « Passer des années » jusqu'à l'écran de fin puis « Continuer en Carrière », partie Standard complète jusqu'à l'écran de fin (`e2e.mjs`).
10. Un test par mécanique de la stratégie commerciale : accueil révélé après deux trimestres et chiffré, étude de marché à ±7 %, changement de produit, zones, canaux, concurrence, salaire qui suit le besoin, fermeture, migration v3 → v4.

---

## 7. Équilibrage (cahier unique, §8)

`npm run balance:s4` : six bots (`BOTS` dans `balance.mjs`), 300 parties chacun, Commerce, Standard, mondes appariés (même graine pour la partie n° i de chaque bot, même produit : café, cosmétiques, vêtements à tour de rôle). Résultat dans `saison4/tests/balance-s4.json`.

Bots : **raisonnable** (milieu de gamme, prix du marché, presse locale puis réseaux sociaux à 2,5 % du CA de chaque zone, stock au réassort +10 %, étude de marché à la création et changement de produit s'il plaît mal, zone suivante après 6 trimestres quand la trésorerie couvre son coût et 3 mois de charges, places de marché dès la région, revendeurs dès la France, 2e produit en France et 3e en Europe, triple la promotion dans une zone qui l'accueille bien, 40 % du résultat en dividendes), **agressif** (prix −5 %, promo 3,5 %, prêt bancaire maximal, zones vite, tous les canaux, emprunte), **premium** (premium, fournisseur français, prix +8 %, presse locale puis référencement, boutiques quand la ville et la région en paient 8 fois le coût), **radin** (entrée de gamme, Asie, aucune promo, places de marché, tout en dividendes), **auto** (pilote automatique seul), **idiot** (réglages au hasard). Tous apportent en compte courant quand la trésorerie dépasse 70 % du découvert, sauf auto et idiot.

Résultats du 14 novembre 2026, étape 1 (graine 11, 300 parties par bot, euros de 2026) :

| Bot | Médiane | 10e centile | 95e centile | Meilleure | Faillite ≥ 1 | 1re année en perte | Faillite avant 5 ans |
|---|---|---|---|---|---|---|---|
| raisonnable | 405 k€ | 6 k€ | 4,41 M€ | 9,04 M€ | 22 % | 45 % (44,7) | 9 % |
| agressif | 7 k€ | −4 k€ | 304 k€ | 3,51 M€ | 74 % | 51 % | 43 % |
| premium | 97 k€ | −5 k€ | 5,95 M€ | 15,24 M€ | 51 % | 69 % | 46 % |
| radin | 43 k€ | −3 k€ | 164 k€ | 289 k€ | 63 % | 38 % | 50 % |
| auto | 273 k€ | −1 k€ | 1,21 M€ | 3,27 M€ | 31 % | 33 % | 14 % |
| idiot | −2 k€ | −8 k€ | 3 k€ | 10 k€ | 98 % | 100 % | 98 % |

| Mesure | Cible | Valeur |
|---|---|---|
| Médiane raisonnable / idiot | ≥ ×3 | idiot ≤ 0 : OK |
| Aucun bot ne domine partout | le meilleur change | auto en conjoncture calme, raisonnable avec ≥ 2 krachs ; raisonnable / premium / raisonnable selon le produit : OK |
| auto / raisonnable | ×0,5 à ×0,8 | ×0,67 : OK |
| Écart entre secteurs | ≤ ×1,5 | un seul secteur |
| Faillite au moins une fois (raisonnable) | 15 à 30 % (cahier unique) | 22 % : OK |
| 1re année en perte (raisonnable) | < 45 % | 44,7 % : OK, à la limite |
| Faillite avant 5 ans (raisonnable) | < 12 % (cahier unique) | 9 % : OK |
| Faillite (agressif) | 50 à 75 % (cahier unique, validé par Flo le 15 novembre 2026) | 74 % : OK, à la limite |
| Patrimoine médian idiot | < 20 k€ | −2 k€ : OK |
| Dettes perso alors que la société a plus de 6 mois de charges (au moment d'emprunter, tous bots) | jamais | 0 : OK |
| Patrimoine médian (raisonnable) | 250 à 700 k€ | 405 k€ : OK |
| Top 5 % SaaS | ≥ ×5 la médiane | SaaS à l'étape E |
| Pire moment | ≥ −50 k€ | −33 k€ : OK |
| Meilleure partie sur 1 800 | > 10 M€ sans NaN | 15,24 M€ (premium) : OK |
| Entrée de gamme, gestion raisonnable | ≤ 28 % · 150 à 350 k€, sous le milieu | 23 % · 357 k€ : **WARN** (médiane 7 k€ au-dessus) |
| Milieu de gamme, gestion raisonnable | 20 à 30 % | 22 % : OK |
| Premium, gestion raisonnable | 45 à 58 % | 57 % : OK |

Le bot radin (entrée de gamme, Asie, sans promo) passe à 132 k€ médians et 14 % de faillites ; les autres bots ne changent pas.

Graine 4242 (contrôle) : tout OK sauf auto / raisonnable ×0,49 (limite basse) ; médiane raisonnable 605 k€, meilleure 19,95 M€. **La distribution du raisonnable est très étalée** (25e centile ≈ 60 k€, 75e ≈ 1,5 M€ : ceux qui restent petits contre ceux dont l'expansion prend) : sa médiane bouge de 350 à 600 k€ selon la graine, et le rapport auto / raisonnable avec elle.

Leçons du calibrage : sans « accueil du produit » caché, aucun bot raisonnable ne faisait faillite ; une livraison entièrement en retard tuait une boîte saine en un trimestre (d'où la moitié qui glisse) ; compter la boîte brute favorisait ceux qui ne versent jamais de dividendes (d'où la flat tax latente). Étape B : la capacité du dirigeant (5 000 unités) faisait perdre le café dès la 1re année ; une France peu concurrentielle (concurrence 75 à 110) rendait l'expansion certaine et la médiane à 1,5 M€ ; des produits lancés pour 3 000 € doublaient le CA sans risque ; le plafond de 10 M€ demande un vrai pari en haut (international grand et bien payé, accueil incertain).

---

## 8. Avancement (cahier unique, §10)

Étape 2, session 1 (15 novembre 2026) : rangement autour du cahier unique, source découpée, tutoriel, formats, « Passer des années », score, fin et classement. Sessions suivantes : événements d'entreprise (§4.2), placements (§7.2), immobilier (§7.3), dilemmes de vie (§7.4).

| Étape | Contenu | État |
|---|---|---|
| A | Moteur au trimestre, Commerce (Ville et Région), tableau de bord, décisions, « Pourquoi ? », clôture, 6 bots | fait (`c27043f`) |
| 1 | Corrections de l'étape A et stratégie commerciale complète (zones, canaux, promotion par canal, concurrence, nouveaux produits) ; entrée de gamme en choix prudent | fait (`6d49509`, `e5fa2ff`, `7be0a9e`) |
| 2 | Le jeu complet avec le Commerce : tutoriel (§3.2), formats et « Passer des années » (§3.3), score, fin et classement (§3.4), événements d'entreprise (§4.2), placements (§7.2), immobilier (§7.3), dilemmes de vie (§7.4), source découpée (§9). Flo joue une partie entière et valide. | en cours : session 1 faite (source découpée, tutoriel, formats, score) |
| 3 | Restauration (§6.2) | à faire |
| 4 | BTP (§6.3) | à faire |
| 5 | Finance d'entreprise : étude de dossier, caution, affacturage, rachats, holding, cession | à faire |
| 6 | SaaS (§6.4) et levées de fonds | à faire |
| 7 | Centre commercial, casino, équilibrage final entre secteurs, passe mobile | à faire |
