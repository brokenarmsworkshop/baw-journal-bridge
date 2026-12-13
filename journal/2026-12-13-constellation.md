# BJB UX · #19 · Constellation locale · 13 décembre 2026

Base de recette de la PR #18, 8485528 (code 3580133). Clone neuf, 35 branches distantes hors alias HEAD. Aucun accès aux brouillons non poussés du poste précédent. main ca8ba5e diverge de cette base (18 commits propres à main et 41 au candidat). Aucune fusion, modification du manifest, permission ou intégration au parcours. L’archive 0.6.23 du 12 décembre reste indépendante, SHA-256 vérifié.

## Recette
Extraire le ZIP puis ouvrir lab/constellation/index.html. Si les fichiers locaux sont bloqués, lancer depuis la racine extraite `python -m http.server 8139 --bind 127.0.0.1 --directory lab/constellation` et ouvrir http://127.0.0.1:8139/. Aucun compte. Exemple fictif réinitialisé à chaque ouverture.

1. Sélectionner un rond vert (acquis), puis le losange ambre (en cours). Comparer les fiches Sparkie et la liste datée.
2. Découvrir la piste. L’étoile violette sur lien pointillé reste une suggestion. Revenir au bac, zoomer puis recentrer.
3. Recharger, décocher les étoiles et recommencer au clavier. Vérifier également la préférence de réduction des mouvements.
4. Captures Chromium [avant](../docs/recette-19/avant.png), [après](../docs/recette-19/apres-940.png), [320 px](../docs/recette-19/apres-320.png).

## Choix et limites

[Arbitrage #19](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/19) · [Cytoscape.js](https://js.cytoscape.org/) 3.33.1 MIT, distribution npm locale et licence incluse. Modèle séparé dans graph.js. Positions fixes pour conserver les repères, zoom et déplacement natifs. Douze étoiles Web Animations, 740 ms, aucun son ni boucle, nettoyage à la fin, au changement de vue ou de visibilité. Effet original, sans portage Inspira. Les deux bibliothèques antérieures ne sont pas nommées dans les traces retrouvées.

Références du ticket, sans essai comparatif certifié ni ajout de dépendances :
- [Markmap](https://markmap.js.org/) pour une arborescence Markdown, [Mind Elixir](https://github.com/SSShooter/mind-elixir-core) pour l’édition de cartes, [D3](https://d3js.org/) pour un rendu sur mesure. Le prototype privilégie les liens et la navigation de Cytoscape.
- [Motion](https://motion.dev/docs/animate), [tsParticles](https://particles.js.org/), [Inspira UI](https://inspira-ui.com/docs/en/components), [Dockview](https://dockview.dev/docs/) restent des références. Le dernier arbitrage limite la tranche au graphe et à une découverte.

185/185 tests Node, build-bjb --check réussi. Playwright Chromium 156 sous Linux sur serveur local, 940 et 320 px, clic, clavier, sélection unique, retour, rechargement, étoiles et mouvement réduit. Rejouer avec CHROMIUM=/usr/bin/chromium python tests/constellation.py http://127.0.0.1:8139/ depuis le dépôt avec le serveur actif. Le premier rendu imbriquait les nœuds (champ parent réservé) et le changement de hauteur annulait les étoiles. Correction par lien explicite et hauteur stable. Chromium refuse file: sur ce poste. Firefox 153 automatisé bloqué après lancement, à qualifier. Pas de mesure CPU ni de validation esthétique humaine. Recette Philippe et décision A00 avant intégration.

## Complément du 13 décembre · blocage Firefox levé pour le laboratoire

Le premier constat de blocage ci-dessus est désormais dépassé. Même machine Linux, même Firefox 153.0 Playwright 1.62.0, même sonde et même prototype local. En exécution restreinte, lancement à 0,89 s, navigateur disponible à 1,98 s et contexte créé à 2,13 s. La création du premier onglet reste bloquée jusqu’à la limite externe de 32 s, avant toute navigation. Firefox 135 reproduit ce symptôme. Des erreurs de création d’espace de noms et des processus enfants arrêtés sont observés. La restriction système précise reste indéterminée.

Exécution autorisée hors du confinement de la commande, sans modifier la sécurité de Firefox ni le code du Bridge. Onglet vide à 2,61 s, titre de la carte à 3,47 s et explication de la piste après clic à 3,80 s. Le délai de lancement Playwright seul ne couvre pas la création de page. Prévoir une limite sur la commande entière.

Archive Constellation-f1ecf26.zip du commit 13a6205, SHA-256 e43f2ad5481cffaf71adb6816680c5b74167a44ae4c4713a737962cd0c0c6da5. Test embarqué exécuté depuis la racine extraite, en fichier local, sans serveur. Avec Playwright Python et son Firefox installés, CHROMIUM non défini et dossier utilisateur accessible en écriture, lancer sous Linux `timeout -k 3 60 python -u tests/constellation.py` dans un environnement autorisant les processus enfants du navigateur.

Résultat en 10,39 s, code 0. Trois scénarios réussis à 940 px, 320 px et 320 px avec mouvement réduit. Clic sur le graphe, clavier, focus, sélection unique, présence puis retrait des étoiles, absence en mouvement réduit, retour et rechargement. Captures [avant](../docs/recette-19/firefox/avant.png), [après](../docs/recette-19/firefox/apres-940.png) et [320 px avec mouvement réduit](../docs/recette-19/firefox/apres-320.png). Périmètre limité à la constellation autonome. La validation esthétique et toute intégration restent soumises à A00.
