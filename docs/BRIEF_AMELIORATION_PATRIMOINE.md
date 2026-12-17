# La Corbeille : brief d'amélioration du jeu de patrimoine

*17 décembre 2026. Rédigé pour la personne ou l'outil (« Muse ») qui reprend l'amélioration du jeu.*

## 1. Le jeu et l'objectif

La Corbeille est un simulateur de vie et de patrimoine au tour par tour, en français. On démarre à 20 ans en 2026 et on joue jusqu'à 75 ans, une année par tour. Le monde est inventé à chaque partie : cycles, krachs, élections. Le joueur gère son budget, ses placements (Livret A, PEA, compte-titres, assurance-vie), son immobilier et sa carrière. Des décisions de vie perso arrivent en fenêtre.

- **Jouer** : https://malaraxx.github.io/la-corbeille/ (version 3.15)
- **Code** : https://github.com/Malaraxx/la-corbeille ; la source unique est `src/la-corbeille.html`
- **Règles complètes** : `CLAUDE.md`, à la racine du dépôt (long mais exhaustif)

**Le constat de Flo** : le jeu est addictif, mais pas assez développé. **L'objectif** : améliorer l'expérience utilisateur et donner plus de matière à la partie. Il ne s'agit pas de la rallonger artificiellement.

La Saison 4 (dossier `saison4/`, jeu de gestion d'entreprise) est **en pause**. On n'y touche pas.

## 2. Ce qu'a montré une partie test (17 décembre 2026)

Une partie complète a été jouée par un robot : profil par défaut (Lille, 2 600 à 3 400 €, 25 000 € d'épargne), 80 % d'actions placées la première année, puis des choix au hasard dans chaque fenêtre. Ensuite, plus rien : aucun onglet n'a été rouvert.

1. **On peut finir le jeu sans jamais gérer.** Le robot n'a fait que cliquer dans les fenêtres et sur « Passer à… ». Il termine à 1,87 M€ de patrimoine, avec un score de 592. Portefeuille, immobilier et carrière sont donc optionnels : le vrai cœur du jeu, c'est enchaîner des fenêtres. C'est la cause principale du « pas assez développé ».
2. **Beaucoup de clics vides.** La partie compte environ 360 clics, dont 131 rien que pour avancer. Chaque année demande « Passer à juillet », puis le point de juillet, puis « Passer à l'année suivante », puis « Passer à janvier », même quand il n'y a rien à faire.
3. **Peu de vraies décisions, et répétitives.** Sur 55 ans, il y a eu environ 57 fenêtres de décision différentes et 10 années calmes. Parmi elles :
   - **7 krachs** (2033, 2039, 2044, 2054, 2060, 2069, 2077), dont trois titrés « Lundi noir », plus une pandémie, trois crises géopolitiques et une crise de la dette. Toutes les fenêtres de marché (krach, euphorie, valeur en chute, innovation, géopolitique) reposent sur la même mécanique : investir 10 %, 25 %, 50 % ou tout, ou ne rien faire.
   - **3 licenciements** et **4 épisodes de burn-out ou d'épuisement**. Ils viennent en partie des choix au hasard du robot, mais la vie perso reste surtout subie : licenciements, pannes, décès, santé.
   - **Des rencontres recyclées** : « rencontré·e dans un train en retard » trois fois, « dîner chez des amis » deux fois, « mariage d'amis » deux fois.
   - **« Il est temps de prendre ton envol »** est revenu quatre années de suite (2029 à 2032). C'est à vérifier : la règle du logement prévoit un intervalle.
   - **Peu d'opportunités positives à saisir.** Il y a eu une offre de recrutement, une promotion et le projet de Karim. Il n'y a quasiment pas de choix d'ambition : changer de poste, se former, lancer un projet, négocier son salaire.
4. **L'écran de départ est trop chargé** : 36 boutons sur un seul écran (genre, ville, profil type, salaire, statut, épargne, situation, monde, objectifs).
5. **Ce qui marche et qu'il faut garder** :
   - la fin de partie, avec sa biographie en cinq chapitres ;
   - la comparaison « même vie, placements sur l'ETF Monde ou le Livret A » ;
   - le score expliqué ;
   - les fils narratifs : Karim, les parents, Kévin.

## 3. Chantiers, par priorité

### A. Création du profil en fenêtres successives (demande de Flo)

L'écran unique « Crée ton profil » devient une suite de fenêtres, **une question à la fois** :

1. Tu es : une femme ou un homme
2. Où vis-tu ? Les 5 villes, avec leur phrase de description
3. Profil type ou « Mes propres chiffres »
4. Ton salaire net par mois (ou la saisie de tes chiffres)
5. À la sortie de l'école : salariée, ou « Ma boîte » avec son secteur
6. Ton épargne de départ
7. Ta situation : célibataire ou en couple
8. Ton monde : au hasard ou monde du jour
9. Tes deux objectifs de vie
10. Récapitulatif « Ton point de départ » (revenus, épargne possible, difficulté), puis « Commencer »

Règles :
- **Un clic sur une réponse passe à la question suivante.** Seule l'étape « Objectifs » demande un bouton « Suivant », puisqu'il faut en choisir deux.
- Une **barre de progression** (étape 3 sur 10) et un bouton **« Retour »** qui garde les réponses déjà données.
- Un bouton **« Départ rapide »**, dès la première fenêtre, lance une partie avec les valeurs par défaut.
- La **fenêtre « Ton logement »**, quand elle s'affiche après le profil, reste telle quelle.
- La version mobile (390 px) doit être aussi propre que la version ordinateur.

### B. Rendre la gestion nécessaire et chaque année utile

- Une **carte « Cette année »** dans l'onglet Profil, avec deux ou trois actions conseillées et des liens directs. Elle reprend les conseils de Sophie en plus visible.
- **Au moins un vrai choix chaque année**, en remplaçant les années vides par des opportunités de carrière et de vie :
  - négocier son salaire ;
  - suivre une formation ;
  - changer d'entreprise ;
  - accepter une mobilité ;
  - lancer un projet à côté ;
  - acheter à un ami une voiture d'occasion, etc.
  Chaque choix doit avoir une conséquence chiffrée et, si possible, revenir plus tard dans l'histoire (le jeu sait déjà le faire avec les « fils »).
- **Des défis par chapitre** : deux ou trois objectifs sur dix ans, avec une petite récompense, par exemple « 30 000 € placés avant 30 ans » ou « propriétaire avant la fin du chapitre ». Le joueur a ainsi des buts à moyen terme, pas seulement le score final.
- Un joueur **qui ne touche à rien doit faire nettement moins bien** qu'un joueur qui gère, sans que ce soit punitif. À mesurer avec `npm run balance`.

### C. Moins de clics pour avancer

- Remplacer l'enchaînement « juillet → fin d'année → janvier » par **un seul bouton « Année suivante »**.
- Le point de juillet ne s'affiche que s'il y a quelque chose à décider, ou si le joueur l'a activé. Ses chiffres passent dans le bilan de fin d'année.

### D. Plus de variété

- **Ne jamais réutiliser le même titre** de krach ou de rencontre dans une partie : plus de variantes, ou un titre construit à partir de la situation.
- **Varier les fenêtres de marché** : vendre une partie, se couvrir, rééquilibrer, profiter des prix bas pour l'immobilier… et pas seulement « investir X % ou rien ».
- **Rééquilibrer la vie perso** vers plus d'événements positifs ou d'opportunités. Aujourd'hui, elle est dominée par les coups durs.
- Vérifier la fenêtre « prendre ton envol » qui revient chaque année.

### E. Envie de rejouer

- Des **déblocages** d'une partie à l'autre : villes, profils de départ, modes de difficulté.
- Un **bilan de fin d'année plus visuel** : un mini-graphique, ou un « avant / après » des comptes.

## 4. Contraintes à respecter (non négociables)

Le détail est dans `CLAUDE.md` (sections 2, 6, 7, 9).

- **Un seul fichier source** : `src/la-corbeille.html`, en HTML, CSS et JS en ligne, sans framework.
- **Ne jamais modifier `index.html` à la main** : il est généré par `npm run build`.
- **Après chaque modification** : `npm run build`, puis `npm test`. Les tests doivent rester verts.
- **Si l'équilibrage bouge** : `npm run balance`.
- **Si l'interface change** : `npm run e2e`, qui vérifie l'ordinateur et le mobile.
- **Règles de l'artifact Claude** :
  - pas d'`alert`, de `confirm` ni de `prompt` ;
  - pas de téléchargement ;
  - `localStorage` seulement pour la sauvegarde, dans un `try/catch`.
- **Mobile d'abord** : tout doit marcher à 390 px de large, sans défilement horizontal.
- **Thème clair et sombre** : toutes les couleurs passent par des variables CSS.
- **Compatibilité** : les parties sauvegardées doivent continuer à se charger.
- **Le ton** : un jeu crédible pour un financier, avec une fiscalité française réaliste, et amusant pour un non-financier. Le texte est en français, avec tutoiement.

## 5. Façon de travailler

1. **Un chantier par session**, dans l'ordre A, B, C, D, E.
2. Avant de coder un chantier, **proposer un mini-plan à Flo** et attendre son accord : ce qui change, les règles chiffrées, l'effet sur l'équilibrage.
3. Construire, tester, puis mettre à jour `CLAUDE.md` et `CHANGELOG.md`. Faire un commit en français (« Ajoute… / Corrige… / Équilibre… ») et pousser sur `main`.
4. Expliquer le résultat à Flo simplement : il pilote, mais ne code pas.
5. La version officielle (l'artifact sur claude.ai partagé aux amis) doit ensuite être republiée à partir de `src/la-corbeille.html`.

**À ne pas faire** :
- allonger la partie en ajoutant des années ;
- supprimer les années calmes sans mettre de vrais choix à la place ;
- toucher à la Saison 4.

## 6. Où on en est (17 décembre 2026, version 4.0)

- **A. Création du profil en fenêtres** : fait. Une question par fenêtre, une barre de progression, « Retour », « Départ rapide » et un récapitulatif où chaque choix peut se modifier.
- **B. Rendre la gestion nécessaire** : fait en partie.
  - Cinq opportunités de carrière et d'argent : entretien annuel, formation, offre d'un concurrent, mission en freelance, prime.
  - Deux défis par chapitre, à +3 % de score chacun.
  - Reste à faire : une carte « Cette année » plus guidée.
- **C. Moins de clics** : le point de juillet est désactivé par défaut. On passe de quatre clics à deux par an, et le bilan de fin d'année est gardé, parce que c'est le moment où l'on voit le résultat de ses choix.
- **D. Plus de variété** : fait en partie.
  - Six titres de krach et huit rencontres.
  - « Vendre un quart de mes actions » pendant un krach ou une pandémie.
  - La fenêtre « prendre ton envol » ne revient plus chaque année.
  - Reste à faire : se couvrir, rééquilibrer, acheter de l'immobilier bradé pendant une crise.
- **E. Envie de rejouer** : fait en partie.
  - Un palmarès dans le navigateur : parties, record, titres, défis.
  - Le bilan de l'année présenté en deux barres.
  - Reste à faire : des déblocages (villes, profils, difficulté), qui demandent leurs propres règles et leur propre équilibrage.
