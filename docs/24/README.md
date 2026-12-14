# Trois univers · recette 0.2.3

[Extension Firefox temporaire](Bridge-0.2.3-659148a.zip) · [SHA-256](Bridge-0.2.3-659148a.zip.sha256) · [HTML tactile autonome](Univers.html) · [Journal](../../journal/2026-12-14-univers.md)

Source 659148a dans prologue/. Décompresser le ZIP puis charger manifest.json depuis about:debugging#/runtime/this-firefox. Utiliser un profil temporaire. Le HTML autonome s’ouvre dans un navigateur et ne fournit pas de panneau natif.

Vérifier le cycle via l’arche, le choix direct, la lecture progressive par zone et les traductions en Aventurier et la reprise après confirmation. La fermeture perd les aperçus non confirmés. La conservation dépend du stockage local disponible.

[Courant](0.png) · [Aventurier](1.png) · [Technique](2.png). Captures du panneau seul sous Firefox Linux en mode court et langage courant.

Depuis la racine, avec Playwright Python et ses navigateurs, lancer python tests/univers24.py puis python tests/mobile24.py docs/24/Univers.html (Chromium système). Vérifications des trois univers à 320, 400, 760 px et de cinq formats tactiles simulés. Pour le test natif sur profil jetable, démarrer geckodriver avec MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 puis lancer python tests/firefox24.py --firefox /chemin/firefox --archive docs/24/Bridge-0.2.3-659148a.zip.

Pour la version 0.2.3, survoler une zone ou lui donner le focus pour obtenir une aide. Cliquer sur le texte ou les runes pour ouvrir puis refermer indépendamment les deux zones. Les traductions sont écrites pour ces deux inscriptions uniquement. Sélectionner Courant pour en savoir plus. Aucun réglage global de détail ou de langage au démarrage.

[Télécharger la démo des esprits](Esprits.html) et l’ouvrir dans un navigateur. Les trois boutons rejouent les apparitions hors de l’extension. Les animations respectent la réduction des mouvements du système.

Dans Aventurier, observer le rocher droit à 13 s, deux yeux dans les feuilles à 45 s, le reflet à 3 min et le papillon à 5 min. Une entrée dans une cachette peut aussi déclencher une apparition (1/6). Survoler l’eau puis sortir pour voir le halo se dissiper, avec un saut possible (1/6). Le test python tests/scene24.py contrôle ces états avec une horloge simulée.

[Simulation intégrée](Simulation.html) avec trois boutons de recette en Aventurier. Télécharger puis ouvrir le fichier dans le navigateur.
Appuyer deux fois sur Poisson pour essayer les deux sens, en laissant le premier saut se terminer.
