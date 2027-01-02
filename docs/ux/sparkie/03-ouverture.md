# Icône Bridge et barre latérale

Statut : proposition de conception à intégrer après arbitrage. Aucun comportement applicatif livré par cette fiche.

## Intention
Sparkie rejoint l'icône, s'y fond, prend appui et pousse la barre latérale. Il ressort au bord du volet ouvert. L'icône native Firefox n'est pas une surface DOM librement animable.

## Comportement
Clic utilisateur → ouverture native si autorisée → chorégraphie dans la surface Bridge. Ne pas simuler une ouverture native qui n'a pas eu lieu. Repli, réouverture et accès clavier.

## Voix de Sparkie
« Hop… encore un petit effort ! »

## Critères d'acceptation
Aucune fausse reproduction de l'interface native ; vérifier le résultat de l'ouverture. Si indisponible, expliquer et proposer la commande Firefox.
