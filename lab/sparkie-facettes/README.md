# Les facettes de Sparkie — démo autonome

Ouvrir `index.html` dans un navigateur. Pour la servir localement depuis la racine du dépôt :

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory lab/sparkie-facettes
```

- [Démo](index.html) — choisir une facette et ouvrir son volet. Sparkie bleu accueille, Le Phare garde l’idée directrice, Le Guide compare deux approches, La Pousse prépare le plan et La Flammèche explique un outil sur demande.
- [Comparaison des icônes](icone.html) — pont simple, pont-tuteur et variante monochrome en 16, 24 et 32 px, sur fonds clair et sombre. Le bouton de l’en-tête de la démo permet aussi de comparer les variantes lumineuses.
- [Inventaire des animations utiles](../../docs/SPARKIE-ANIMATIONS.md) — déclencheurs, états et limites avant implémentation.

HTML, CSS, JavaScript et images WebP locales. Les images de recherche visuelle sont des créations générées pour cette maquette. La démo fonctionne avec les ressources de ce dossier. Les réponses et l’état de la démo restent dans la page jusqu’à son rechargement. Les raccordements au Bridge, à un fournisseur de chat et à Git sont hors de ce prototype.

Le pont-tuteur représente l’infrastructure de l’idée dans la frise. Une version illustrée peut s’élargir à mesure que l’utilisateur confirme les appuis de son idée. Voir le déclencheur proposé dans l’inventaire.

L’onglet **Cheminement** montre les trois repères du projet. Dans **La Pousse**, déplier **Jalons et environnement de travail** pour essayer le cas de sauvegarde. Ces renseignements sont des déclarations de recette et restent dans la page.

Le bouton **Visite guidée** présente Sparkie, la frise, la carte et un exemple de travée ébréchée. Les boutons d’information réouvrent chaque bulle indépendamment.
