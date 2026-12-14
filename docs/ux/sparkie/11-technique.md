# Contrat de comportement et recette

Statut : proposition de conception à intégrer après arbitrage. Aucun comportement applicatif livré par cette fiche.

## Intention
CSS/JS natifs, WAAPI et SVG d'abord. Motion, Dockview, Inspira UI, Vue/Reka et sidebar-v2 restent références candidates. Réutiliser le laboratoire existant après vérification des licences et dépendances locales.

## Comportement
Événements fonctionnels → orchestrateur → ancrage → animation annulable → rendu final. Animation indépendante du cœur et adaptateur fournisseur isolé. Pas de CDN. Réutiliser lab/sparkie-facettes/style.css et demo.js après revue.

## Voix de Sparkie
Pas de nouveau chantier exploratoire avant résolution du défaut d'association P0.

## Critères d'acceptation
Recette : refus total, retrait, mode sans animation, clavier, 320 px, changement de contexte, commande en échec, répétition, pause, reprise, aucun envoi automatique. Tests réels Firefox distincts du maquettage.
