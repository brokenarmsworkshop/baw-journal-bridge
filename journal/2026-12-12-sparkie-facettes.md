# 2026-12-12 — Capitalisation de la démo des facettes de Sparkie

- **Base** — PR nº 12, commit `eb9dbd0859d0684a8bb35bd5d9bf03666d47c34e`. Versement sur une branche laboratoire dédiée.
- **Périmètre** — Maquette statique autonome, [comparaison d’icônes](../lab/sparkie-facettes/icone.html) et [inventaire des animations](../docs/SPARKIE-ANIMATIONS.md). L’intégration au panneau Firefox relève d’une étape ultérieure. Aucun changement de version.
- **Icône proposée** — Le pont-tuteur est retenu pour la démo après comparaison avec le pont simple. Une pousse s’appuie sur l’arche. La planche montre les silhouettes aux tailles 16, 24 et 32 px. L’aplat monochrome est une variante à examiner avec les fonds natifs de Firefox. Les variantes d’énergie restent dans la démo.
- **Décisions** — Un seul Sparkie, cinq facettes. Le compagnon bleu explique le Bridge et ses repères. La Flammèche transmet les mécanismes techniques à la demande. Le Phare garde l’idée, Le Guide aide à choisir comment l’accomplir, La Pousse prépare les moyens de travail. Cette dernière garde la silhouette filante du feu follet, avec une feuille dans la traîne et une liane lors de l’ouverture.
- **Preuves** — 180 tests Node du dépôt, syntaxe de la démo et parité des bundles réussis. Chromium en mode automatisé, dont vue mobile 375 px et mouvement réduit : images chargées et largeurs mesurées aux trois tailles, cinq traitements de logo, accueil, idée partagée, orientation, aide IA/Git à la demande et plan avec jalons. Comparaison aussi inspectée visuellement en 900 px. Un premier contrôle d’animation avait mesuré le volet pendant sa fermeture. La mesure a été reprise à volet replié avant de vérifier l’ouverture des cinq scènes.
- **Limites et suite** — Choix final de l’icône dans la barre Firefox à confirmer, son à écouter sur le poste, prototype hors extension. Priorité suivante après validation : prototyper le passage entre les facettes et les réactions liées aux événements listés, puis effectuer une recette Firefox dédiée.

## Cheminement et infrastructures autour de l’idée

Suite sur la même branche. Sparkie bleu devient l’icône d’ouverture du laboratoire. Le pont-tuteur se déploie dans la frise. La carte permet de revenir vers Le Phare, Le Guide ou La Pousse. Une déclaration explicite de sauvegarde sur un seul appareil pour un travail important produit un bout de pont ébréché. Le passage à une copie séparée déclarée ferme cette alerte. La démo ne vérifie pas les sauvegardes réelles.

Vérifié en Chromium : vue 375 px, carte et frise synchronisées, passage entre les volets, appui manquant, alerte de sauvegarde conditionnelle, disparition à la correction, vol des fragments et mode mouvement réduit. Icône comparée sur fonds clair et sombre. Aucun changement de l’extension ni de sa version.

La démo inclut une visite guidée de quatre bulles, chacune réouvrable à son ancrage. La dernière montre un exemple de travée ébréchée même avant la saisie des informations de sauvegarde. Testée au clavier, en 320 px et en mouvement réduit.
