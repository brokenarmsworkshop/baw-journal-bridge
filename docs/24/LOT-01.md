# Sparkie · Lot 01 · Première rencontre

Ouvrir Gestes.html dans un navigateur. Les deux fichiers HTML doivent rester dans le même dossier. Aucun compte, son ou serveur requis. La planche est un outil de recette. Les contrôles de lecture restent hors du panneau Firefox.

## Parcours à vérifier

1. Choisir « Jouer la rencontre ». Une main prend appui sur l’arche. La seconde tâtonne avant de saisir le bord. Après la réception, Sparkie regarde autour de lui, salue de la main ouverte puis indique l’arche.
2. Choisir « Comment tu parles sans bouche ? ». Vérifier le rapprochement, le clin d’œil et le retour. Passer doit couper les effets sans bloquer le choix.
3. Depuis la planche, ouvrir « Poussières d’étoiles ». Une main garde le coin relevé et l’autre balaie deux fois, paume ouverte. Le coin actif est celui de la carte, en haut à gauche. Les autres emplacements restent à régler.
4. Essayer « Sortie fluide ». Comparer l’élan et le temps de prise. Ces liens déclenchent directement la variante, sans modifier les préférences enregistrées.
5. Avec les mouvements réduits, contrôler la pose fixe dans la planche, le texte du guide et l’accès direct aux trois univers.

## Douze études

| Geste | Critère visuel |
| --- | --- |
| Observer | Les yeux précèdent la tête. |
| Agripper | La prise reste sur le bord quand le corps se déporte. |
| Tâtonner | La main libre cherche une seconde prise. |
| Saluer | Le poignet oscille, paume ouverte. |
| Montrer | Le regard se tourne vers la cible avant l’index. |
| Présenter | La paume offre le choix sans agir. |
| Recueillir | Le creux de la main amortit une étoile. |
| Pousser | Les paumes ouvrent les bords. |
| Tirer | Les doigts se referment et les bords se rapprochent. |
| Balayer | Les doigts restent déployés sur les deux passes. |
| Concentrer | Les deux mains se rapprochent sous la lumière. |
| Invoquer | Les paumes montent avec l’étincelle. |

Tester « Pousser » et « Tirer » à 0, 50 et 100 %. L’opacité du corps passe de 1 à 0, la taille des mains de 1 à 1,94. Les yeux restent indépendants. Ce réglage est visuel, sans mesure de force réelle. Les guides latéraux sont fictifs. L’invocation ne crée aucune donnée.

## Suite proposée, hors du lot livré

- Lot 02 · Dialogue et manipulation. Mains jointes, salut militaire, refus et attente. Tester les prises sur les futures zones réelles, les deux autres coins, les grandes distances et la transition vers un halo.
- Lot 03 · Tisserand. Tracer, incanter, tirer un fil, nouer, dénouer et tisser. Réserver la fermeture du nœud à une association confirmée.
- Évolution des mains. Quatre doigts, pouce compris. Conserver un point de poignet stable pour remplacer les silhouettes SVG sans modifier leurs trajectoires. Un cinquième doigt pourra être étudié ultérieurement. Aucun geste ne revendique une traduction en LSF.

## Technique

Gestes.html utilise SVG et requestAnimationFrame, avec arrêt en fin de geste ou au masquage. Rencontre.html utilise SVG, Web Animations API et Canvas 2D, avec simplex-noise 4.0.3 intégré sous licence MIT. Les deux scènes utilisent les dessins de la rencontre. Les chronologies de la planche sont simplifiées. Ne pas confondre leur validation avec celle d’une extension installée. Les attributions de l’arche figurent dans Rencontre.html.

## Bienvenue et rappel

Ouvrir Rencontre.html#rencontre pour lancer explicitement la visite. Tester les sept étapes, puis fermer. Un clic sur l’arche change d’univers. Un maintien de trois secondes ou le bouton Aide rappelle Sparkie. La visite interrompue peut être rejouée tant que la visite reste inachevée dans le panneau et qu’aucun univers n’est enregistré. Seul le choix d’univers persiste après rechargement.

