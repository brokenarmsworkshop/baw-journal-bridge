# Carte de reprise du parcours

Le journal accepte une preuve référencée et un prochain geste, tous deux facultatifs. La carte relie les champs saisis à leur décision. Le fichier Markdown les conserve au réimport. Les anciens fichiers restent lisibles et les notes sans champs supplémentaires restent visibles. Le point de reprise privilégie le dernier prochain geste associé à une décision encore validée. La preuve reste une référence déclarée par la personne.

Cytoscape.js 3.35.1 (MIT) est fourni localement. La carte s’ouvre depuis le panneau Firefox et offre une liste de navigation en plus du graphe. Ce lot reprend l’organisation fonctionnelle du cas d’étude avec un parcours synthétique.

Vérifications : 186 tests Node et Firefox 140 hors ligne. Le scénario crée une décision, sa référence et son geste, exporte le parcours, le réimporte puis retrouve les deux éléments dans la carte.

Depuis un prochain geste lié à une décision validée, la carte prépare une consigne à relire et à copier. Elle reprend l’idée, la décision, la référence déclarée lorsqu’elle existe et l’action choisie. Une décision retirée reste visible dans la carte et sa consigne de reprise devient indisponible.
