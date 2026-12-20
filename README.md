# INP Atlas — analyse des affectations

Application React/TypeScript locale pour explorer les affectations anonymisées des promotions 2019–2026. Les calculs sont réalisés dans le navigateur et l’export CSV porte sur les agrégats affichés.

## Démarrer

```bash
npm ci
npm run dev -- --host 0.0.0.0
```

Contrôle production : `npm run build`. L’application statique se construit dans `dist/` (`npm run preview -- --host 0.0.0.0`).

## Contenu livré

- Filtres promotion, école, CPP, seuil d’effectif et sensibilité aux valeurs approximatives.
- Indicateurs descriptifs, tendances de couverture, distributions par école, comparaison des CPP, régression linéaire moyenne–rang, résidus et diagnostics de qualité.
- Export CSV agrégé.
- Données anonymisées embarquées dans `src/data.ts`; il n’y a pas de noms ni de coordonnées personnelles.

## Provenance, périmètre et limites

Le fichier de travail disponible dans cette session était un PDF nommé `Affectations Écoles_organized.pdf` (et non le classeur Excel ni l’ancienne version web mentionnés dans le cahier des charges). Les données actuellement intégrées sont le jeu normalisé décrit dans `src/data.ts`; elles comptent 1 597 lignes après nettoyage, couvrent 2019–2026 (la feuille 2021 est vide), et ne doivent pas être interprétées comme une extraction indépendante vérifiée contre le classeur source. Aucun renseignement documentaire externe n’a été ajouté.

Les rangs ne sont présents que pour 2023–2026. Les moyennes sont manquantes pour de nombreuses lignes, particulièrement en 2025–2026. Les lignes approximatives sont exclues du calcul principal et peuvent être incluses séparément pour l’analyse de sensibilité. Les résultats décrivent les affectations saisies, pas la sélectivité officielle, les chances d’admission, la qualité pédagogique, ni la représentativité de la promotion. Les valeurs d’écoles avec petits effectifs sont instables; le seuil d’affichage n’est pas une protection absolue contre la ré-identification. Ne pas chercher à ré-identifier les personnes.

Le modèle disponible est descriptif et linéaire; il ne constitue pas une comparaison validée de modèles prédictifs. Ne pas extrapoler hors du support observé ni présenter une moyenne comme une garantie de rang. La couverture varie selon années et variables, donc les évolutions temporelles peuvent refléter un biais de non-réponse autant qu’un changement réel.

## Actualiser les données

1. Partir du classeur original et préserver une copie source à accès contrôlé, hors du dépôt.
2. Extraire les feuilles/blocs, documenter toute fusion, correction, déduplication, approximation et exclusion dans un journal reproductible.
3. Supprimer toute donnée directement ou indirectement identifiante avant export; appliquer un seuil de publication et examiner le risque de groupes rares.
4. Mettre à jour `src/data.ts` avec les seules colonnes analytiques nécessaires et recalculer l’audit par promotion.
5. Comparer effectifs bruts, lignes finales, couverture et paires moyenne-rang; lancer `npm run build` et vérifier les vues et exports.

Aucune fiche école, passerelle, statistique d’insertion, salaire ou mobilité internationale n’est incluse faute de sources officielles vérifiées dans cette livraison. Il faudra joindre les URL exactes, dates de consultation et années de référence avant publication de telles informations.

## Outils d'analyse ajoutés

`npm run audit:data` vérifie le schéma autorisé des enregistrements, les nombres par année et les paires moyenne–rang. Dans l'application, le panneau « Comparer les formes de la relation » expose MAE/RMSE hors pli pour cinq méthodes exploratoires (linéaire, quadratique, robuste Theil–Sen, isotone décroissante, LOESS), ainsi qu'un tableau local autour de +0,10 point. Lire `docs/implementation-status.md` avant tout usage décisionnel : cette validation n'est pas une validation prédictive exhaustive.

Le registre documentaire partiel est dans `docs/sources.md` et disponible dans `public/sources.md`.
