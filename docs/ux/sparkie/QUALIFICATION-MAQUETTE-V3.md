# Maquette V3 — parcours intégré, 14 décembre 2026

Complément à la PR #23 et au dossier maître V2. Il ne modifie pas le candidat applicatif P0 ni le périmètre de l'issue #20.

## Livrable
- BAW_Bridge_P0_Dossier_Complet_Codex_V3.zip : 119 fichiers, 25 325 785 octets.
- SHA-256 : `6aa967da67f94aea1f190ad07ecede12b8e1249e011a098fd405e1bcb7fd7ccc`.
- 118 fichiers du manifeste vérifiés, aucune erreur ; test ZIP sans erreur.
- `parcours-v3/maquette-autonome.html`, SHA-256 `2272280fb45861a600ee36c17dcc62c8ef819dbe62db716d51cd8ff53a7bd617`.
- Sources éditables index.html, style.css, app.js, script de reconstruction, README, test Playwright et huit captures.
- Les maquettes antérieures restent disponibles dans le paquet V3. Les sources/ZIP restent hors dépôt ; ce rapport ne prétend pas les héberger.

## Comportement intégré
Le premier écran présente l'essentiel et les choix facultatifs, puis Sparkie accueille. Le parcours idée → choix → consigne → dialogue fictif → acquis → reprise réutilise le prototype P0 d'origine. Le contrôle Mes données et le bouton Secrets restent accessibles. Le pont SVG représente les espaces révélés, pas des connexions réussies. Le bouton pont contrôle le rail interne. Les volets se déploient, s'étendent réellement dans la largeur disponible et ouvrent une fiche distincte.

L'orchestration visuelle prend un ancrage et une facette, combine deux sprites en vol, puis utilise mains, particules, onde ou scintillements. Tous les gestes de démonstration et la commande utilisateur partagent setSize ; reveal/fold gardent une instance unique. État fonctionnel immédiat, effets annulables, aucun blocage d'accès ; une trace lumineuse est distincte du résultat métier. Ne pas importer ce JavaScript de démonstration comme cœur applicatif.

Sans accord : aucun compteur d'usage, script déterministe selon l'intensité ou choix manuel du geste. Avec accord : compteurs de démonstration en RAM, distincts du carnet. Retrait et effacement effectifs. Les démonstrations n'incrémentent pas ces compteurs. L'interruption est simulée manuellement.

## Résultat de test
Chromium/Playwright : refus, quatre gestes sur commande commune, texte intact, opt-in, replay non compté, retrait, dialogue simulé, deux acquis, export/import JSON, rail, 320 px sans débordement horizontal du flux et sans effets, zéro erreur JS et zéro requête HTTP(S). Test exact dans le paquet, après la dernière passe d'intégration. Ce n'est pas une recette Firefox ni fournisseur.

## Limites
L'animation de la barre native Firefox n'est pas réalisée ; synchronisation fine de la poussée et de la bordure, réactivation contextuelle distribuée complète et énergie circulant entre arches restent des cibles. La récence n'est pas mesurée dans le temps réel ; aucun stockage persistant ni collecte réelle. Les captures ne prouvent pas tous les mouvements. Les sprites sont les références artistiques du livret, non les sprites du laboratoire exacts. La qualification graphique doit être distinguée de la validation fonctionnelle. Aucun nouveau chantier de production sans arbitrage A00. Le défaut d'association réelle #20 reste prioritaire.
