# L’aqueduc et la visite des dépendances

14 décembre 2026 · Étude graphique pour A00 · Aucune fonction ajoutée à l’extension.

[Lire les huit fiches en PDF](Aqueduc.pdf) · [Identité de l’arche](../arche/README.md) · [Comportement et transparence, état consulté](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/383e5cfbb8dc6111a12b457a42d3a051333bd6a4/docs/ux/sparkie)

## Lecture des fiches

| Fiche | Ce que l’on doit comprendre |
|---|---|
| [01 • Aqueduc](01.png) | Des arches successives sur plusieurs étages relient les ressources. Les piles partagées révèlent des dépendances communes. |
| [02 • Acteurs](02.png) | Humains et agents circulent sur le pont. La plante représente le projet, depuis l’idée jusqu’aux livrables et aux graines de projets futurs. |
| [03 • Flux](03.png) | Les commandes, requêtes et retours empruntent temporairement les chemins disponibles. L’influx est une métaphore visuelle. |
| [04 • Choix](04.png) | Sparkie se diffuse dans les branches. Le focus révèle une possibilité et ses implications. La décision appartient à la personne. |
| [05 • Dépendances](05.png) | Partir du résultat, rejoindre le service, explorer ses prérequis, expliquer les limites de visibilité. |
| [06 • Impact](06.png) | Inverser le parcours pour identifier les projets potentiellement touchés. Une simulation reste sans effet sur les ressources. |
| [07 • Satellites](07.png) | Le noyau conserve son identité et chaque famille indique son effectif visible. |
| [08 • Éventail](08.png) | Sparkie révèle les quatre agents sans masquer les autres familles. |

Les SVG numérotés sont éditables. Les schémas sont originaux. Le feu follet est un repère schématique. L’arche V0.1.5 reste l’icône du produit.

## Modèle proposé pour les autres équipes

Une seule représentation des liens alimente la carte mentale, l’aqueduc et la visite guidée. Distinguer quatre objets.

- **Ressource persistante** — identifiant stable, famille, nom affichable, périmètre d’accès et état connu. Une ressource peut servir plusieurs projets.
- **Relation** — origine, destination, verbe orienté, rôle obligatoire ou facultatif, source de la preuve et date de vérification. « Dépend de » se lit du résultat vers son prérequis. « Est utilisé par » parcourt le même lien à rebours.
- **Événement observé** — identifiant de l’opération, étape, sens, état et heure si disponibles. Séparer demande, attente, retour, échec et résultat confirmé. Un délai dépassé ne prouve pas une panne. Une zone externe invisible reste inconnue.
- **Explication temporaire** — cible, chemin, branche en cours, point de retour et mode de présentation. Une visite ne lance aucune requête métier. Une projection ne modifie aucun lien. Ne pas déduire une transmission de données d’une dépendance.

Exemple de recherche documentaire augmentée (RAG) : la synthèse dépend de la recherche. Celle-ci dépend de l’index et de l’accès au dossier. L’index renvoie aux fiches sources. Sur un cycle, signaler le retour à une ressource déjà visitée et proposer un autre embranchement. Une ressource partagée apparaît une seule fois dans la liste des impacts, avec les chemins qui y mènent. Filtrer selon les droits avant tout affichage.

## Règles d’imprégnation à coordonner

Un seul Sparkie visible, plusieurs traces possibles. Il atténue le décor, rejoint la cible, explique une relation puis laisse une trace réversible. L’utilisateur peut suspendre, demander un détail, changer de branche, revenir, rejouer ou quitter. À la sortie, restaurer le focus, le brouillon et le niveau de déploiement. Si la cible disparaît, arrêter le geste et expliquer le changement.

Les couleurs des branches sont locales au choix et doublées de lettres. Elles ne classent pas les options. Les fils logiciels de fond restent stables. Les impulsions directionnelles signalent un flux observé ou un exemple explicitement annoncé. Réserver les étincelles de réussite à une confirmation. Les pointillés indiquent une possibilité ou une incertitude avec libellé. L’épaisseur utilisée pour distinguer support et flux sur la fiche 03 est illustrative. A00 doit encore fixer la nomenclature des couleurs et épaisseurs.

## Recette proposée

1. Désactiver les animations. Vérifier que la liste textuelle restitue les mêmes acteurs, étapes, alternatives et inconnues au clavier. L’aide reste indépendante des effets.
2. Survoler puis quitter une branche. Aucune commande, transmission ni décision ne doit être produite.
3. Demander la provenance d’une synthèse avec un accès inconnu. Vérifier que Sparkie s’arrête à la limite observable et ne prétend pas avoir lu les documents.
4. Simuler le retrait d’une fiche utilisée par deux projets. Vérifier les dépendances partagées, les alternatives et l’absence de suppression.
5. Sans historique autorisé et disponible, proposer la structure connue ou une démo fictive. Ne pas rejouer une activité inventée. Ne pas enregistrer les habitudes par défaut.

**Arbitrage A00** — valider les matières et les codes graphiques, les seuils de détail et le moment de présentation des choix de confidentialité par rapport à S01. Les fiches 08 à 11 du chantier comportement prévoient des réglages indépendants, des choix explicites et une animation annulable. Ce document laisse leur mise en œuvre à ce chantier.

## Regroupement orbital

Placer les acteurs au lieu de leur intervention. Distinguer une proximité à l’écran, réversible au zoom, d’un collectif fonctionnel durable. Compter une fois chaque identifiant visible par famille. Ne pas additionner acteurs, équipements et branches en un effectif humain. Le nombre de membres ne signale aucune activité en cours.

Repères fixes au repos. Survol ou focus pour éclairer, clic ou Entrée pour ouvrir, Échap pour revenir. Prévoir une liste équivalente sans animation. Les quatre métiers illustrés sont fictifs. L’éventail reprend le principe de spiderfy de [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster), sans adoption de bibliothèque à ce stade.
