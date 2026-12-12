# Les facettes de Sparkie — démo autonome

Ouvrir `index.html` dans un navigateur. Pour la servir localement depuis la racine du dépôt :

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory lab/sparkie-facettes
```

- [Démo](index.html) — choisir une facette et ouvrir son volet. Sparkie bleu accueille, Le Phare garde l’idée directrice, Le Guide compare deux approches, La Pousse prépare le plan et La Flammèche explique un outil sur demande.
- [Comparaison des icônes](icone.html) — pont simple, pont-tuteur et variante monochrome en 16, 24 et 32 px, sur fonds clair et sombre. Les variantes lumineuses sont conservées dans les sources du laboratoire.
- [Inventaire des animations utiles](../../docs/SPARKIE-ANIMATIONS.md) — déclencheurs, états et limites avant implémentation.

HTML, CSS, JavaScript et images WebP locales. Les images de recherche visuelle sont des créations générées pour cette maquette. La démo fonctionne avec les ressources de ce dossier. Les réponses et l’état de la démo restent dans la page jusqu’à son rechargement. Les raccordements au Bridge, à un fournisseur de chat et à Git sont hors de ce prototype.

Le pont-tuteur représente l’infrastructure de l’idée dans la frise. Une version illustrée peut s’élargir à mesure que l’utilisateur confirme les appuis de son idée. Voir le déclencheur proposé dans l’inventaire.

L’onglet **Cheminement** montre les trois repères du projet. Dans **La Pousse**, déplier **Jalons et environnement de travail** pour essayer le cas de sauvegarde. Ces renseignements sont des déclarations de recette et restent dans la page.

Le bouton **Visite guidée** présente Sparkie, la frise, la carte et un exemple de travée ébréchée. Les boutons d’information réouvrent chaque bulle indépendamment.

## Atelier d’écoute guidé

[Ouvrir l’atelier](audit.html). Les cinq essais couvrent le silence, les alertes importantes, le fond léger, les variations et le retour au calme. L’avis se consigne après chaque essai. La page conserve les étapes terminées lors d’un rechargement de la même session du navigateur. Le rapport distingue les observations techniques, l’avis et les essais passés. La durée d’écoute active exclut le temps avec le son coupé ou la page cachée.

Sans serveur d’audit, le rapport reste téléchargeable. Pour collecter les brouillons, démarrer à la place du serveur statique :

```sh
python3 lab/sparkie-facettes/audit_server.py --records /tmp/sparkie-audit
```

Le serveur n’accepte que les étapes et réponses prédéfinies. Le dossier des brouillons est hors des pages servies. Le serveur ne se connecte pas à Git. Seul un brouillon issu de la recette utilisateur doit servir de base à un rapport versé.

**Couper le son** s’applique à la musique et aux signaux. **Précédent** permet de revoir un avis sans rejouer les essais déjà faits. Modifier un rapport reçu crée un nouveau brouillon identifiable.

## Scènes en pistes Ogg

- [Dans le souffle du Bridge](recordings/README.md) contient la scène jouable, ses six pistes Ogg et leurs crédits. Servir ce répertoire de laboratoire par HTTP, par exemple avec `python3 -m http.server 3000 --directory lab/sparkie-facettes`, puis ouvrir `http://localhost:3000/recordings/`. Aucun compte ni service externe n’est requis pour l’écoute.
- [La graine prend corps](stems/README.md) archive la première scène scénarisée, le lecteur avec solo et le script de rendu General MIDI. Les pistes de cette première scène sont à générer localement.
