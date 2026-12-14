# Qualification de la maquette complémentaire — 14 décembre 2026

Le dossier maître P0 V2 complète le paquet initial de 79 fichiers sans remplacer le candidat applicatif de référence. Les 14 documents de cette branche au commit 383e5cfbb8dc6111a12b457a42d3a051333bd6a4 ont été copiés et vérifiés à l'identique contre leurs blobs Git.

## Livrable hors dépôt
- BAW_Bridge_P0_Dossier_Complet_Codex_V2.zip — 103 fichiers, 23 489 390 octets.
- SHA-256 : 3364040a6d9b6a1f18bde9f7673e2f691e3836d24a277bbc8d1658d6d9b857cf.
- 102 fichiers du manifeste contrôlés, aucune erreur ; intégrité ZIP vérifiée.
- Source éditable complement/sparkie.html, SHA-256 89cb9fe04d2bce52b85aeb1239c0129e7f4d6c7211b98343a8afb449c0af7b80.
- HTML autonome complement/sparkie-autonome.html (images incorporées), quatre captures, test Playwright et résultat.

Le ZIP et les sources de la nouvelle maquette ne sont pas encore déposés dans Git : transfert depuis le conteneur indisponible (résolution DNS échouée). Ne pas prétendre que le lien de téléchargement de l'archive existe dans le dépôt. Codex peut recevoir le ZIP joint par Philippe et vérifier son empreinte avant versement documentaire.

## Vérifications réalisées

Chromium headless / Playwright, chargement HTML par set_content (navigation file: bloquée par la politique du navigateur de test) :
- refus initial et absence de compteur d'usage sans accord ;
- quatre états du volet, ouverture de fiche distincte et retour ;
- saisie conservée ;
- adaptation simulée opt-in et effacement au retrait ;
- démonstration des quatre gestes sur le même volet, restauration de l'état initial et absence de modification des compteurs ;
- interruption simulée manuellement ;
- accès direct sans animation, explication demandée ;
- largeur 320 px sans débordement horizontal ;
- aucune erreur JavaScript ni requête HTTP observée lors du scénario.

## Limites

Atelier distinct relié au prototype P0, non refonte exhaustive de celui-ci. Les animations natives Firefox, la propagation d'énergie à travers le pont, les transformations entre facettes et la synchronisation fine du geste et de la bordure restent à qualifier. Les compteurs de démonstration ne persistent pas. Pas de vrai traitement de cookies tiers, ni permission fournisseur. Pas de conclusion juridique. Les seuils de familiarité et les durées sont des hypothèses de mise en scène.

P0 (#20), notamment le défaut d'association réelle, reste prioritaire. Aucune modification de l'extension et aucune fusion sans arbitrage A00.
