# La Corbeille

**Une vie de marchés en tour par tour, de 20 à 75 ans (2026 à 2081), dans un monde inventé à chaque partie.** Tu as 20 ans le 1er janvier 2026, ton diplôme d’école de commerce en poche. Cycles, krachs, bulles, présidentielles, révolutions technologiques : rien n'est écrit d'avance, mais tout obéit aux règles de l'économie réelle. Chaque année, ta famille, ton budget et les marchés te posent des choix, et Sophie, ta cousine, t'aide à décider.

▶ **Jouer** : [version officielle sur Claude](https://claude.ai/artifact/GpZGGZupMd8fPAfZKjrozN) · [version GitHub Pages](https://malaraxx.github.io/la-corbeille/)

🚧 **Saison 4 en construction** : un jeu de création et de gestion d'entreprise au trimestre, avec ta vie perso et ton patrimoine autour. [L'essayer](https://malaraxx.github.io/la-corbeille/saison4/) · [cahier des charges](saison4/CAHIER_UNIQUE_SAISON4.md). En pause depuis décembre 2026 : le jeu de patrimoine ci-dessous redevient le chantier principal (version 4.0).

## Ce qu'il y a dedans

- **Un monde généré à chaque partie** : cinq phases du cycle (expansion, surchauffe, récession, crise, reprise), une banque centrale qui suit l'inflation, des taux longs qui dépendent de la dette publique, un PER qui dit si la Bourse est chère. Les crises naissent des excès : crédit qui gonfle, valorisations délirantes, courbe des taux inversée. Impossible de jouer de mémoire.
- **Ton profil sur mesure** : cinq villes (Lille, Lyon, Paris, Bordeaux, Marseille), salaire ou tes propres chiffres, épargne de départ, en couple ou non. Puis ton logement : louer ou acheter selon tes moyens, avec l'avis de Sophie, ta cousine.
- **Un écran clair** : ton argent toujours visible en haut, et cinq onglets (Profil, Portefeuille, Immobilier avec dossier de crédit, Carrière ou Ma boîte, Patrimoine).
- **Ta boîte** : salarié·e ou entrepreneur·e dans l'un des cinq domaines (logiciel, e-commerce, restauration, conseil, artisanat et BTP). Croissance selon la place qui reste sur ton marché, budget commercial, prix, embauches, ouvertures, levée de fonds, dividendes, valorisation calculée, revente.
- **Un budget réel** : loyer ou crédit, voiture, enfants, imprévus. Et de quoi se faire du bien : sorties, vacances, cadeaux.
- **Des présidentielles tous les cinq ans**, avec des candidats fictifs dont les programmes changent la flat tax, le plafond du PEA, le Livret A, l'âge de la retraite et la réaction des marchés.
- **Des vagues d'innovation** (IA, fusion, robotique, longévité…) qui naissent en rumeur, lancent leur fonds, gonflent en bulle ou échouent.
- **La vraie fiscalité française** : Livret A, compte-titres, **PEA** (5 ans), **assurance-vie** (8 ans), flat tax, prélèvements sociaux, plus-values immobilières avec abattements.
- **ETF Monde** avec effet euro/dollar, Tracker Paris 40, six actions fictives, or, OAT, jetons numériques et produits douteux.
- **Immobilier dans les cinq villes** : studio, T2, maison, bureaux, résidence principale, location nue ou meublée, SCPI, crédit avec taux d'effort et PTZ, vacance locative, DPE, renégociation.
- **6 objectifs de vie**, **4 conseillers** dont la fiabilité est suivie, fiches analyste, licenciement en crise, retraite, indépendance financière, **16 succès**, épilogue avec tes meilleurs et pires coups.

## Développement

La version 4.0 tient dans un seul fichier : [`src/la-corbeille.html`](src/la-corbeille.html), sans framework ni dépendance. La Saison 4 vit dans [`saison4/`](saison4/) (brief : [`saison4/CLAUDE.md`](saison4/CLAUDE.md) ; commandes `npm run build:s4`, `test:s4`, `balance:s4`, `e2e:s4`).

```bash
npm run build                 # génère index.html (GitHub Pages) depuis la source
npm test                      # tests rapides : monde réaliste, onglets, création du profil, immobilier, invariants, identité de caisse au centime, sauvegarde
npm run balance               # rapport d'équilibrage
npm run monde -- --seed=42    # raconte un monde généré, année par année
npm run e2e                   # partie complète dans Chromium (nécessite Playwright)
```

Le brief complet du projet (règles chiffrées, architecture, invariants, feuille de route) est dans [`CLAUDE.md`](CLAUDE.md). L'audit de la version 3.13 est archivé dans [`docs/AUDIT_3.13.md`](docs/AUDIT_3.13.md). Le jeu est développé avec Claude et Claude Code.

## Licence

Tous droits réservés, sauf mention contraire.