Au rappel, vérifier la traduction en Aventurier, les détails en Courant et Technique, puis l’accès au bouton de sauvegarde si l’aperçu diffère du choix enregistré. Cette dernière action ne confirme rien automatiquement.

La roue dentée donne accès au sélecteur d’univers existant. Vérifier le geste de la main pendant l’étape 4 et le contour visible même avec les mouvements réduits.

### Perspective vocale, hors recette

« Bridge » ouvrirait le panneau et « Sparkie » rappellerait le guide dans le contexte courant. Conserver les commandes tactiles et clavier. Avant toute expérimentation, qualifier les limites de Firefox sur l’ouverture du panneau par la voix, le consentement, le traitement local, l’indication d’écoute et l’arrêt immédiat. Cette simulation ne demande aucun accès au micro.

Mise à jour à privilégier avec la version mobile. Prévoir une synthèse vocale expressive des dialogues de Sparkie, synchronisée avec les gestes et fondée sur le même texte que la bulle. Laisser le texte visible et permettre de couper ou répéter la réplique. La lecture doit fonctionner indépendamment de l’autorisation du micro et des mots d’appel.

## Repères de la visite animée

Aux étapes 3 à 5, Sparkie se pose sur le cadre du dialogue, pointe la roue dentée depuis l’arche puis rejoint les trois choix. Le contour pulse deux fois. Sélectionner une carte ou continuer avec l’aperçu courant (Aventurier par défaut). Sparkie plonge dans l’icône, puis laisse la place aux explications. Le saut ne sauvegarde rien. Le mouvement réduit conserve les repères fixes et les commandes.

### Passage entre cadres et confirmation

La flamme se disperse en 420 ms. Les 32 points de lumière suivent un trajet courbe. Sparkie se reforme entre 1 s et 1,48 s. Vers les choix, la lumière contourne le dialogue par la droite. Un changement d’étape interrompt le passage précédent. Le saut dure 1,04 s.

« Bien noté » confirme l’aperçu courant. La roue dentée permet de changer d’univers et un appui de trois secondes rappelle Sparkie. La confirmation d’enregistrement apparaît seulement après une écriture locale réussie. En mouvement réduit, les messages restent disponibles sans trajet animé.

### Retour dans la fenêtre

Faire défiler le panneau jusqu’à masquer entièrement la flamme. Après cinq secondes continues hors champ, Sparkie rejoint une bordure visible sans modifier la position de lecture. Le ramener à l’écran avant la fin annule le délai. Le retour reste désactivé après le plongeon, à la fermeture du guide, en mouvement réduit et dans le comparateur.

## Première boucle locale · Simulation

1. Dans Rencontre.html#rencontre, garder un univers. Sparkie ressort de son icône, salue et présente « Commencer par mon idée ». Pour écrire directement, utiliser « Passer à mon idée » sous les choix.
2. Saisir une idée, corriger son titre, replier et reprendre. Le texte reste dans le panneau. Le compteur signale un dépassement de 30 000 unités UTF-16 sans couper le texte.
3. Choisir « Explorer mon idée ici », décrire un essai, puis « Noter ce que j’en retiens ». Le premier acquis est formulé par la personne.
4. Enregistrer volontairement puis rouvrir Rencontre.html sans fragment dans le même navigateur et à la même adresse. Vérifier la restitution des quatre champs. Le recueil bridge.recueil.v1 conserve plusieurs idées avec un identifiant par fiche. Voir [la méthode de tri](RECUEIL.md). En cas de stockage indisponible, garder le panneau ouvert.

Utiliser des données fictives. Stockage local du navigateur, sans transfert au chat. Ce parcours ne qualifie ni la liaison Firefox ni la synchronisation entre appareils.
