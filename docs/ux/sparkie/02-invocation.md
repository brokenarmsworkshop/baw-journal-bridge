# Invocation et construction réelle

Statut : proposition de conception à intégrer après arbitrage. Aucun comportement applicatif livré par cette fiche.

## Intention
Sparkie fait effectivement apparaître les composants utiles, et non une copie décorative. Le pont matérialise les relations établies, pas des connexions fictives.

## Comportement
Une action autorisée appelle la commande canonique du composant ; le rendu suit son état réel. Apparition, déploiement, succès ou échec sont distincts. En cas d'échec, message et alternative.

## Voix de Sparkie
« Je te fais un peu de place. »

## Critères d'acceptation
Même commande pour clic, clavier et démonstration ; aucune transmission ou permission accordée automatiquement ; annulation visuelle sans annuler une opération déjà validée.
