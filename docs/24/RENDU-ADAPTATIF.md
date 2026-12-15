# Sparkie · Une scène, plusieurs niveaux de rendu

Proposition pour la revue A00 du lot 01. [Décision de référence](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/24#issuecomment-7728984355) · [Contrat des effets](https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/c384753/docs/ux/sparkie/13-effets-et-architecture.md) · [Gestes](LOT-01.md).

## Ce que l’on dessine une seule fois

La commande appartient au panneau. Le choix d’univers et son résultat ne dépendent jamais de la fin d’une animation. La scène décrit la chronologie, les prises de main, le regard, les expressions, les points de contact et les intentions lumineuses. Elle référence les composants réels, par exemple le bord droit du logo ou le coin supérieur de la carte. Le rendu résout ces points au moment de dessiner. En cas de redimensionnement, recalculer la géométrie ou annuler proprement si la cible disparaît.

Conserver à tous les niveaux la silhouette, la couleur de référence, les contrastes utiles, le sens du mouvement, les instants de contact et le résultat. Pendant un effort, une seule valeur pilote l’opacité du corps et la taille des mains. Les yeux restent indépendants. Les particules rendent le transfert visible, leur absence ne doit jamais rendre le geste incompréhensible.

## Trois rendus et une politique de choix

| Élément | Sobre | Standard | Enrichi, à évaluer |
|---|---|---|---|
| Corps, mains, yeux | Poses SVG et trajectoires essentielles | Identiques | Identiques |
| Appel depuis le logo | Contour lumineux et onde SVG | Ajouter un halo et des points sur la bordure | Ajouter une réfraction locale de la surface graphique |
| Prise et extraction | Main fixe, tâtonnement, étirement | Ajouter des étincelles aux contacts et un sillage bref | Moduler la lumière selon la vitesse de sortie |
| Effort | Mains agrandies, flamme estompée | Ajouter le flux de matière vers les paumes | Enrichir les filaments et la profondeur |
| Balayage | Étoiles SVG nécessaires, paume ouverte et coin soulevé | Ajouter une poussière fine et quelques rebonds | Ajouter une lumière réfléchie sur le pli |
| Retour | Plongeon et éclat final | Ajouter la convergence du sillage | Onde déformante locale à la place de l’onde simple |

Chaque ligne définit une intention. Une onde enrichie remplace l’onde simple pour éviter un doublon. Le texte et les cibles interactives ne subissent aucune déformation. Le niveau Sobre conserve les accessoires qui donnent son sens au geste, comme le fil du tisserand ou les étoiles à balayer.

**Automatique** sélectionne le niveau soutenable dans la limite des moteurs qualifiés. Démarrer avec le socle disponible immédiatement. Observer brièvement le rendu réel pendant une scène demandée. Sans preuve suffisante, garder le niveau inférieur. Descendre immédiatement en cas de perte du contexte ou de surcharge confirmée. Ne remonter qu’entre deux scènes après une nouvelle qualification. Aucune classification matérielle permanente. Un choix explicite fixe un plafond et interdit la montée au-delà. Les quatre libellés de préférence restent à discuter, hors de l’accueil.

**Réduction des mouvements** prime sur toute préférence. Donner une pose stable ou le texte directement, sans secousse, zoom, pulsation ou attente. Le langage, le niveau de détail, les permissions et les trois univers sont indépendants du choix graphique.

## Contrat commun proposé

Une seule horloge transmet à chaque moteur le même instant relatif, les ancres calculées, la pose, l’effort, les effets actifs et un signal d’annulation. Le moteur restitue une couche visuelle sans modifier les données ni produire de commande. Pour chaque effet, choisir une seule implémentation disponible, avec une version native ou une omission explicite si purement décoratif.

| Repère de la rencontre | Point source | Rendu attendu |
|---|---|---|
| Appel | Contour du bouton interne | Signaler la provenance |
| Prise | Main et bord du logo | Marquer le premier contact |
| Dégagement | Centre de la flamme en mouvement | Accompagner la trajectoire |
| Retour | Intérieur de l’arche | Rétablir exactement l’icône choisie |

Exemple de panne pendant le dégagement à 60 %. Détruire le sillage Canvas, laisser la trajectoire SVG continuer à 60 %, rendre uniquement les effets natifs encore actifs. Ne rejouer ni l’appel ni la prise. La disparition des effets ne doit ni libérer le geste trop tôt ni réinitialiser la pause de 15 secondes du décor. Une interruption volontaire, la fermeture ou le masquage doivent arrêter horloges et particules.

## État réel et ordre de travail

1. **Acquis** · Rencontre.html combine SVG, CSS et WAAPI avec Canvas 2D et simplex-noise locaux. Le lien #natif coupe les particules Canvas. Les échecs de contexte et les ralentissements simulés sont testés. La mesure actuelle porte sur le temps JavaScript de dessin et ne mesure pas directement le GPU. Elle sait désactiver la couche pour la page, sans sélection adaptative complète.
2. **[Scène témoin](Comparaison.html)** · Servir ce répertoire en HTTP local. Les deux cadres chargent Rencontre.html. La flamme fournit le temps WAAPI de la prise puis du vol. Chaque fin de phase déclenche la suivante. Canvas lit ce temps et le module conserve ses paramètres décoratifs. Anime.js a été retiré. La planche pilote les poses sur 5,15 s. Les particules aléatoires dépendent des trames parcourues et ne sont pas reconstituées lors d’un saut. Le mouvement réduit désactive la lecture.
3. **Qualification native** · Comparer Sobre et Standard à pose et instant égaux. Tester les trois univers, mouvement réduit, préférences modifiées en cours de geste, redimensionnement, retour, erreurs et repos. Contrôler que les mains atteignent les mêmes cibles, que les commandes restent cliquables et que le panneau produit le même état. Mesurer temps de trame, mémoire et coût du paquet sur Firefox réel, sans réseau.
4. **Enrichi facultatif** · Seule une différence visuelle utile justifie un essai PixiJS Filters isolé. Vérifier licences transitives, CSP, fonctionnement hors ligne et sans accélération, libération des ressources et repli en cours de geste. Charger localement à la demande. Motion n’est utile que si la chorégraphie actuelle présente une limite identifiée. Aucun moteur supplémentaire requis pour le prologue.

Critère de réussite du lot témoin : remplacer l’implémentation d’un effet sans toucher au fichier de la scène, à son texte, à la chronologie ou à une commande du panneau.
