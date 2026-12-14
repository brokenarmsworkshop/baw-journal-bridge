# Bridge • Fiche technique de l’arche et de la rencontre avec Sparkie

14 décembre 2026 · Branche `design/arche-015` · Référence graphique V0.1.5 · Décisions d’intégration soumises à A00.

**Pour reprendre le travail sur Sparkie**, lire aussi le [dossier comportement en cours](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/docs/sparkie-transparence-storyboard/docs/ux/sparkie). Comparaison faite sur les [fiches 01 à 07 au commit 351951c](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/351951c255f799e6de51599ad1d5cc2fb39cc9cc/docs/ux/sparkie). Cette fiche décrit les ressources et les limites techniques. Les gestes, répliques, facettes et règles de progression sont à coordonner dans le dossier comportement. Aucun changement de sa branche.

## 1. Identité retenue

![Planche des trois arches](Arches.png)

Une seule silhouette, celle du pont simple initial. L’ouverture reste libre sous l’arche, y compris à 16 px. Les essais à montants et à piles sont archivés. Le logo BAW reste distinct.

| Usage | Fond intégré | Fond transparent |
|---|---|---|
| Bleu magique, couverture de référence et accent actif | [Bleu](Arches/bleu/icone.svg) | [Halo](Arches/bleu/transparent.svg) |
| Surface sombre | [Blanc sur noir](Arches/blanc/icone.svg) | [Blanc](Arches/blanc/transparent.svg) |
| Surface claire | [Noir sur blanc](Arches/noir/icone.svg) | [Noir](Arches/noir/transparent.svg) |

Chaque dossier contient les PNG 16, 24, 32, 48, 64, 96, 128, 192, 256, 512 et 1024 px. Conserver les [crédits CC BY-SA 4.0](Arches/CREDITS.txt). Le dégradé va du bleu #169CFF au cyan #54EFFF puis au blanc #EDFFFF. Éviter le filtre CSS invert sur l’arche, qui la rend orange. La version bleue sur fond intégré est la référence de l’essai Firefox. L’alternance automatique repos monochrome / activité bleue reste à arbitrer.

## 2. Parcours cible et états observables

- **S00**. Panneau fermé, seule l’icône Bridge est attendue. Firefox contrôle son épinglage. Le clic appelle directement la commande native. En cas d’échec, expliquer le problème et proposer l’ouverture depuis le menu des panneaux.
- **S01**. Une fois le panneau disponible, Sparkie apparaît seul et invite à exprimer une idée ou une question. Aucun rail complet au premier contact. Le hublot des anciennes captures est facultatif. Une seule incarnation à la fois, plusieurs traces lumineuses possibles.
- **Demande d’aide**. Expliquer le geste concerné au moyen du tutoriel, avec possibilité d’arrêter, de rejouer et de revenir au brouillon. Une question sur le fonctionnement ne crée pas une idée.
- **Idée**. Conserver les mots saisis. Sparkie se concentre, attire le regard vers la future case et invoque le vrai volet « Mon idée ». Quand le volet apparaît, expliquer son rôle. Révéler les autres outils au besoin et permettre leur réutilisation directe.
- **Suite du parcours**. Un onglet ChatGPT ouvert ne prouve ni le préremplissage, ni l’envoi, ni l’association. Tester séparément ces trois résultats et la reprise après erreur. [Issue 20](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/20) non requalifiée par ces essais graphiques.

## 3. Accord proposé avec les fiches 01 à 07

| Événement | Rendu dans Bridge | Condition |
|---|---|---|
| Survol ou focus clavier | Accent bleu bref sur l’arche locale | Aucune action déclenchée |
| Aide disponible ou invitation | Halo ou pulsation brève | Cible présente et identifiable |
| Invocation | Concentration puis mouvement vers la cible | Action autorisée, commande unique |
| Traitement | Lumière en circulation | Opération effectivement en cours |
| Résultat | Étincelles puis explication | Succès confirmé par le composant |
| Échec ou disparition de la cible | Interrompre le geste, signaler le problème et proposer une reprise | Préserver le texte et le focus |

Ancrer les effets sur l’identifiant du composant. Le survol du bouton natif Firefox n’est pas exposé comme un événement DOM du panneau. Réserver le survol aux surfaces maîtrisées. Étudier browserAction.setIcon pour les états confirmés. Le clic doit rester utilisable pendant les transitions. Prévoir clavier, texte explicite et mouvement réduit.

**Cinq formats testés, quatre états fonctionnels proposés par la fiche 04.** Le bandeau (174 × 56 px) est une présence minimale. La barre (72 px) correspond au rail replié, la zone d’information (460 px) au volet compact et la zone étendue (800 px) au travail élargi. Une fiche ouverte est une navigation de détail avec retour. La pleine page est un format possible pour cette fiche. Ces dimensions viennent du simulateur HTML. Firefox contrôle la largeur native. La fermeture S00 est distincte du bandeau.

**Maîtrise**. L’essai utilise un compteur temporaire par fenêtre. La fiche 05 propose une évolution par famille de gestes, de la poussée au scintillement. Garder la troisième ouverture comme exemple de démonstration. Ne pas en déduire une compétence utilisateur. Toute adaptation persistante reste à arbitrer avec consentement explicite.

## 4. Ce que contient réellement le dépôt

- [Livret bleu](Livret-bleu.pdf), [blanc](Livret-blanc.pdf), [noir](Livret-noir.pdf) et originaux V0.5 conservés. [Storyboard](Storyboard-bleu.pdf) et [maquette P0](maquette-bleu.html) reprennent le parcours historique avec la nouvelle identité. Leurs menus initiaux ne font pas référence pour S01.
- [Extraits techniques V0.1.5](essai-015/bridge.js) et [rendu](essai-015/sparkie.js) hors extension principale. Pour reconstituer l’essai, ajouter dans ce dossier les PNG de la couleur choisie nommés 16.png, 24.png, 32.png, 48.png et 96.png, ainsi que le visuel sparkie.webp du paquet de recette. Ces extraits seuls ne sont pas installables.
- Manifest V2, Firefox 140+, sidebar_action.open_at_install désactivé. browserAction.onClicked appelle sidebarAction.toggle(). Le message arrival compte les chargements du panneau, pas les clics. Brouillon temporaire par fenêtre, perdu à sa fermeture ou au rechargement de l’extension. Animation interne de 1700, 900, 600 puis 240 ms, avec réplique au troisième chargement et respect de prefers-reduced-motion.
- Les trois variantes installables ont une icône fixe. Tutoriel conversationnel, invocation fonctionnelle des autres volets, icône dynamique, gestion complète des erreurs et liaison fournisseur restent hors de cet essai.

## 5. Recette et coordination A00

Contrôles déjà réalisés en atelier : web-ext lint sur trois paquets, simulations du brouillon, 16 captures Chromium par couleur sans erreur JS ni appel réseau, texte et pagination des PDF conservés. Firefox réel reste à vérifier.

1. Tester installation, épinglage, ouverture et fermeture native, thèmes clair et sombre, clavier et mouvement réduit.
2. Vérifier la réouverture et l’isolation des brouillons dans deux fenêtres. Distinguer chargement, clic et reprise.
3. Avec le chantier comportement, fixer le signal de disponibilité de chaque volet, l’annulation du geste et la restitution du focus. Tester une cible retirée pendant l’invocation.
4. Soumettre à A00 les états lumineux et la correspondance des formats avant intégration. Aucune fusion automatique.

[Étude complémentaire — aqueduc, flux et parcours des dépendances](../aqueduc/README.md)
