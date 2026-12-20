# INP Atlas — socle UX

Installer Node 22 et exécuter `npm ci`, puis `npm run dev`. Pour la production : `npm run build` puis `npm start`. Le tableau de bord est prérendu ; il ne nécessite ni clé ni base. Le connecteur Drizzle fourni est optionnel et attend DATABASE_URL si utilisé. Le ZIP ne contient ni secrets ni copie de lui-même. Pour réactiver le téléchargement en local, placer le ZIP dans public/inp-atlas.zip.

## Parcours
- Choisir une promotion. Filtres agit sur les statistiques ; le simulateur et le calcul des gains conservent toute la promotion pour préserver le sens du rang.
- Cliquer sur un point du nuage pour ouvrir le simulateur. Dans Valeur d’un dixième, choisir un gain puis une moyenne de départ.
- Ctrl/Cmd + K : rechercher une vue ou une école. Échap ferme les dialogues. Le cœur ajoute un favori local. Exporter propose les agrégats CSV et l’impression en PDF.

## Reprise par un agent
- `src/app/page.tsx` : entrée serveur. `data.ts` : contrat Row, génération déterministe, catalogue illustratif et statistiques. `atlas.tsx` : shell, état et parcours. `charts.tsx` : visualisations. `globals.css` : thème et responsive.
- Ne pas livrer la démo comme outil de décision. Ne pas remplacer directement demo() par des lignes personnelles : toutes les lignes passées au composant client sont publiques. Avant les données réelles, construire une ingestion privée avec identifiants stables école/filière, dictionnaire d’alias, traçabilité par feuille, contrôles des rangs, champs manquants et effectifs officiels. Retirer les identifiants avant stockage. Exposer uniquement des agrégats protégés et tenir compte des risques par différence entre filtres. Ne pas recalculer les rangs nationaux par tri d’une enquête partielle.
- Priorités suivantes : données et couverture vérifiées, validation hors échantillon et incertitudes, filières et sources documentées, puis orientation, mobilité, passerelles et budget. Le prototype n’inclut pas ces études. Les domaines et profils ne doivent pas être cités comme sources.
- Tester : changement de promotion, filtres vides, export, favoris après rechargement, clavier, contraste et largeurs 390/768/1024/1440. Vérifier la somme des effectifs, les quartiles interpolés et la monotonie des rangs. Ne retirer les mentions de démonstration qu’après validation de provenance.
