# Trois univers · recette 0.2.0

[Extension Firefox temporaire](Bridge-0.2.0-9272040.zip) · [SHA-256](Bridge-0.2.0-9272040.zip.sha256) · [HTML tactile autonome](Univers.html) · [Journal](../../journal/2026-12-14-univers.md)

Source 9272040 dans prologue/. Décompresser le ZIP puis charger manifest.json depuis about:debugging#/runtime/this-firefox. Utiliser un profil temporaire. Le HTML autonome s’ouvre dans un navigateur et ne fournit pas de panneau natif.

Vérifier le cycle via l’arche, le choix direct, les préférences indépendantes et la reprise après confirmation. La fermeture perd les aperçus non confirmés. La conservation dépend du stockage local disponible.

[Courant](0.png) · [Aventurier](1.png) · [Technique](2.png). Captures du panneau seul sous Firefox Linux en mode court et langage courant.

Depuis la racine, avec Playwright Python et ses navigateurs, lancer python tests/univers24.py puis python tests/mobile24.py docs/24/Univers.html (Chromium système). Vérifications des 18 combinaisons à 320, 400, 760 px et de cinq formats tactiles simulés. Pour le test natif sur profil jetable, démarrer geckodriver avec MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 puis lancer python tests/firefox24.py --firefox /chemin/firefox --archive docs/24/Bridge-0.2.0-9272040.zip.
