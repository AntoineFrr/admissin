# INP Atlas — état des livrables

Mis à jour le 20 décembre 2026. Cette checklist sépare ce qui est effectivement livré de ce qui nécessite des pièces ou vérifications supplémentaires.

## Fait et contrôlable

- [x] Dashboard descriptif, filtres promotion/école/CPP/approximations, tendances avec 2021 manquant affiché, distributions écoles, comparaison CPP.
- [x] Couverture et audit ligne par ligne disponibles dans le module qualité existant.
- [x] Export CSV d'agrégats.
- [x] Jeu intégré à 1 597 lignes et schéma d'enregistrements à liste blanche (`npm run audit:data`). Aucun champ de contact/nom dans le schéma embarqué.
- [x] Comparaison exploratoire linéaire, quadratique, Theil–Sen robuste, isotone décroissante et LOESS par validation en cinq blocs, avec MAE/RMSE de rang hors pli.
- [x] Analyse locale de l'écart de rang autour d'un gain de 0,10 point et simulateur personnel historique avec repères P10–P90.
- [x] Registre initial de sources officielles en `docs/sources.md` et `public/sources.md`.
- [x] Build production TypeScript/Vite validé.

## Partiel / à interpréter avec prudence

- Les validations croisées sont exploratoires et déterministes, non imbriquées; ce n'est pas une étude de prédiction calibrée. Pas de bootstrap d'incertitude, ni de métriques pour tous les gains de moyenne demandés.
- Les valeurs marginales sont conditionnelles aux paires observées et à un voisinage de ±0,25; elles ne sont ni causales ni garanties.
- Le dataset a été fourni pré-normalisé dans `src/data.ts`; le classeur source n'était pas joint. L'audit ne prouve donc pas l'exactitude contre le fichier brut.
- La pièce jointe PDF contient des colonnes personnelles. Elle n'a pas été recopiée dans le dépôt; les enregistrements embarqués n'incluent que les champs analytiques autorisés. La suppression/anonymisation en amont du document original ne peut pas être certifiée par simple test du schéma.
- La recherche documentaire n'a pu établir qu'un petit nombre de faits de mobilité Grenoble INP, consignés et datés dans le registre. Aucun catalogue complet de partenaires, salaire, insertion, coûts, règles de passerelles ou fiche exhaustive par école n'est prétendu.

## Non livré

- Comparateur de quatre écoles doté d'indicateurs complets par filière; les filières détaillées ne sont pas encodées dans le schéma courant.
- Analyse de flux/Sankey et normalisation sur effectifs officiels par CPP.
- Représentativité des répondants moyenne contre rang, estimation du biais de non-réponse.
- Orientation multicritère complète, favoris/voeux/export PDF, opportunités métiers et parcours détaillés.
- Sourcing officiel exhaustif et à jour pour chaque école, filière, double diplôme, mobilité, insertion et passerelle.
- Application autonome HTML et rapport PDF généré.

## Dépendances pour finir correctement

1. Classeur Excel source avec cellules/blocs originaux et dictionnaire de variables, plus ancienne version de l'application pour la comparaison demandée.
2. Documentation officielle ou permission de recherche étendue par école (programmes, règlements, coûts, mobilités, insertion).
3. Validation par un responsable des affectations des règles de nettoyage, des rangs et des valeurs reconstituées, avant usage décisionnel.
