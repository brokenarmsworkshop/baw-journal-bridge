# Carte de reprise du parcours

Le journal accepte une preuve référencée et un prochain geste, tous deux facultatifs. La carte relie les champs saisis à leur décision. Le fichier Markdown les conserve au réimport. Les anciens fichiers restent lisibles et les notes sans champs supplémentaires restent visibles. Le point de reprise privilégie le dernier prochain geste associé à une décision encore validée. La preuve reste une référence déclarée par la personne.

Cytoscape.js 3.35.1 (MIT) est fourni localement. La carte s’ouvre depuis le panneau Firefox et offre une liste de navigation en plus du graphe. Ce lot reprend l’organisation fonctionnelle du cas d’étude avec un parcours synthétique.

Vérifications : 186 tests Node et Firefox 140 hors ligne. Le scénario crée une décision, sa référence et son geste, exporte le parcours, le réimporte puis retrouve les deux éléments dans la carte.

Depuis un prochain geste lié à une décision validée, la carte prépare une consigne à relire et à copier. Elle reprend l’idée, la décision, la référence déclarée lorsqu’elle existe et l’action choisie. Une décision retirée reste visible dans la carte et sa consigne de reprise devient indisponible.

Vérification de la consigne : 187 tests Node. Firefox 140 hors ligne avec le ZIP du commit `296c6a438ac0` : après réimport, ouverture du prochain geste, relecture du texte avec sa référence et confirmation de copie. Ouverture du ZIP et SHA-256 contrôlés.

Deux dispositions sont proposées sur les mêmes données. La vue en branches réduit la hauteur du graphe et utilise des liens courbes. La vue circulaire place l’idée au centre, les branches sur un anneau et leurs preuves ou gestes sur l’anneau suivant, dans le même secteur. Firefox 140 hors ligne confirme le basculement des vues et la conservation de la sélection après réimport.

La disposition en branches suit désormais trois colonnes, avec l’idée à gauche, les décisions et autres branches au milieu, puis les preuves et gestes à droite. En circulaire, les enfants d’une décision entourent l’axe de leur branche sur le second anneau. La barre de commandes se répartit sur une ligne si la largeur le permet. Vérifié par 188 tests Node et par le basculement des vues dans Firefox 140 hors ligne. Captures sur un parcours court.

La fiche de reprise est maintenant à côté du graphe sur grand écran et au-dessus sur écran étroit. Elle réunit le geste, la décision et la preuve disponible. Les décisions affichent un extrait de leur texte sur le graphe. Les autres repères restent accessibles dans une liste repliable. Firefox 140 hors ligne a confirmé la disposition aux deux largeurs et la copie après réimport. Les 188 tests Node passent.

Après revue du rendu, la carte revient à une seule disposition en arbre de haut en bas, avec des traits droits. La fiche de reprise reste à côté du graphe sur grand écran et au-dessus sur écran étroit. Firefox 140 hors ligne a confirmé la disposition et la copie après réimport. Les 187 tests restants passent.

## Direction retenue et point de pause

Une idée peut se ramifier avant d’avoir le moindre appui. Le prochain essai montrera une idée avec trois branches, dont une se divise, puis la même idée après l’ajout de deux appuis. Une piste peut reposer sur plusieurs appuis. Un appui apparaît quand un outil ou une ressource sert effectivement le projet.

| Niveau | Ce qu’on doit pouvoir retrouver |
|---|---|
| Frise | L’ordre des événements, des premiers essais aux appuis confirmés. |
| Vue d’ensemble | Les pistes et leurs dépendances. La vue technique garde les liens de la carte. La vue aventure les représente par une pousse ramifiée et des arches. |
| Détail | La décision, sa preuve référencée et le prochain geste. |

Les deux vues partageront les mêmes éléments et les mêmes relations. À la reprise, comparer les deux moments d’un même parcours et vérifier qu’un repère mène à la même fiche dans les deux vues. La frise, la pousse et les arches constituent une direction de conception à éprouver.

Point de pause : le candidat de référence est l’arbre à traits droits et sa fiche de reprise, au commit `cd424832f28c`. Son ZIP et sa somme de contrôle sont dans [downloads](../downloads/). Ce lot de capitalisation porte sur la documentation.
