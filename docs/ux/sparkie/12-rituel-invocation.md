# Rituel d'invocation — apparition d'une composante

Statut : cible UX, à intégrer sur le socle P0 qualifié. Un seul Sparkie logique, une pluralité de fragments visuels.

## Scènes et causalité
1. Besoin exprimé ou demande d'ouverture explicite : déterminer le composant disponible et son ancrage.
2. Condensation : Sparkie apparaît depuis le pont, une touche ou un élément imprégné.
3. Fragmentation : cinq à huit petits sparks (nombre illustratif), chacun issu du même personnage, dessinent une orbite autour de la future surface.
4. Cercle : les fragments tracent un cercle ou des arcs adaptés au rectangle disponible, sans recouvrir une saisie.
5. Esquisse : tracer le contour, le titre, la poignée et les lignes de structure en lumière. Le contour suit les dimensions réelles du composant.
6. Matérialisation : révéler le vrai composant à partir de son état canonique ; fond, texte et contrôles deviennent lisibles.
7. Réunification : les fragments se rejoignent, Sparkie se fond dans l'onglet ou s'évapore. Lueur résiduelle facultative.

Une commande fonctionnelle unique est exécutée une seule fois après contrôle des préconditions ; l'animation n'est ni autorisation ni source de vérité. Les éléments deviennent utilisables immédiatement si l'utilisateur interrompt l'effet. Ne pas différer l'accès pour finir une chorégraphie. En cas d'échec, dissiper le cercle et présenter l'erreur réelle, sans étincelles de succès.

## Variantes
Grande invocation : nouveauté structurante, 900–1400 ms indicatifs. Moyenne : arcs et esquisse courte, 450–750 ms. Micro : quelques étincelles, 100–250 ms. Mode direct : 0 ms. Les durées et quantités sont des hypothèses à tester, pas des seuils imposés.

Sans consentement comportemental, utiliser le choix explicite d'intensité ou un scénario de démonstration temporaire ; ne pas déduire une première utilisation d'un historique caché. Une adaptation à la fréquence/récence exige un accord distinct. Aucun déblocage de fonctionnalité par répétition.

## Recette
- Une seule instance canonique et un seul identifiant par composant, y compris clics rapides.
- Contour aligné sur la surface réelle, adaptation à la largeur, annulation au changement de contexte.
- Aucun masque de saisie ni interception de clics par les particules.
- Accès clavier, mode réduit et sans animation, interruption et récupération.
- Fragments décoratifs exclus de l'arbre d'accessibilité ; annonce textuelle du résultat réel.
- Aucun agent supplémentaire, accès fournisseur ou collecte implicite.
- Réapparition depuis le point imprégné à la demande ; explication facultative du mécanisme.
