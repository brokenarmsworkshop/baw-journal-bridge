# Trois univers · recette 0.2.7

[Fiche technique du recueil autonome](INTEGRATION-RECUEIL.md) · [Exemple JSON](recette/exemple-L01.json) · Le recueil reste distinct du paquet Firefox 0.2.7.

[Extension Firefox temporaire](Bridge-0.2.7-08038a2.zip) · [SHA-256](Bridge-0.2.7-08038a2.zip.sha256) · [HTML tactile autonome](Univers.html) · [Journal](../../journal/2026-12-14-univers.md)

Source 08038a2 dans prologue/. Décompresser le ZIP puis charger manifest.json depuis about:debugging#/runtime/this-firefox. Utiliser un profil temporaire. Le HTML autonome s’ouvre dans un navigateur et ne fournit pas de panneau natif.

Vérifier le cycle via l’arche, le choix direct, la lecture progressive par zone et les traductions en Aventurier et la reprise après confirmation. La fermeture perd les aperçus non confirmés. La conservation dépend du stockage local disponible.

[Courant](0.png) · [Aventurier](1.png) · [Technique](2.png). Captures du panneau seul sous Firefox Linux en mode court et langage courant.

Depuis la racine, avec Playwright Python et ses navigateurs, lancer python tests/univers24.py puis python tests/mobile24.py docs/24/Univers.html (Chromium système). Vérifications des trois univers à 320, 400, 760 px et de cinq formats tactiles simulés. Pour le test natif sur profil jetable, démarrer geckodriver avec MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 puis lancer python tests/firefox24.py --firefox /chemin/firefox --archive docs/24/Bridge-0.2.7-08038a2.zip.

Pour la version 0.2.7, survoler une zone ou lui donner le focus pour obtenir une aide. Cliquer sur le texte ou les runes pour ouvrir puis refermer indépendamment les deux zones. Les traductions sont écrites pour ces deux inscriptions uniquement. Sélectionner Courant pour en savoir plus. Aucun réglage global de détail ou de langage au démarrage.


Dans Aventurier, observer le rocher droit à 13 s, deux yeux dans les feuilles à 45 s puis plus haut à 90 s, le reflet à 3 min et le papillon à 5 min puis le géant à 7 min. Une entrée dans une cachette peut aussi déclencher une apparition (1/6). Survoler l’eau puis sortir pour voir le halo se dissiper, avec un saut possible (1/6). Le test python tests/scene24.py contrôle ces états avec une horloge simulée.

[Simulation intégrée](Simulation.html) sans boutons de test. Repasser sur l’eau pendant un saut et vérifier que les deux ondulations se terminent avant une pause commune de 15 secondes. Contrôle automatisé depuis la racine avec python tests/retour24.py.
Les horaires sont indicatifs. Une apparition automatique attend que la précédente soit terminée depuis au moins 15 secondes. Les survols intermédiaires sont ignorés.
La [première rencontre](Rencontre.html) est un essai à part. Choisir Rejouer si une préférence existe déjà.
La simulation Rencontre.html comporte désormais une sortie du logo. Pour la revoir immédiatement, fermer la présentation puis choisir Rejouer. [Trois poses](gestes.png).

### Les trois sorties de Sparkie

Dans [Rencontre](Rencontre.html), laisser Sparkie terminer son entrée. La première main s’agrippe à l’arche. La seconde cherche le bord du logo. Après le bond, cliquer sur « Comment tu parles sans bouche ? ». Pour essayer la sortie suivante, utiliser Fermer puis Rejouer. Les trois prises se succèdent dans la même page, sans stockage du compteur.

1. Sparkie se tasse, vérifie si on le regarde et se redresse.
2. Il s’époussette et cache ses étoiles sous le coin gauche de la carte.
3. Il sort d’un seul élan.

La réduction des mouvements laisse la confidence accessible en texte. Les bruitages sont écrits et silencieux.

[Lot 01 · Répertoire et recette](LOT-01.md) · [Planche des douze gestes](Gestes.html) · [Rencontre](Rencontre.html)

Dans [Rencontre](Rencontre.html), cliquer sur l’arche pour changer d’univers ou maintenir trois secondes pour rappeler Sparkie. Relâcher pendant la progression annule le rappel. Rejouer reste disponible au clavier. [Essai SVG seul](Rencontre.html#natif) pour comparer les effets sans Canvas.

[Stratégie de rendu adaptatif](RENDU-ADAPTATIF.md) · Proposition à qualifier sur la sortie de l’arche.

[Première boucle locale](Rencontre.html) · [Recette](LOT-01.md). Ouvrir sans fragment pour la reprise. Le fragment #rencontre force la présentation.

[Recueil, tri des mots, avertissement et évaluation du vocabulaire](RECUEIL.md)
