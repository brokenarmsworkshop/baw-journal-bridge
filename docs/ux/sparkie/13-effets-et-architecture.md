# Bibliothèque d'effets et contrat d'intégration

## Références candidates, non dépendances adoptées

- CSS, SVG, Web Animations API : socle natif ; tracé de contour (stroke-dasharray/dashoffset), orbites, fondu, transformation, déplacement et étincelles.
- [PixiJS Filters — ShockwaveFilter](https://filters.pixijs.download/main/docs/ShockwaveFilter.html) : déformation d'une surface rendue par PixiJS, amplitude, vitesse, longueur d'onde. Le filtre ne redimensionne pas directement le DOM. Couche graphique facultative, commande canonique séparée ; fallback SVG.
- [Inspira UI — Ripple](https://docs.inspira-ui.com/docs/en/components/backgrounds/ripple) : ondes concentriques ; référence visuelle, intégration à évaluer avec ses dépendances Vue/Motion.
- Motion : chorégraphies candidates ; Dockview : panneaux candidats ; Vue/Reka : composants candidats ; Leaflet/sidebar-v2 : inspiration de navigation. Reprendre le laboratoire lab/sparkie-facettes/style.css et demo.js avant d'introduire un framework.

Vérifier versions compatibles Firefox, licences et dépendances transitives, CSP extension, coût mémoire/GPU, taille du paquet, fonctionnement sans réseau et sans accélération graphique. Aucun CDN ni code distant. Ne pas substituer une bibliothèque à une commande métier.

## Contrat conceptuel
requestReveal(componentId, origin, context) -> résultat réel (ou erreur).
visualize(result, anchor, intensity, consentState) -> effet annulable.
Le rendu du composant dépend du résultat réel, jamais d'un timer graphique.
Une seule file d'effets ou annulation du précédent ; pas de boucle permanente, nettoyage animations et particules. Événements de succès distincts des propositions et erreurs. Référence ancrage via getBoundingClientRect au moment du rendu, coordonnées recalculées en cas de déplacement. Pas de mutation métier dans les callbacks d'animation.

## Séquencement
A : matérialisation locale et aide directe, SVG/CSS natifs. B : synchronisation poussée/jet/onde avec géométrie du volet. C : comparer PixiJS et fallback natif dans un laboratoire isolé si besoin démontré. D : intégration seulement après validation fonctionnelle et graphique. Le candidat P0 #22 reste prioritaire.
