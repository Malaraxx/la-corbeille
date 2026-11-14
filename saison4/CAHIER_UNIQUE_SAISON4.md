# La Corbeille · Saison 4 · Cahier des charges unique

> Rédigé le 14 novembre 2026, après l'audit complet et la validation de Flo.
> **Ce document est la seule référence.** Il remplace les cahiers v1, v2 et v3, qui passent en archives (`docs/saison4/archives/`). En cas de doute, ce document gagne ; s'il ne dit rien, on pose la question à Flo, on ne va pas chercher dans les archives.
> L'étape A (commit `c27043f`) est conservée. Les règles chiffrées du moteur déjà livrées et décrites dans `saison4/CLAUDE.md` §5 restent valables, sauf mention contraire ici.
> Les chiffres marqués **(à vérifier)** sont confirmés sur une source officielle ou professionnelle avant d'être codés, avec la source en commentaire. Sinon : une valeur prudente avec `TODO`. Ne jamais inventer un taux.

---

## 1. Le jeu en 8 lignes

1. **Un jeu de création et de gestion d'entreprise**, en français, avec la vie perso et le patrimoine autour.
2. **L'entreprise se joue au trimestre** ; la vie perso, les placements et l'immobilier se jouent à l'année, à la clôture.
3. **Aucun chiffre fixé d'avance** : le chiffre d'affaires, la marge, la croissance et la valorisation sont calculés à partir des décisions et du marché.
4. **Pas de plafond**, mais des rendements décroissants et une complexité qui monte.
5. **Chaque résultat est expliqué** par l'écran « Pourquoi ? ».
6. **Réaliste** : fiscalité française, salaires et charges crédibles, les parents ne paient pas, on ne devient pas riche par hasard.
7. **La faillite n'est pas la fin** : on sauve sa boîte avec son épargne, ou on repart.
8. **D'abord un jeu complet avec un seul secteur** (le Commerce), validé par Flo. Les autres secteurs viennent ensuite, un par un.

---

## 2. Règles d'interface (valables partout)

- **Un simple appui valide.** Aucun bouton « Maintenir pour… », nulle part.
- **Confirmation en deux temps uniquement pour l'irréversible** : une feuille « Tu es sûr·e ? » avec les conséquences chiffrées, puis « Confirmer ». Elle concerne :
  - créer, céder, liquider sa société ou déposer le bilan ;
  - emprunter (société ou perso) et signer un achat immobilier ;
  - ouvrir une zone, changer de produit ou de positionnement ;
  - licencier, signer un rachat ;
  - vendre un bien immobilier, déménager ;
  - investir plus de 50 % de son patrimoine d'un coup.
- **Mobile d'abord** : tout est jouable à 390×844 au pouce.
  - Cibles d'au moins 44 px, onglets en bas, feuilles qui montent du bas.
  - Aucun défilement horizontal, zones sûres respectées.
  - Un bandeau fixe ne cache jamais plus d'un quart de l'écran.
  - Un message de succès ne recouvre jamais un texte à lire.
- **Direction artistique** (inchangée) : sobre, adulte, alternance sombre et clair.

  | Token | Valeur | Usage |
  |---|---|---|
  | `--navy` | `#0B1E3B` | en-tête, cartes sombres, boutons principaux |
  | `--bg` / `--card` / `--line` | `#F2F4F8` / `#FFFFFF` / `#DCE2EC` | fond clair, cartes, filets |
  | `--ink` / `--muted` | `#0E1726` / `#5B6B82` | texte |
  | `--red` | `#C8102E` | pertes, alertes, bulle « ! » |
  | `--gold` | `#C9A227` | accents, action principale |
  | `--green` | `#1F8A5B` | gains, billets verts |

  Polices : Archivo (titres), Public Sans (texte), IBM Plex Mono (montants). Emojis natifs comme icônes. Gain : billets verts et compteur qui défile. Perte : flèche rouge. Tout est coupé si `prefers-reduced-motion`.
- **Textes** : tutoiement, phrases courtes, accords selon le sexe du joueur, tout est fictif (sociétés, partis, personnes).
- **Bulle rouge « ! »** sur chaque onglet : 2 ou 3 conseils justes, liés à la situation, jamais une promesse de rendement.
- **Glossaire** : un appui sur un terme (EBE, BFR, MRR, churn…) donne sa définition.

---

## 3. La partie

