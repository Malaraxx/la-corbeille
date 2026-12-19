# Journal des versions

## 4.1 (en cours) · vague V5 : refonte mobile (19 décembre 2026)
- **Navigation basse au pouce** sur téléphone : cinq onglets à icône (Année, Placements, Immobilier, Carrière ou Ma boîte, Moi) et, juste au-dessus, le bouton « Passer à … » et « Annuler … ». Sur ordinateur, les mêmes cinq onglets restent en haut.
- **Zones sûres de l'iPhone** : encoche, barre d'accueil et bords arrondis respectés partout (barre d'argent, navigation, fenêtres plein écran, bilan, notifications), via `env(safe-area-inset-*)`.
- **Barre d'argent réduite** sur téléphone : compte courant et patrimoine net, la date et l'âge ; un seul écart affiché (celui du patrimoine). Son et « Nouvelle partie » passent dans l'onglet Moi.
- **La Gazette** (onglet Année) : une de journal, le titre et sa cause, puis « Et pour toi » (ton patrimoine l'an dernier, ton salaire face à l'inflation, ton crédit face aux taux du jour ou le coût d'emprunter, ton Livret A face à l'inflation), puis ton carnet. Une **annonce** salue un cap de patrimoine franchi pour la première fois (10 000 € à 20 M€) ou un record retrouvé après une chute, montants exacts.
- **Onglet Moi : fiche de personnage** (chapitre, âge, statut, ville, humeur, couple, sécurité, bien-être et ce qu'il fait au score, traits tirés de tes choix, ton foyer), objectifs, défis et les 16 succès (obtenus avec leur année), ton patrimoine net, sa courbe et tes investissements.
- **Cartes d'actifs** sur téléphone : cours, mini-graphique sur toute la largeur, variation, position, latent, bouton « Ordre » ; pour les actions, la cherté de la Bourse ; jauge de cherté en tête du carnet d'ordres.
- Les anciens noms d'onglet (« profil », « patrimoine ») restent compris. Aucun champ nouveau dans la sauvegarde.
- 40 tests réussis (nouveau test « Mobile »). L'e2e simule une encoche d'iPhone sur 375 × 667, 390 × 844 et 430 × 932 et visite les cinq onglets.

## 4.1 (en cours) · vague V4 : carte « Cette année » et bilan récompense (19 décembre 2026)
- **Carte « Cette année »** (plein écran sur téléphone) avant les décisions : âge et chapitre, frise des cinq phases du cycle, inflation, taux BCE et crédit avec leur flèche depuis l'an dernier, jauge de cherté de la Bourse (fois les bénéfices, 16 en temps normal), la phrase de Sophie et la liste des décisions de l'année (trois au plus). Les années calmes y sont résumées en une ligne.
- **Une décision par écran**, plein écran sur téléphone : le texte en haut, les choix en bas sous le pouce. La fiche de l'analyste et l'avis des conseillers sont repliés. Le formulaire d'investissement d'une Une s'ouvre sur son propre écran (« Investir… », puis « ← Retour aux choix »). Un choix sans chiffre dans sa description montre son effet immédiat (humeur, couple, patrimoine), calculé sur une copie de l'état, seulement s'il ne dépend d'aucun hasard.
- **Ton épargne** : quand de l'argent dort, une dernière étape facultative propose de le placer selon ton profil ou de suivre Sophie, avec les ordres chiffrés avant de choisir ; ou de choisir toi-même, ou de le laisser.
- **Bilan récompense** : chaque décision de l'année chiffrée (tout de suite, sur l'année face à ne rien faire, humeur, couple), la couverture réglée en janvier, tes autres ordres ; les barres s'additionnent exactement à la variation affichée (ligne de total) ; la part de boîte compte dans « Ce qui a fait ton année » ; succès de l'année ; l'enjeu de l'année suivante. Sur téléphone, positions, argent de l'année et courbe sont repliés et le bouton « Passer » reste en bas de l'écran.
- **Corrigé** : les fenêtres couverture, bulle visible, rééquilibrage, fiscalité, bulle sur une action et fonds en bulle n'avaient pas de bouton pour passer (un joueur sans assez d'argent pour la prime restait bloqué). Les bots d'équilibrage passaient par le moteur : les mesures V3 ne changent pas.
- Équilibrage : identique à la V3 au chiffre près sur les 5 graines (la boucle est dans l'interface ; les bots jouent le moteur).

## 4.1 (en cours) · vague V3 : moments forts et années 65 à 75 (19 décembre 2026)
- **Se couvrir** : quand le risque de crise dépasse 10 %, une fenêtre propose une assurance contre une chute de la Bourse, au prix d'une année calme (2 % des actions couvertes, ou 1 % pour la moitié). Si l'ETF Monde perd plus de 10 % d'ici janvier suivant, krach de janvier compris, elle verse tout ce qui dépasse ces 10 %. Au plus une proposition tous les 3 ans ; une note de janvier dit ce qu'elle a rapporté ou coûté.
- **Bulle visible** : tant que la Bourse vaut plus de 22 fois les bénéfices, une fenêtre par an (jusqu'à 4) : réduire à 50 %, sortir à 30 %, rester et se couvrir, ou rester.
- **Immobilier bradé** : pendant une crise et l'année qui suit, un propriétaire pressé vend le logement le moins cher de ta ville 20 à 30 % sous le marché ; deux offres au plus par crise, seulement si tu peux payer comptant (compte et Livret A) ou si la banque suit. Le rabais entre dans ton patrimoine le jour de l'achat.
- **Rééquilibrage** : quand ta part d'actions s'écarte de plus de 10 points de ton profil (au plus tous les 2 ans), une fenêtre propose d'y revenir ; le bilan affiche « Ton rééquilibrage de janvier : ± X € » face à « ne rien toucher ».
- **Fiscalité après une élection** : si la nouvelle majorité baisse la flat tax, relève le plafond du PEA ou du Livret A, une fenêtre propose dès janvier de purger tes plus-values, de verser sur le PEA ou de remplir le Livret A.
- **Années 65 à 75** : rythme de retrait au début de la retraite (garder, ralentir de 15 %, profiter de 25 % de plus, avec le pourcentage puisé chaque année et l'avis de Sophie) ; bénéficiaires de l'assurance-vie (marié‧e avec enfants, dès 66 ans) ; vendre une maison devenue trop grande et louer plus petit (dès 70 ans) ; la donation existante.
- **Transmission** en fin de partie (indicatif, hors score) : ce que recevraient tes enfants, droits de succession au barème en ligne directe (100 000 € par enfant moins les donations des 15 dernières années) et assurance-vie (152 500 € par enfant désigné) ; un conjoint hérite sans droits.
- **Sophie** donne son avis dans chaque moment fort ; l'élève de Sophie des tests le suit.
- 39 tests réussis (nouveau test « Moments forts »). Détail graine par graine : CLAUDE.md, section 7.

## 4.1 (en cours) · vague V2 : carrière salariée et domaines liés au monde (19 décembre 2026)
- **Cinq métiers salariés** au choix (« À la sortie de l'école ») : commerce et vente, finance, tech et données, industrie et énergie, service public. Chacun affiche ses chiffres avant de choisir : progression, risque de licenciement en crise, plafond de salaire, stress, primes, indexation, retraite. Le monde décide lequel paie : la finance touche une prime selon la Bourse et trinque la première en crise, la tech suit les vagues technologiques, l'industrie l'inflation et le prix de l'énergie, le service public n'est jamais licencié mais gèle les salaires quand la dette dépasse 120 % du PIB, et sa retraite vaut 75 % du dernier salaire.
- **Licenciement à la française** : indemnité légale d'un quart de mois par année d'ancienneté jusqu'à 10 ans, un tiers au-delà, au moins 3 mois ; retrouver un poste (5 % moins payé en pleine crise) ou se reconvertir vers le métier que le monde favorise (salaire −8 %).
- **Changer de métier** depuis l'onglet Carrière, après 5 ans dans le métier actuel : salaire −15 % pour repartir.
- **Opportunités recalibrées** : chances de la négociation affichées (45 % pour 8 %), formation qui accélère aussi la carrière de 30 %, débauchage à +12 %, missions à 20 % du salaire ; leur coût porte davantage sur l'humeur et moins sur le couple.
- **Domaines d'entreprise liés au monde** : le BTP suit le crédit immobilier, la restauration souffre de l'inflation, le logiciel des vagues technologiques, l'e-commerce du pétrole et de la croissance, le conseil de la croissance. Les fiches de création montrent croissance de base, marché maximal, marge visée, cycle, risque de coup dur, valorisation et ce que le monde fait au domaine cette année. Paramètres revus (logiciel moins dominant et moins de faillites, restauration, conseil et BTP plus rentables).
- **Sauvegardes** : une partie d'avant reçoit le métier « commerce et vente » (même comportement que la 4.0, hors primes et indemnités).
- **Équilibrage** : `npm run balance` mesure le carriériste (mêmes choix de vie que l'équilibré, seuls les choix de carrière changent) et, pour chaque domaine, la médiane, les faillites et la part des mondes où il finit premier. 38 tests réussis. Détail graine par graine : CLAUDE.md, section 7.

## 4.1 (en cours) · score net de l'impôt latent (19 décembre 2026)
- **Le score compte le patrimoine net de l'impôt latent**, comme si tu vendais tous tes placements à 75 ans : flat tax sur les plus-values du compte-titres, prélèvements sociaux sur le PEA, règles de l'assurance-vie après 8 ans. Avant, un compte-titres jamais vendu ne payait jamais son impôt dans le score.
- **Fin de partie** : patrimoine brut, impôt latent par enveloppe et patrimoine net compté dans le score.
- **Palmarès et classement** : les records d'avant sont gardés à part et marqués « 4.0 » ; le résultat partagé porte « règle 4.1 ».
- Équilibrage sur 5 graines : voir CLAUDE.md, section 7. 37 tests réussis.

## 4.1 (en cours) · vague V1 : équilibrage (19 décembre 2026)
- **La cherté de la Bourse pèse plus** : rendement corrigé de −0,10 × ln(PER/16) au lieu de −0,04. Monde toujours dans les cibles (600 mondes : Bourse de Paris 5,2 %/an, volatilité 19,9 %, 4,3 crises par partie).
- **Sophie conseille selon l'horizon** : 100 % d'actions avant 40 ans avec un coussin, 80 % de 40 à 54 ans, 50 % ensuite. Elle allège à 50 % quand le risque de crise atteint 14 % et passe à 100 % quand la Bourse est bradée. Seuil choisi sur mesure : au-delà de 16 % de risque, l'ETF Monde perd 1,5 %/an en moyenne.
- **Coussin de sécurité protégé** : les profils (Prudent à Offensif) s'appliquent à ce qui dépasse 3 mois de dépenses ; avant, « Offensif 100 % » plaçait aussi le coussin, et suivre Sophie faisait des allers-retours imposés.
- **Risque ressenti** : une perte due aux marchés coûte de l'humeur en proportion (−20 % de patrimoine → −20), amortie de 40 % si l'on avait au plus 70 % d'actions, de moitié si l'on est couvert (prêt pour la vague V3).
- **Pense-bête de retraite** : l'année de la retraite à taux plein était fausse de 5 ans (calculée sur un départ à 25 ans).
- **Équilibrage** : `npm run balance` compare désormais l'élève de Sophie au 100 % ETF passif (en score), au profil réglé une fois à 60 % et au joueur qui ne touche à rien. Résultats graine par graine dans CLAUDE.md, section 7 : cible « naïf » tenue sur 4 graines sur 5, « 60 % » sur 3, « 100 % ETF passif » sur aucune.

## 4.1 (en cours) · vague V0 : chiffres justes et textes cohérents (19 décembre 2026)
Début de la reconceptualisation mobile validée par Flo (voir CLAUDE.md, section 10).
- **Bilan juste avec une boîte** : la variation de valeur de ta part de boîte a sa propre barre (« Ta part de boîte a pris de la valeur »). Avant, elle gonflait « Ce que tu as mis de côté » : on pouvait lire +262 910 € dans la barre et +6 672 € dans le texte juste au-dessus. Le texte, les barres et l'animation de l'année disent maintenant le même « mis de côté » (`splitParts`).
- **« De 20 à 75 ans » partout** : fin de partie (« bien-être… sur 51 ans »), description du dépôt, balises de partage, README. Les tests du monde annualisent sur toute la partie (56 années) au lieu de 51.
- **Présidentielles** : plus jamais deux finalistes du même prénom.
- **CLAUDE.md** : 5 villes dans le modèle de données ; règle de style assouplie (bilan récompense et annonces ludiques, fondus et compteurs, sans emoji, chiffres exacts) ; décisions et cibles du chantier 4.1.
- **Tests** : 36 réussis (nouveau test « Bilan : la valeur de ta boîte a sa barre ») ; `npm run balance` sur 5 graines identique ligne pour ligne à la 4.0 (aucun montant ne change).

## 4.0 · le jeu de patrimoine reprend la main (17 décembre 2026)
Suite du brief `docs/BRIEF_AMELIORATION_PATRIMOINE.md`, après une partie test : on pouvait finir sans rien gérer, il fallait environ 360 clics, et les événements se répétaient.
- **Création du profil en fenêtres** : une question à la fois (genre, ville, situation, profil type ou tes chiffres, salaire, épargne, sortie d'école, monde, objectifs), avec une barre de progression, « Retour », « Départ rapide » et un récapitulatif modifiable. « Commencer » reste toujours visible, même sur un petit téléphone.
- **Moins de clics** : le point de juillet est désactivé par défaut (deux clics par an au lieu de quatre), et réactivable au bilan.
- **Opportunités** : entretien annuel, formation, offre d'un concurrent, mission en freelance et prime, avec des effets chiffrés. Elles se tirent sur la graine du monde. La partie passe d'environ 39 à 52 fenêtres.
- **Défis de chapitre** : deux par chapitre (actions, argent qui dort, coussin, PEA, assurance-vie, propriétaire, locatif, croissance, moral), à +3 % de score chacun. Ils apparaissent sur la carte du chapitre, dans l'onglet Profil et à la fin de partie.
- **Variété** :
  - « Vendre un quart de mes actions » pendant un krach ou une pandémie ;
  - six titres de krach et huit rencontres ;
  - la fenêtre « prendre ton envol » ne revient plus chaque année.
- **Bilan en deux barres** : ce que tu as mis de côté face à ce que la Bourse et l'immobilier ont rapporté.
- **Palmarès** dans le navigateur : parties terminées, record, titres et défis, avec l'annonce d'un nouveau record.
- **Tests** : création du profil pas à pas dans les tests rapides et dans l'e2e (Retour, récapitulatif, profil sur mesure, petits écrans). L'e2e accepte `PW_CHROME`. Équilibrage : un seul WARN, Élève de Sophie / acheteur naïf à ×1,13 et ×1,09 (voir CLAUDE.md, section 7).

## Saison 4 · étape 2, session 2 : événements d'entreprise et dilemmes de vie (15 novembre 2026)
- **Événements d'entreprise** : 43 dilemmes et paris au trimestre en 7 familles, effets chiffrés avant le choix, filtrés par la boîte, jamais deux fois en 5 ans ; 14 ouvrent un dossier dénoué 1 à 3 ans plus tard, visible sur l'accueil ; « Passer des années » les tranche prudemment et les résume.
- **Dilemmes de vie** : 60, étiquetés par âge et situation, avec des chaînes (Karim et sa startup, les parents, l'amour et la famille) ; les parents ne paient jamais, sauf le billet de Noël et l'héritage.
- **Équilibrage** : bots prudents, risqués ou au hasard ; mesure des fenêtres par an (3,0) ; événements modérés (montants ×0,4, effets temporaires plus doux, rien sur une boîte au bord du découvert) ; entrée de gamme ajustée (volumes ×1,67). Toutes les cibles du cahier unique et les tolérances de Flo sont tenues sur la graine 11 ; agressif remis à 50-75 % (validé par Flo).

## Saison 4 · étape 2, session 1 : le cahier unique, la source découpée, le tutoriel, les formats et le score (15 novembre 2026)
- **Rangement** : `saison4/CAHIER_UNIQUE_SAISON4.md` est la seule référence ; anciens cahiers et prototype dans `docs/saison4/archives/` ; version 3.15 gelée ; README à jour ; audit 3.13 dans `docs/`.
- **Source découpée** en morceaux (`saison4/src/` : page, style, moteur, secteurs, ui ; ordre dans `src/ORDRE.txt`) assemblés par `build:s4` en un seul `saison4/index.html`, à l'octet près identique.
- **Tutoriel** 2025 en 4 écrans avec Sophie (budget, compte de résultat, trésorerie, création et prévisionnel), obligatoire à la première partie puis passable ; prévisionnel comparé au réel fin 2026.
- **Formats** Rapide (10 ans), Standard (20 ans), Carrière (jusqu'à 64 ans) ; « Continuer en Carrière » ; « Passer des années » (1, 2, 3 ou 5, −5 d'humeur et de couple par an) ; en Carrière, céder (abattement de 500 000 €), transmettre (pacte Dutreil) ou garder sa société.
- **Score** avec bien-être, rangs par format, écran de fin (histoire de la société, succès, résultat à copier), classement local par format.
- **Tests** : 25 tests du moteur ; e2e : tutoriel, rythme compté (« Garder » en 2 appuis, décider en 5 au plus), partie Rapide jusqu'à la fin puis Carrière. `balance:s4` sur les cibles du cahier unique : résultats inchangés ; agressif 74 % de faillites pour 45 à 70 % (WARN) ; médiane de l'entrée de gamme 357 k€ (WARN connu).

## Saison 4 · l'entrée de gamme devient le choix prudent (14 novembre 2026)
- Demande plus régulière, accueil du produit atténué, préparation plus rapide, résistance aux crises ; en contrepartie la marque compte moins, l'export est difficile et les marges sont fines.
- Gestion raisonnable, 300 parties : entrée 23 % de faillites (médiane 357 k€, 1re année en perte 16 %), milieu 22 % (405 k€), premium 57 % (108 k€, meilleure 16 M€). Étiquettes de risque remesurées ; trois mesures ajoutées à `balance:s4` (seul écart : médiane de l'entrée 7 k€ au-dessus de la tolérance de 350 k€).

## Saison 4 · étape B : la stratégie commerciale (14 novembre 2026, dossier `saison4/`)
- **Retour de test de Flo** : l'accueil du produit est affiché en clair après deux trimestres (« ton produit plaît moins que prévu : −16 % de demande ») dans « Pourquoi ? », les nouvelles et le tableau de bord ; étude de marché payante (2 000 €) à la création ou à un lancement ; changer de produit ou de positionnement avec coût et perte de notoriété affichés ; écart-type de l'accueil ramené de 35 à 20 % ; 1re année allégée (local en pépinière à demi-tarif, ACRE, capacité du dirigeant relevée).
- **Salaire** : « Garder mes réglages » et le pilote automatique suivent le salaire nécessaire tant que la trésorerie le permet, sinon une alerte claire ; ta boîte te verse une prime exceptionnelle plutôt que de te laisser « serrer la ceinture » quand elle a plus de 6 mois de charges en trésorerie (testé).
- **Interactions** : plus aucun « Maintenir pour… » ; un simple appui partout, une feuille « Tu es sûr·e ? » pour l'irréversible (créer la boîte, emprunter, ouvrir une zone, fermer ou déposer le bilan, changer, lancer ou arrêter un produit). Prévisionnel replié sur mobile (moins d'un quart de l'écran), dépliable. Les messages ne recouvrent plus le « Pourquoi ? ».
- **Zones** France, Europe, International : taille, prix, concurrence, transport par unité, coût d'entrée et frais fixes, TVA du pays client (seuil de 10 000 €, guichet unique : impots.gouv.fr) et douane ; accueil de la marque incertain dans chaque zone lointaine.
- **Canaux** : site, places de marché (commission), revendeurs (moitié prix, payés à 60 jours : créances dans le BFR), boutiques (bail, vendeur·se, vitrine). **Promotion** par zone et par canal : réseaux sociaux, influence, salons, référencement, presse locale, avec des effets plus ou moins durables.
- **Concurrence qui réagit** : guerre des prix quand tu casses les tiens, nouvel entrant annoncé un trimestre avant. **Gamme** : jusqu'à 4 produits (accessoires et objets de déco en plus), produit phare, remises sur volume, droits de douane à l'import d'Asie.
- **Positionnement** : chaque option affiche son risque mesuré avec la même gestion (entrée « Risque élevé, petit potentiel » 53 % de faillites ; milieu « Risque modéré » 20 % ; premium « Gros potentiel, gros risque » 56 %, meilleure partie 15,6 M€). International à ×1,2 le prix de la ville et facteur « Marque » jusqu’à ×1,4 validés par Flo.
- **Sauvegarde** v3 → v4 migrée (testée). 22 tests du moteur, e2e mobile et desktop complets.
- **Équilibrage** (graine 11, 6 bots × 300) : raisonnable 405 k€ médians, 22 % de faillites, 1re année en perte 44,7 %, faillite avant 5 ans 9 % ; agressif 74 % ; auto ×0,67 ; meilleure partie 15,2 M€. Toutes les cibles OK (graine 4242 : auto ×0,49, à la limite).

## Saison 4 · étape A : le moteur trimestriel (14 novembre 2026, dossier `saison4/`)
- **Cahier des charges v3** (`saison4/CAHIER_DES_CHARGES_SAISON4_V3.md`) : la gestion d'entreprise au trimestre remplace la v2 là où elles diffèrent.
- **Départ à 22 ans**, sans études : profil de départ (école de commerce avec prêt étudiant de 15 000 €, alternance, école d'ingénieurs, autodidacte), sept villes (Toulouse et Nantes en plus), secteur (Commerce ouvert, les trois autres annoncés), produit (vêtements, cosmétiques, café), nom et financement (épargne, prêt d'honneur à 0 % jusqu'à 10 000 €, prêt bancaire). Format Standard : 20 ans, 80 trimestres.
- **Moteur trimestriel** : `BIZ` séparé du perso avec `bizCash()` (`BIZ.cash = Σ BIZ.flow`), demande par zone (prix, qualité, notoriété, adéquation, concurrence, saison, conjoncture), ventes plafonnées par le stock et la capacité, notoriété en racine carrée qui s'use, stock par lots avec fournisseurs France, Europe, Asie (minimum, délai, paiement, retard), ruptures, soldes, décote, BFR, découvert autorisé, faillite expliquée et rebond, équipe par rôle et complexité, valorisation calculée (EBE retraité × multiple détaillé). Tous les paramètres dans `SECTORS`.
- **Écrans** : tableau de bord (6 chiffres, courbe sur 8 trimestres, alertes), décisions préremplies avec « Garder mes réglages » et un prévisionnel en fourchette, résultat animé et « Pourquoi ? », clôture « Que fais-tu du résultat ? » (prime, dividende, IS) puis récap et bilan de l'année.
- **Supprimé** : les études, les anciens domaines (e-commerce, food truck, startup, rénovation, agence, coach, indépendants) et toute croissance, marge ou valorisation fixées d'avance. Les parties d'essai v2 sont closes.
- **Sources vérifiées** : IS 15 % jusqu'à 42 500 € (A16250), prêt d'honneur (Bpifrance Création, Initiative France), délais de paiement de 60 jours (L441-10). Valeurs prudentes marquées `TODO` : coûts employeur, coût du président, découvert, frais fixes, multiple, droits de douane.
- **Équilibrage** (`balance:s4`, 6 bots × 300 parties) : raisonnable 391 k€ médians, 40 % de faillites ; agressif 75 % ; auto ×0,56 ; idiot ≤ 0. Seule la meilleure partie (3,65 M€) reste sous les 10 M€ visés, en attendant les zones de l'étape B.

## 3.15.0 (14 novembre 2026) : ta boîte sans plafond
- **Créer ta boîte** : le tableau aux chiffres fixés d'avance (croissance, marge, coup dur, valorisation) est remplacé par cinq fiches : projet, apport minimum, chiffre et équipe de départ, ce qui fait gagner dans le métier, niveau de risque.
- **Croissance** : elle ne baisse plus avec l'âge de la boîte, mais à mesure qu'elle prend son marché (`bizMkt`, `bizRoom`). Le marché se mesure en euros de 2026 (`B.dl`).
- **Grandir** (`bizExpand`) : ouvrir un nouveau marché (pays, ville, restaurant, agence). La trésorerie paie un tiers, la banque prête le reste sur 5 ans ; frais fixes et parfois équipe en plus ; chaque ouverture coûte 25 % de plus. Confirmation en deux clics.
- **Valorisation calculée** : multiple du métier × croissance des trois dernières années × marge (× produit pour le logiciel et l'e-commerce), avec le détail affiché dans « Ma boîte ». La levée de fonds vaut 25 % de la valorisation.
- Budget : commercial jusqu'à 25 % du CA, prix de −10 % à +15 %.
- Équilibrage (graine 11) : entrepreneur / salarié ×1,14 (90e centile ×2,01), 34 % de faillites.

## Saison 4 (en construction, dossier `saison4/`, 9 novembre 2026)
- **Étape 0, corrections** (rapport du 9 novembre) :
  - plus de dette sans limite : ventes forcées de tes placements, crédit plafonné (6 mois de revenus), puis dossier de surendettement sur 7 ans à 0 % ; le pire moment mesuré passe de −1,3 M€ à −45 000 € ;
  - plus de « résultat net positif » suivi d'une faillite inexpliquée : la banque tolère un an de trésorerie négative, et le message dit pourquoi ;
  - l'onglet Carrière du demandeur d'emploi montre tes droits, les offres et la reconversion ;
  - études : tes parents ne paient plus, tu combines job (en heures), prêt garanti par l'État et bourse ; le logement se choisit avant, et le jeu te propose un budget équilibré ;
  - l'agent immobilier n'existe plus (plus de salariat), et la spirale de dettes qui l'emportait est corrigée ;
  - `npm run balance:s4` fonctionne et mesure les cibles de la v2 ;
  - les messages s'affichent en bas de l'écran, plus jamais sur ton pseudo ;
  - à la sortie des études, chaque filière démarre à son compte (consultant·e, ingénieur·e conseil, infirmier·ère, avocat·e, freelance, artisan·e) ; la société se crée ensuite, avec un prêt de création.
- **Nouveau cap (cahier des charges v2)** : la Saison 4 devient un jeu d'entrepreneur. Les études sont obligatoires, et à la sortie tu crées ton entreprise (pour l'instant selon ta filière : e-commerce, startup, cabinet infirmier, avocat·e, freelance ou artisan·e). Plus de salariat à vie ni de fonctionnaire. Gardés de l'étape 2 : le tableau de bord de ta société (salaire, dividendes, embauches, publicité, revente), le chômage et la reconversion, le CDD de transition de 2 ans, le financement participatif, la fiche de paie.
- **Étape 1, le socle** : une vie de 20 ans à la retraite (64 ans, en 2070). Création du personnage en six touchers (homme ou femme, pseudo, ville, études, travail ou boîte, domaine, financement, logement), en-tête permanent, la Une, la décision de l'année en versus ou en pari au curseur, les dossiers en cours, le budget « Où vont tes 100 € » avec l'inflation, le récap en trois blocs avant de clôturer, le bilan animé. Fiscalité 2026 vérifiée (barème de l'impôt, apprentissage, retraite). La version 3 reste jouable à la racine, avec un lien « Essayer la Saison 4 ».

## 3.14.0 — Les décisions de Flo (8 novembre 2026)
- **Le prévisionnel de ta boîte** s'ouvre de lui-même la première année, puis seulement quand ta boîte va mal (perte l'an dernier, trésorerie dans le rouge, ou perte prévue). Le reste du temps, ton budget continue ; « Mon budget » le rouvre quand tu veux.
- **Fiscalité 2026** : la CSG sur les revenus du capital augmente. Compte-titres : flat tax de 31,4 % (prélèvements sociaux 18,6 %) ; PEA après 5 ans : 18,6 %. L'assurance-vie, les loyers et les plus-values immobilières restent à 17,2 % de prélèvements sociaux (flat tax de l'assurance-vie : 30 %). Les parties en cours passent aux nouveaux taux.
- **Sophie a un vrai avantage** : elle lit le prix de la Bourse. Quand elle est bradée, elle conseille de passer à 100 % d'actions (nouveau profil « Offensif ») ; quand la Bourse retrouve un prix normal, de revenir à 80 %. Ses élèves font désormais ×1,17 à ×1,19 face à un acheteur de paniques au même profil (contre ×1,06).
- **Équilibrage plus fiable** : chaque stratégie joue les mêmes mondes, le rapport mesure les choix et plus la chance.

## 3.13.0 — Une vie entière (8 novembre 2026)
- **Tu commences à 20 ans**, diplômé·e d'école de commerce, le 1er janvier 2026 : salarié·e ou à la tête de ta boîte. Seul·e, tu vis deux ou trois ans chez tes parents avant de prendre ton envol. La partie dure jusqu'à tes 75 ans, en 2081. Les parties en cours gardent leurs dates.
- **Une femme ou un homme** : tous les textes s'accordent (« seule », « fatiguée », « Directrice », « Épargnante équilibrée »…), ceux du conjoint et des enfants aussi.
- **Ton statut** : chargé·e d'affaires, manager, directeur·rice, directeur·rice général·e ; fondateur·rice de ta boîte, salarié·e d'une start-up, retraité·e.
- **Changer de ville** : déménage où tu veux, en vendant ou en louant ta résidence.
- **Ta boîte** : céder une partie de tes parts à un investisseur, plan social quand ça va mal, offres de rachat qui arrivent en Une.
- **Le budget de ta boîte** : chaque janvier, un prévisionnel ; tu règles le commercial, le produit ou l'investissement, tes prix, ton salaire et ton équipe, et tu vois le résultat et la trésorerie attendus. En juillet, le point du semestre ; au 31 décembre, le prévu contre le réalisé, écart expliqué.
- **Tes loyers** : fixe le loyer de chaque bien loué, de −10 % à +20 %. Plus cher, il reste vide plus souvent et plus longtemps.
- **Tes propres chiffres** : tes dépenses courantes peuvent descendre sous 900 € (minimum 300 € seul, 450 € à deux).
- **Versements automatiques** : « Chaque année » investit le montant choisi chaque 1er janvier ; tu peux toujours investir à la main en plus.

## 3.12.1 — Plus de confort (8 novembre 2026)
- **Dossier de crédit** : quand la banque refuse pour le taux d'effort, le dossier propose l'apport et la durée qui passent, en un clic (« Mettre cet apport »).
- **La page ne remonte plus** après un clic (+500, Effacer…) : chaque zone garde sa position.
- **« Le maximum »** pour le Livret A et le PEA : le montant qui reste sous le plafond.

## 3.12.0 — Ta carrière, ta boîte (8 novembre 2026)
- **Ton métier** dès le départ : salarié·e ou à la tête de ta boîte (logiciel, e-commerce, restauration, conseil, bâtiment), chacun avec son apport, sa croissance, ses marges et ses risques.
- **Onglet Carrière** : ton salaire et ta progression, et la création d'une boîte (une par chapitre de ta vie).
- **Onglet Ma boîte** : chiffre d'affaires, charges, ton salaire, impôt, résultat, trésorerie, effectif, valorisation, ta part, et un graphique année par année. Tu fixes ton salaire, tu embauches ou réduis l'équipe, tu lèves des fonds, tu te verses des dividendes, tu vends ou tu fermes. Deux ans à découvert : dépôt de bilan.
- **Rejoindre une start-up** : un nouveau dilemme, salaire −20 % contre 1 % du capital.
- **Nouveau succès** : « Patron ».

## 3.11.0 — Le point de juillet (8 novembre 2026)
- **Point de juillet** : au milieu de chaque année, « Passer à juillet » ouvre les comptes du semestre (revenus, dépenses, ce qui a été mis de côté, placements depuis janvier). La moitié de l'épargne de l'année arrive dès juillet et tu peux passer de nouveaux ordres aux cours de juillet. Le monde et le total de l'année ne changent pas. Case « Faire le point chaque juillet » pour le couper.

## 3.10.0 — Un style de journal financier (8 novembre 2026)
- **Refonte visuelle** : angles droits, rubriques soulignées d'un filet d'encre, sélections à l'encre, plus d'ombres décoratives ni d'animations à rebond (seulement des fondus courts), case à cocher sobre pour les années calmes.

## 3.9.1 — Plus de souplesse (8 novembre 2026)
- **Apport au choix** dans le dossier de crédit : frais seuls, 10, 30, 50 % ou tout ton disponible. Moins d'apport, c'est un crédit plus gros (et 0,25 point de taux en plus sous 10 %) ; plus d'apport, des mensualités plus légères. Fini les achats bloqués faute du bon apport.
- **Boutons +500, +1 000, +5 000** pour saisir un montant d'investissement.
- **Fiche d'une société** : cours, variation sur 1 et 5 ans, dividende et comportement face au marché, dans la fiche de l'analyste (ouverte d'office) et dans le carnet d'ordres.

## 3.9.0 — Plus de placements, deux villes, un classement (8 novembre 2026)
- **Nouveaux placements** : SCPI (pierre-papier, loyers versés, 8 % de frais d'entrée) et obligations d'entreprise (rendement au-dessus de l'OAT, défauts en crise), au compte-titres et en assurance-vie.
- **Location meublée (LMNP)** dans le dossier de crédit : loyer plus élevé, la moitié seulement des loyers imposée.
- **IFI** au-delà de 1,3 million d'immobilier net, et **passoires thermiques** : le DPE oblige à faire des travaux pour continuer à louer.
- **Bordeaux et Marseille** rejoignent Lille, Lyon et Paris.
- **Classement entre amis** dans la version officielle : général et monde du jour. Inscris ton score en fin de partie, ou envoie ton résultat à l'organisateur qui l'ajoute.
- **Profil** : deux modes au départ, « Profil type » ou « Mes propres chiffres », où l'épargne de départ se saisit aussi.
- **Changer de résidence principale** : propriétaire d'un T2, tu peux acheter une maison et choisir de vendre le T2 ou de le mettre en location ; la banque compte alors son crédit et son loyer.
- **Équilibrage** : la difficulté tient compte de l'héritage attendu des parents ; mariage et enfants un peu plus fréquents.
- **Sons** optionnels (coupés par défaut) : cloche de nouvelle année, grondement de krach, carillon de succès.
- Correction : en cas de découvert, les SCPI et obligations d'entreprise sont vendues d'office comme les autres placements (sinon le jeu concluait à tort à la faillite).

## 3.8.0 — Le monde du jour et plus de confort (8 novembre 2026)
- **Monde du jour** : au départ, choisis « Monde du jour » et tout le monde joue le même monde aujourd'hui (mêmes cycles, krachs et élections, quels que soient tes choix). Ou partage le lien de ton monde (`#graine-123456`) pour défier un ami sur le même terrain. Le résultat copié contient le lien.
- **Annuler le dernier ordre** de l'année (achat, vente, placement, achat immobilier…).
- **Premiers pas** guidés pendant les deux premières années, **glossaire** au survol (PER, TRI, PEA, PTZ, taux d'effort…) et dans les règles.
- **Graphique annoté** : les krachs et les présidentielles apparaissent sur la courbe.
- **Moins de fenêtres** : les Unes de marché sont plus rares (environ 37 fenêtres par partie). Sophie alerte quand l'argent dort depuis des années.

## 3.7.0 — Une vie, une histoire (8 novembre 2026)
- **Cinq chapitres** : « Les débuts », « Bâtir », « Le milieu de la vie », « Préparer la suite », « Transmettre ». Chacun s'ouvre sur une carte qui résume où tu en es, avec ses propres moments de vie.
- **Des personnages qui reviennent** et se souviennent de tes choix :
  - Karim te rappelle ce que tu as fait pour sa start-up, puis relance une boîte ou te propose un poste ;
  - ton meilleur ami (avec un prénom) te rembourse ou se brouille avec toi ;
  - Kévin se ruine ou fait fortune ;
  - tes parents vieillissent, ont besoin d'aide, puis te laissent un vrai héritage avec droits de succession ;
  - tes enfants font des études, achètent leur premier appartement (donation), se marient et te rendent grand-parent ;
  - ton conjoint a un caractère qui colore ses demandes.
- **Chaque fil a une fin**, et la fin de partie devient une biographie en cinq paragraphes, suivie de « Ce que sont devenus les tiens ».
- **Moins de répétitions** :
  - jamais deux fois le même texte de fenêtre dans une partie ;
  - la présidentielle ne s'ouvre en fenêtre que si elle touche vraiment ton argent, avec le montant en jeu, 3 fois au plus par partie ;
  - au plus 2 week-ends pendant un krach, 2 pannes, 2 voyages (jamais la même destination), 2 jetons.
- **Les krachs se racontent** : un collègue licencié, le stage d'un enfant annulé, Kévin ruiné.
- **Donner à ses enfants compte dans le score**.
- **Règles du jeu et avertissement** : un encadré sur l'écran de départ et en fin de partie rappelle que le monde et l'histoire sont inventés, que les règles sont simplifiées et que rien n'est un conseil en investissement. Une fenêtre « Règles du jeu » s'ouvre depuis l'écran de départ, la barre du haut (« Règles », « ? » sur téléphone) et la fin de partie.
- **Sophie** : l'acheteur naïf qui sert de comparaison a maintenant le même profil que son élève ; la cible passe à ×1,15.

## 3.6.0 — Tes propres chiffres (8 novembre 2026)
- **Profil sur mesure** : le bouton « Mes chiffres » permet de saisir ton salaire net, celui de ton conjoint, ton loyer et la taille de ton logement, tes dépenses courantes, ta voiture et un autre crédit (mensualité et années restantes). Les valeurs proposées partent de la fourchette choisie.
- Le jeu les reprend tels quels : budget du mois, logement de départ (« Rester dans ton T3 actuel », présélectionné), voiture, crédit jusqu'à son terme (compté par la banque dans ton taux d'effort). Ensuite, loyer et dépenses suivent l'inflation, et le salaire progresse comme la fourchette la plus proche.
- La difficulté est calculée sur tes chiffres : plus tu peux épargner, plus le coefficient de score baisse. Un budget dans le rouge empêche de commencer, avec le montant qui manque.

## 3.5.0 — Un score juste, des années qui filent (8 novembre 2026)
- **Plus de « Légende » imméritée.** Le repère de fin de partie devient « ta vie et ton immobilier à l'identique, mais tes placements sur l'ETF Monde » (et la même chose sur le Livret A). Il paie les mêmes apports, mensualités et loyers que toi et n'est plus bloqué à zéro. Avant, chez un propriétaire, il pouvait tomber à zéro et sacrer « Légende » quelqu'un qui avait laissé son argent dormir cinquante ans. Un joueur qui n'a jamais rien placé, ou qui a été ruiné, ne peut plus être classé au-dessus d'« Épargnant équilibré ». Deux tests le vérifient. Les parties en cours voient leur repère recalé sur leurs placements du moment.
- **Les années calmes passent toutes seules** : quand une année n'a aucune décision, elle défile dans l'animation jusqu'à la prochaine décision, puis une fenêtre résume chaque année passée. Interrupteur « Passer les années calmes » au bilan.
- **Moins de répétitions** : la valeur en chute et la bulle arrivent au plus deux fois par partie, avec trois textes différents. « Acheter » au lieu de « Renforcer » quand tu n'as pas l'action.
- **Sophie** conseille aussi un profil selon ton âge (plus d'actions quand tu as le temps, moins près de la retraite) et de rebasculer sur l'ETF Monde une action isolée gardée plus d'un an. Ses conseils ne lisent jamais l'avenir.
- **Bilan** : une ligne chiffre ce que tes choix de placement de l'année t'ont rapporté (ou coûté) par rapport à ne rien toucher.
- **Fenêtres** : jamais plus hautes que l'écran, même sur un portable de 600 pixels de haut ou un téléphone de 360 × 640 ; les boutons de choix restent visibles en bas et le texte défile au-dessus.
- **Clavier** : le focus reste sur le bouton cliqué, va dans la fenêtre qui s'ouvre et ne peut plus en sortir avec Tab ; la barre du haut est inaccessible tant qu'une fenêtre est ouverte.
- **Une carte coupée le montre** (dégradé et ▾ en bas). Vert et orange plus foncés en thème clair (contraste 4,7). Sauvegarde illisible : un écran propose de recommencer et garde une copie.
- Ménage : code de l'ancienne interface supprimé ; documentation mise à jour.

## 3.4.0 — Tout sur un écran, des décisions qui s'imposent (8 novembre 2026)
- **Un seul écran, sans défiler** : ton argent en haut, les onglets et le bouton « Passer à l'année suivante » juste dessous, puis des cartes qui tiennent dans la fenêtre (une carte trop longue défile seule). Sur téléphone, seule la zone centrale défile.
- **Décisions obligatoires en fenêtre** : chaque année commence par elles, une à la fois (« décision 1 sur 2 »), avec une illustration. Rien d'autre n'est accessible tant qu'elles ne sont pas prises. Le résultat s'affiche, puis « Décision suivante » ou « Voir mon année ».
- **Animations** : les montants du haut défilent jusqu'à leur nouvelle valeur avec un « +X € » flottant, les cartes apparaissent en cascade, les jauges se remplissent, une notification confirme chaque achat ou déménagement. Tout est coupé si le système demande moins d'animations.
- **Dessins** : visages qui sourient ou font la moue selon l'humeur et le couple, enfants dessinés, icônes pour chaque type d'événement et chaque note de l'année, anneau de répartition, tuiles « Se faire du bien », tuiles de biens immobiliers.
- **Dossier de crédit en fenêtre** (fermeture par le bouton ou Échap) ; bilan de l'année et création du profil sur un écran.

## 3.3.1 — Audit du budget (8 novembre 2026)
- **Un propriétaire ne voit plus de loyer** dans son bilan : seulement ses mensualités et ses charges. Le calcul était juste, mais l'affichage montrait un loyer et un « loyer économisé » qui donnaient l'impression de payer deux fois.
- **Couple** : le foyer épargne sur ses deux revenus (le conjoint gagne 60 % de ton salaire), avec 6 points d'épargne en plus à deux.
- **Enfants** : une vraie ligne du budget, 300 € par mois chacun, allocations déduites, jusqu'à 22 ans. Plus de mention d'enfants quand tu n'en as pas.
- **Plancher de dépenses courantes** (900 € par mois seul, 1 350 € à deux) et colocation au prix de la ville (450 € à Lille, 520 € à Lyon, 800 € à Paris).
- Ce que le jeu annonce est exactement ce qui arrive sur ton compte, y compris l'année où tu pars à la retraite et l'année où ta pension arrive. Un test le vérifie sur des centaines d'années.
- Difficulté recalculée sur le budget réel de départ ; objectif « Transmettre 2,5 millions » ; indépendance financière comparée aux revenus du foyer.

## 3.3.0 — Un écran clair, un profil sur mesure (8 novembre 2026)
- **Création du profil** au lieu de 4 personnages : ville (Lille, Lyon, Paris), fourchette de salaire net, épargne de départ, célibataire ou en couple, deux objectifs. Un encadré résume le point de départ et la difficulté, calculée pour que tous les profils aient leurs chances.
- **Une barre d'argent toujours visible** : compte courant, Livret A, placements, immobilier net, patrimoine net.
- **Quatre onglets** : Profil (l'année, les décisions, les conseils de Sophie, le foyer, le budget du mois), Portefeuille (liquidités et où investir), Immobilier (catalogue par ville avec dossier de crédit complet et réponse de la banque), Patrimoine (le résumé chiffré).
- **Acheter pour y vivre ou pour louer** n'importe quel logement, et des bureaux dans chaque ville.
- **Rien n'est placé à ta place** : plus de questionnaire d'investisseur ni de portefeuille automatique au départ.
- Style sobre : plus de papier ligné ni de post-it penchés.

## 3.2.0 — Le carnet familial (8 novembre 2026)
- **Un carnet remplace la Gazette.** Chaque année est une page : les notes de la famille écrites à la première personne (enfants avec leur prénom, couple, salaire, courses, logement, imprévus, le gros titre du journal), les décisions à cocher, les conseils de Sophie sur des post-it avec un bouton pour agir, un pense-bête. En haut, le foyer en petits dessins avec l'état de chacun, et l'argent du foyer.
- **Un accueil en 5 étapes** : ta ville (Lille, Lyon, Paris), ton logement (louer, rester chez tes parents, colocation ou acheter, selon ton profil et tes moyens, avec l'avis de Sophie), ton épargne de sécurité, ton profil d'investisseur en 3 questions, ton premier portefeuille.
- **Un budget réel** : loyer ou mensualités, voiture, enfants, imprévus (dentiste, chaudière…), frais des placements. Un coussin de sécurité sous 3 mois stresse. Un logement trop petit pèse sur le moral et le couple.
- **Se loger** : louer (revenus de 3 fois le loyer exigés), acheter avec un PTZ pour un premier achat, crédit sur 15, 20 ou 25 ans, comparateur louer / acheter, déménager, revendre. Un événement propose de s'agrandir quand la famille grandit.
- **Se faire du bien** : sorties, week-end à deux, vacances, sport, cadeau, sortie en famille, voiture neuve. Ça coûte, ça remonte l'humeur et le couple, et l'effet s'émousse si on répète.
- Le **classeur** range placements, logement et investissement locatif, replié par défaut.
- Équilibrage : infirmier ×2,3, indépendance financière à partir de 30 ans de dépenses, succès « Chez soi avant 30 ans ».
- Les parties en cours de la version 3.1 continuent, complétées automatiquement.

## 3.1.0 — Une Gazette qui aide (7 novembre 2026)
- **La Gazette parle comme un journal et aide à décider** : un gros titre en langage courant, quatre thermomètres en mots (prix, emploi, crédit, Bourse), « Ce que ça veut dire pour ton argent » (conseils tirés de l'état du monde et de ton portefeuille, avec un bouton pour agir : placer, voir les ordres pour alléger ou renforcer, renégocier, ouvrir son PEA…), « Dans ta vie » en euros (salaire, courses, plein, louer ou acheter, Livret A), « Ce qu'on entend » (rumeurs portées par des voix). Les chiffres détaillés sont repliés « pour les pros ».
- **Le salaire suit la conjoncture** : augmentation chaque janvier selon l'inflation, la carrière et le climat de l'emploi, gel en récession.
- **Le bilan explique l'année** : les deux plus gros contributeurs, leur cause, l'épargne versée, et ce que le choc de janvier avait déjà coûté.
- Corrections : faux « record » d'endettement, raisons de la BCE incohérentes avec l'inflation, « −0 % », titres répétés, candidats homonymes, accords au féminin, tournures maladroites sur les vagues d'innovation.

## 3.0.0 — Saison 3 : un monde inventé (7 novembre 2026)
- **Fin de l'histoire réelle.** La partie va de 2026 à 2076 et chaque partie génère son propre monde : cycle économique en cinq phases, banque centrale (règle de Taylor), taux longs liés à la dette publique, PER, endettement privé, pétrole, euro/dollar. Les crises naissent des excès (crédit, valorisations, courbe inversée) ou de chocs extérieurs (pandémie, énergie, guerre).
- **Un tour par an**, ouvert par **la Gazette** : brèves, douze indicateurs, tendances (conjoncture, pari des gérants, immobilier, rumeurs) dont la fiabilité est suivie. **Étude indépendante** payante pour des signaux plus fiables et une estimation du risque de krach.
- **Présidentielles** tous les cinq ans avec des candidats et des partis fictifs. Les programmes changent la flat tax, les prélèvements sociaux, les plafonds du PEA et du Livret A, l'âge de la retraite, la taxation des loyers, et font réagir les marchés.
- **Vagues d'innovation** : trois par partie (IA, fusion, robotique, longévité…), avec rumeur, lancement d'un fonds thématique, adoption, bulle et krach, ou échec.
- **ETF Monde** (PEA, assurance-vie, compte-titres) avec effet de change. Il devient le placement par défaut et le repère du score.
- **Immobilier multi-villes** : T2 à Lille, T3 à Lyon, studio à Paris, bureaux à Euralille, résidence principale à Lille ou à Paris, chacun avec son rendement, sa vacance et sa sensibilité au cycle.
- Nouveaux événements déclenchés par l'état du monde : produit structuré en fin de boom du crédit, banque après une crise, crise de la dette de Méridia (pays fictif), BCE qui relève ses taux, crédit bon marché, licenciement en crise.
- Jeton numérique rééquilibré : espérance proche de zéro, la plupart finissent à zéro. Nouveau succès « Visionnaire » ; « Mains de diamant », « Rekt » et « Patience récompensée » durcis ; objectif « Transmettre 2 millions ».
- Les parties de la version 2 sont closes proprement avec leur patrimoine.
- Tests : statistiques de 150 mondes (cibles réalistes), fiabilité de la Gazette, pureté de l'affichage, déterminisme. Nouvel outil `npm run monde`.

## 2.0.0 — Saison 2 (7 novembre 2026)
- **4 personnages** avec coefficient de difficulté (héritier ×1, ingénieure ×0,6, infirmier ×2,3, fondatrice ×1).
- **6 objectifs de vie** (2 au choix), avec des bonus de score de +10 % à +40 % selon leur difficulté mesurée.
- **Résidence principale** : loyer économisé, plus-value exonérée, événement « acheter une maison ».
- **Indépendance financière** : arrêt du travail anticipé possible, la pension arrive à 62 ans.
- **4 conseillers récurrents** (Gérard, Kévin, Mamie Odette, Sophie), avec leur fiabilité suivie et affichée.
- **14 succès**, avec notifications.
- **Animation du passage des années** : compteur de patrimoine, bandeau des cours, écran rouge en cas de krach.
- **Épilogue narratif**, meilleurs et pires coups, bouton « Copier mon résultat ».
- Équilibrage : l'objectif famille est désormais atteignable, il n'y a plus de ruine par retraite anticipée, trois succès trop faciles ont été durcis.

## 1.4.0 — Récap des investissements (6 novembre 2026)
- Registre daté de tous les flux. Pour chaque bien et chaque placement : montant investi, récupéré, valeur actuelle, gain net et **TRI**.
- Section repliable pendant la partie, récap complet en fin de partie, affichage en fiches sur mobile.

## 1.3.0 — Répartition (6 novembre 2026)
- Bandeau « argent qui dort », barre de répartition par classe d'actifs, profils Prudent / Équilibré / Dynamique.
- « Placer l'argent qui dort » et « Rééquilibrer », avec aperçu des ordres et de l'impôt avant validation.
- Courbes sur 10 ans dans le carnet d'ordres, variation depuis le dernier tour.

## 1.2.0 — Audit et refonte (6 novembre 2026)
- Correction de 5 bugs, dont la fausse faillite avec 970 000 € encore placés.
- L'histoire est déformée à chaque partie : l'avantage de qui connaît l'histoire passe de ×18 à ×2,3.
- Fiches analyste, enveloppes PEA, assurance-vie et compte-titres, fiscalité datée, retraite, plus-value immobilière réelle, renégociation de crédit.
- Score = patrimoine × bien-être. Un bilan par tour au lieu d'un par an.

## 1.0.0 — Première version jouable (5 novembre 2026)
- Tours de 1 à 3 ans de 2000 à 2050, décisions obligatoires, bilans annuels, immobilier, jeton numérique, vie perso.