### 3.1 Départ
- **Janvier 2026, 22 ans, France.** On choisit : homme ou femme, pseudo, ville (Lille, Lyon, Paris, Bordeaux, Marseille, Toulouse, Nantes), profil de départ, logement, secteur, produit, nom de la société, financement.
- **Profil de départ** (un petit bonus, jamais un plafond) :
  - école de commerce : +10 % d'efficacité de la promotion la première année, prêt étudiant de 15 000 € ;
  - alternance : pas de dette, + qualité en BTP et en restauration ;
  - école d'ingénieurs ou informatique : coût de développement −15 % en SaaS ;
  - autodidacte : 3 000 € d'épargne en plus.
- **Financement de la création** : épargne, prêt d'honneur (0 %, 10 000 € au plus, 5 ans), prêt bancaire, argent d'amis. **Jamais les parents**, sauf deux cas rares : un billet à Noël à investir, une donation pour la première résidence principale.

### 3.2 Le tutoriel
- **C'est un retour en arrière : l'année 2025, à 21 ans, en stage dans une PME du secteur choisi.** Il ne compte pas dans les trimestres de la partie, qui commence toujours en janvier 2026 à 22 ans.
- 4 écrans guidés par **Sophie, la mentore**, 5 minutes au total :
  1. le budget perso ;
  2. lire un compte de résultat ;
  3. la trésorerie : pourquoi une boîte rentable peut mourir ;
  4. préparer sa création : statut, financement, prévisionnel.
- Obligatoire à la première partie, passable ensuite. Le prévisionnel du tutoriel est comparé au réel après un an.

### 3.3 Durée
| Format | Période | Fin |
|---|---|---|
| ⚡ Rapide | 10 ans, 40 trimestres | décembre 2035, 31 ans |
| 🎯 Standard (défaut) | 20 ans, 80 trimestres | décembre 2045, 41 ans |
| 🏛️ Carrière | jusqu'à la retraite | 64 ans (**à vérifier** avant de coder), avec cession ou transmission |

- À la fin d'un format Rapide ou Standard : l'écran de fin, puis **« Continuer en Carrière »** si le joueur veut poursuivre (le score du format terminé est gardé).
- **Rythme visé** : un trimestre « Garder mes réglages » en 2 appuis, un trimestre décidé en moins de 10 appuis. Le test e2e compte les appuis et échoue au-delà.
- **Passer des années** (1, 2, 3 ou 5 ans) : la boîte tourne au pilote automatique, pas de placement ni de dilemme, **−5 d'humeur et −5 de couple par an**. Impossible quand un dossier urgent est ouvert.
- Sauvegarde automatique à chaque trimestre.

### 3.4 Score et fin de partie
- `Score = patrimoine net en k€ de 2026 × (0,4 + 1,2 × bien-être moyen / 100)`.
  - **Patrimoine net** : compte, Livret A, enveloppes, immobilier moins crédits, **valeur de ta part de la société nette de l'impôt latent**, moins les dettes.
  - **Bien-être moyen** : chaque année, 0,6 × humeur + 0,4 × couple (30 si célibataire).
- **Un classement par format** (Rapide, Standard, Carrière), jamais mélangés. Rangs de 🥉 à 👑, avec des seuils propres à chaque format.
- Écran de fin : rang, patrimoine, bien-être, histoire de la société (créations, faillites, meilleure et pire année), succès, résultat à copier pour défier ses amis.
- **En Carrière**, avant la retraite, la décision « Que faire de ta société ? » : la céder (impôt sur la plus-value, abattement de départ à la retraite de 500 000 €, art. 150-0 D ter du CGI, prévu jusqu'au 31 décembre 2031 et **supposé reconduit ensuite**, validé par Flo le 15 novembre 2026), la transmettre (pacte Dutreil : 75 % de la valeur exonérée) ou la garder pour ses dividendes.

---

## 4. La boucle

### 4.1 Un trimestre en 3 écrans
1. **Tableau de bord** : 6 chiffres clés (CA, marge brute, résultat, trésorerie, mois de trésorerie, notoriété ou note client), courbe sur 8 trimestres, alertes.
2. **Décisions** : préremplies avec les réglages du trimestre précédent. « Garder mes réglages » lance le trimestre. Un prévisionnel en **fourchette**, replié par défaut sur mobile.
3. **Résultat** animé, puis **« Pourquoi ? »** : ce qui a fait bouger les ventes, la marge et la trésorerie, en français et chiffré.

### 4.2 Les événements d'entreprise
- **0 ou 1 par trimestre** (environ 1 trimestre sur 3), en dilemme versus ou en pari au curseur.
- **Au moins 40 pour le Commerce**, 15 de plus par secteur ajouté. Jamais deux fois le même en 5 ans. Certains ouvrent un **dossier en cours** qui se dénoue 1 à 3 ans plus tard, avec une nouvelle intermédiaire.
- Familles (exemples à écrire) :
  - **clients** : un gros client veut −15 % contre un volume doublé ; un impayé ; une réclamation publique ;
  - **fournisseurs** : hausse de prix, lot défectueux, exclusivité proposée, retard de conteneur ;
  - **équipe** : démission d'un salarié clé, demande d'augmentation, arrêt maladie, conflit ;
  - **concurrence** : un entrant annoncé, une guerre des prix, une offre de rachat d'un concurrent ;
  - **État** : contrôle URSSAF, contrôle fiscal, nouvelle norme, subvention ou concours ;
  - **coups de chance et tuiles** : article de presse, influenceur, dégât des eaux, piratage ;
  - **argent** : la banque revoit ton découvert, un investisseur frappe à la porte, un ami demande des parts.

### 4.3 La clôture annuelle (après le T4)
1. **Les comptes** : compte de résultat et bilan simplifiés, impôt sur les sociétés.
2. **« Que fais-tu du résultat ? »** : réinvestir, prime, dividende. Un curseur montre ce qui arrive dans ta poche et ce qui reste dans la boîte.
3. **La vie perso** : un dilemme de vie, le budget, les placements, l'immobilier.
4. **Le récap**, en trois blocs jamais mélangés : 💼 vie pro, 🏛️ patrimoine, ❤️ vie perso. Puis le bilan animé.

---

## 5. Le moteur d'entreprise (commun à tous les secteurs)

Tout le hasard passe par `rnd()`. L'argent perso passe par `cash()`, celui de la société par `bizCash()`. Les deux sont séparés : seuls le salaire, la prime, les dividendes, l'apport et son remboursement, et la caution personnelle passent de l'un à l'autre.

### 5.1 La demande
```
Demande(zone, offre) = Marché × Saison × Conjoncture × Part
Part = Attractivité / (Attractivité + Concurrence)
Attractivité = (Prix / PrixMarché)^(−ε) × Qualité^α × (1 + Notoriété) × Adéquation × Accueil du produit
```
- Le marché d'une zone est **fini** : pour grandir, il faut une nouvelle zone, une nouvelle offre ou un rachat.
- **La concurrence réagit** : un nouvel entrant quand ta marge et ta part sont fortes (annoncé un trimestre avant), une guerre des prix si tu casses les prix.
- **L'accueil du produit** (ton produit plaît plus ou moins que prévu) :
  - écart-type réduit à environ 20 % ;
  - **affiché en clair après 2 trimestres** (« ton produit plaît moins que prévu : −25 % de demande ») ;
  - réduit par une **étude de marché** payante à la création ;
  - corrigeable : **changer de produit ou de positionnement** (coût et perte de notoriété affichés).

### 5.2 Ventes, marge, résultat
```
Ventes = min(Demande, Capacité, Stock)
Marge brute = CA − coûts variables (coût unitaire, transport, douane, commissions)
EBE = Marge brute − charges fixes − promotion
Résultat = EBE − amortissements − intérêts − impôt sur les sociétés (15 % jusqu'à 42 500 €, 25 % au-delà)
```
Les ventes perdues (rupture, capacité saturée) et la capacité qui tourne à vide sont toujours chiffrées.

### 5.3 Notoriété et qualité
- La notoriété s'use de 15 % par trimestre et monte comme la **racine carrée** du budget de promotion : doubler la promo ne double pas l'effet.
- Les canaux de promotion ont des effets différents : réseaux sociaux (rapides, éphémères), influence (pic court), salons (lents, durables, B2B), référencement (lent, très durable), prospection (demande un commercial), presse locale.

### 5.4 Trésorerie
- Délais clients et fournisseurs (60 jours au plus entre professionnels), stocks, **BFR affiché en clair**.
- Découvert autorisé, puis apport en compte courant, puis un trimestre de tolérance, puis la faillite.
- Financements (étape 5) : prêt professionnel avec étude de dossier et **caution personnelle**, prêt garanti (**à vérifier**), affacturage (**à vérifier**), crédit-bail, levée de fonds avec dilution calculée.

### 5.5 Équipe et complexité
- Embauches par rôle, salaires chargés réalistes (**à vérifier**).
- Au-delà de 8 personnes sans chef d'équipe, puis de 25 sans directeur, la productivité baisse : grandir impose de structurer.
- Le temps du dirigeant se répartit entre commercial, production et gestion.

### 5.6 Ton salaire
- **Le salaire suit automatiquement le « salaire nécessaire »** à ton budget perso quand tu gardes tes réglages, tant que la trésorerie le permet. Sinon, une alerte claire.
- Interdit : s'endetter à titre perso pendant que la société a plus de 6 mois de charges en caisse, sans que le joueur l'ait choisi.

### 5.7 Stratégie commerciale
Réglée chaque trimestre : positionnement, coût unitaire (fournisseur), prix de vente, zones, budget de promotion par zone et par canal, canaux de vente.
- **Zones** : Ville, Région, France, Europe, International. Chacune a sa taille de marché, son prix de marché, sa concurrence, son coût de transport, son coût d'entrée, et parfois des droits de douane. Une zone peut mieux payer et coûter plus cher à servir.
- **Canaux de vente** : en direct (site, boutique avec bail), marketplaces (commission), revendeurs (ils prennent une marge, ils ouvrent du volume).

### 5.8 Valorisation
`Valeur = EBE retraité × multiple + trésorerie − dettes`, avec un multiple calculé (croissance sur 3 ans, marge, récurrence, dépendance au dirigeant, concentration des clients, conjoncture). Le détail est affiché. Elle sert à la cession, aux levées, aux rachats et au score.

### 5.9 Faillite et rebond
- Alerte sous 2 mois de charges, avec des solutions proposées.
- Quand la trésorerie ne suffit plus, une décision obligatoire :
  1. **sauver ta boîte** avec ton épargne et tes placements (fiscalité de chaque vente affichée) ;
  2. **déposer le bilan**.
- Après une liquidation : le patrimoine perso est protégé, **sauf les cautions personnelles**. Pas de chômage pour un président de SAS. Un **CDD de transition** est possible, puis une nouvelle création, dans le même secteur ou dans un autre, au même âge et dans la même chronologie.
- Jamais de dette sans limite : ventes forcées, crédit plafonné, puis dossier de surendettement.

---

## 6. Les secteurs

Tous les paramètres vivent dans `SECTORS`. Chaque secteur a une mécanique à lui.

### 6.1 🛍️ Marque et commerce (le premier, à finir en entier)
- **Produits** : 3 au départ (vêtements, cosmétiques, café), puis des lancements de nouveaux produits.
- **Fournisseurs** : France, Europe, Asie (coût, minimum de commande, délai, qualité, risque de retard).
- **Mécanique propre, le stock** : on commande avant de connaître la demande. Trop : de l'argent qui dort et des soldes. Pas assez : rupture et image abîmée.
- Saisonnalité forte au T4. Soldes en janvier et en juillet.
- Grandir : zones, canaux, gamme, boutiques, rachat d'une marque concurrente.

### 6.2 🍽️ Restauration
- **Concept** (snack, bistrot, bistronomique) et **emplacement** : loyer élevé et fort passage, ou l'inverse.
- **Mécanique propre** : `couverts max = places × rotations × jours`. Un service saturé fait baisser la **note client**, qui pilote la demande avec retard.
- Leviers : prix de la carte, coût matière (**à vérifier**, repère 25 à 35 %), horaires, équipe, terrasse, livraison par plateforme (commission **à vérifier**).
- Grandir : deuxième restaurant, chaîne, franchise (droit d'entrée et redevance **à vérifier**).

### 6.3 🏗️ BTP
- Métier de départ : plombier-chauffagiste, électricien, menuisier ou maçon.
- **Mécanique propre, les appels d'offres** : 3 à 6 chantiers par trimestre, avec un coût réel caché. Trop cher, on perd le chantier ; trop bas, on le gagne à perte.
- Chantiers sur plusieurs trimestres, facturés à l'avancement, retenue de garantie de 5 % (**à vérifier**), impayés, retards, pénalités, prix des matériaux.
- Leviers : équipes, sous-traitance, matériel, assurance décennale, qualifications (**à vérifier**).

### 6.4 💻 Logiciel SaaS (mode difficile)
- **Mécanique propre, l'abonnement** : `MRR = abonnés × prix`, désabonnements (churn), argent brûlé, **runway** affichée en permanence.
- Leviers : plans et prix, R&D, dette technique, coût d'acquisition, support.
- **Levées de fonds** : valorisation calculée sur l'ARR, la croissance et le churn ; dilution affichée ; sous 50 %, risque de perdre la direction.
- Le secteur à la plus forte dispersion : beaucoup d'échecs, quelques très grosses réussites.

---

## 7. La vie perso et le patrimoine

### 7.1 Budget
- Inflation autour de 2 % par an : loyers, courses, prix et salaires sont indexés.
- Onglet Budget lisible en 5 secondes : la barre « Où vont tes 100 € », puis revenus du travail, revenus du patrimoine, charges fixes, crédits.
- Impôt sur le revenu : barème progressif par part, prélevé à la source. Un enfant = une seule ligne de coût.

### 7.2 Placements (onglet Placer)
| Enveloppe | Supports | Fiscalité 2026 |
|---|---|---|
| 🐷 Livret A | | exonéré, 1,5 %, plafond 22 950 € |
| 🇫🇷 PEA | 5 ou 6 choix : ETF et actions européennes fictives | avant 5 ans 31,4 % sur les gains, ensuite 18,6 % ; plafond 150 000 € |
| 🌍 Compte-titres | 6 ou 7 choix : ETF Monde, indices, or, obligations, une valeur « tout ou rien » | flat tax 31,4 % |
| 🛡️ Assurance vie | fonds euros, ETF Monde, SCPI | avant 8 ans 30 % ; ensuite abattement de 4 600 € (9 200 € en couple), puis 7,5 % + 17,2 % |

- Chaque support affiche son **risque de 1 à 7** et une **perte possible en euros** sur la mise choisie.
- Curseur de montant qui part de 0, progressif, avec des boutons rapides. La vente affiche la plus-value, l'impôt et le net avant de valider.
- Un facteur marché par an (krach environ 1 an sur 8), partagé avec la conjoncture de l'entreprise.
- **La holding** (réinvestir ses dividendes sans impôt immédiat) se débloque quand la société dépasse un seuil de résultat (étape 5).

### 7.3 Immobilier
- **Je possède** : valeur, capital restant dû, mensualité, loyer, cash-flow, bouton Vendre.
- **Je peux acquérir** : au moins 7 annonces par ville (type, m², prix, DPE, loyer estimé, rendement).
- **Étude de dossier de crédit**, écran complet :
  - apport **modifiable** ;
  - durée 15, 20 ou 25 ans, avec le coût total ;
  - usage : résidence principale, location nue ou meublée ;
  - PTZ si le joueur y a droit ;
  - taux d'endettement en direct (règle des 35 %) et solutions proposées quand ça bloque ;
  - réponse de la banque rédigée.
- **Un dirigeant emprunte moins facilement** : la banque regarde 2 ou 3 bilans et le salaire versé.
- Frais de notaire 7,5 %, **taxe foncière chaque année**, déménagement possible.

### 7.4 Vie perso
- **Humeur et couple** (0 à 100) : burn-out sous 30 d'humeur, rupture sous 15 de couple. Partenaire du sexe opposé, demande en mariage, enfants.
- **Au moins 60 dilemmes de vie**, un par an au plus, étiquetés par âge et par situation, jamais deux fois en 5 ans, avec des chaînes (le pote et sa startup dont le résultat tombe 2 ou 3 ans plus tard, les parents qui vieillissent, l'héritage).
- **Centre commercial et casino** (probabilités affichées) : conservés, en dernière priorité.

---

## 8. Équilibrage

`balance:s4` fait jouer 6 bots, 300 parties chacun par secteur, format Standard, mondes appariés.

| Bot | Comportement |
|---|---|
| `raisonnable` | prix proche du marché, promo modérée, stock ajusté, réinvestit 60 % |
| `agressif` | casse les prix, promo forte, s'endette pour grandir vite |
| `premium` | prix haut, qualité haute, petit volume |
| `radin` | aucune promo, coûts au minimum, tout en dividendes |
| `auto` | pilote automatique seul |
| `idiot` | réglages au hasard |

| Mesure | Cible |
|---|---|
| Patrimoine médian `raisonnable`, euros de 2026 | 250 000 à 700 000 € |
| Patrimoine médian `idiot` | moins de 20 000 € |
| `auto` / `raisonnable` | 0,5 à 0,8 |
| Aucun bot ne domine partout | le meilleur change selon le produit ou la conjoncture |
| **Première année en perte (`raisonnable`)** | moins de 45 % des parties |
| **Faillite avant 5 ans (`raisonnable`)** | moins de 12 % |
| **Faillite au moins une fois (`raisonnable`)** | 15 à 30 % (SaaS : 35 à 55 %) |
| Faillite (`agressif`) | 50 à 75 % (Flo, 15 novembre 2026) |
| Dettes perso alors que la société a plus de 6 mois de charges | jamais |
| Écart de médiane entre secteurs (`raisonnable`) | 1,5 au plus |
| Top 5 % SaaS | au moins 5 fois la médiane SaaS |
| Pire moment | jamais sous −50 000 € réels |
| Pas de plafond | la meilleure partie dépasse 10 M€, sans NaN |
| Appuis par trimestre (test e2e) | 2 pour « Garder », moins de 10 pour décider |

Aucun réglage n'est validé sans ce tableau.

---

## 9. Technique

- **Un seul fichier publié** : `saison4/index.html`, au format artifact (pas de framework, Google Fonts seulement, pas d'`alert`, `localStorage` dans un `try/catch`).
- **La source est découpée en morceaux** assemblés par le build, pour rester maintenable quand les secteurs s'ajoutent :
  ```
  saison4/src/
    style.css
    moteur/   outils, monde, entreprise, perso, placements, immobilier, evenements
    secteurs/ commerce.js, restauration.js, btp.js, saas.js
    ui/       creation, entreprise, cloture, perso, fin
  ```
  `build:s4` concatène tout dans l'ordre et vérifie que le résultat est à jour.
- Moteur testable sans DOM, hasard à graine, vues pures, sauvegarde `la-corbeille-s4` avec migrations.
- Invariants testés à chaque trimestre : `cash = Σ flux` côté perso et côté société, aucune valeur non finie, rien de négatif qui ne doit pas l'être.
- **Le jeu actuel (version 3.15, à la racine) est gelé** : plus de retouche, sauf bug.

---

## 10. Plan de livraison

À chaque étape : tests du moteur, équilibrage, e2e mobile et desktop, captures relues, commit, push, résumé de 10 lignes. **Flo joue et valide avant l'étape suivante.**

| Étape | Contenu | État |
|---|---|---|
| A | Moteur au trimestre, Commerce (Ville et Région), tableau de bord, décisions, « Pourquoi ? », clôture, 6 bots | fait |
| 1 | **Corrections de l'étape A** (début trop dur, salaire qui suit, simple appui, mobile) et **stratégie commerciale complète** (§5.7 : zones, canaux, promotion par canal, concurrence, nouveaux produits) | en cours |
| 2 | **Le jeu complet avec le Commerce** : tutoriel (§3.2), formats et « Passer des années » (§3.3), score, fin et classement (§3.4), événements d'entreprise (§4.2), placements (§7.2), immobilier (§7.3), dilemmes de vie (§7.4), source découpée (§9). **Flo joue une partie entière et valide.** | à faire |
| 3 | Restauration (§6.2) | à faire |
| 4 | BTP (§6.3) | à faire |
| 5 | Finance d'entreprise : étude de dossier professionnelle, caution, affacturage, rachats de cibles générées, holding, cession | à faire |
| 6 | SaaS (§6.4) et levées de fonds | à faire |
| 7 | Centre commercial, casino, équilibrage final entre secteurs, passe mobile | à faire |

---

## 11. Chiffres à vérifier avant de les coder

- Coût employeur par rôle et coût d'un président de SAS (URSSAF).
- Taux d'un découvert professionnel et d'un prêt de création.
- Droits de douane et TVA à l'import depuis l'Asie ; TVA dans l'Union européenne.
- Commissions des marketplaces et des plateformes de livraison.
- Coût matière en restauration ; droit d'entrée et redevance d'une franchise.
- Retenue de garantie et assurance décennale dans le BTP ; conditions du label RGE.
- Prêt garanti par Bpifrance ; coût de l'affacturage.
- Barème des droits de donation en ligne directe (l'âge légal, 64 ans, l'abattement de départ à la retraite et le pacte Dutreil sont vérifiés).
- Multiples de valorisation des PME françaises par secteur.
