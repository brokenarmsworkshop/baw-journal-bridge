# BAW Journal Bridge

**Un journal pour les coordonner tous.**

Une extension Firefox indépendante, créée par Broken Arms Workshop pour retrouver le contexte de projets répartis entre plusieurs conversations ChatGPT et un dépôt GitHub.

## Sparkie et le pont qui porte l’idée

Tout commence par une idée. Le Bridge veut rendre son développement ludique et accueillant. Au fil des choix, le pont prend forme autour de l’idée. Ses appuis représentent ce qui permet au projet d’avancer, comme une décision clarifiée, un premier essai ou un journal qui permet de reprendre le travail.

Sparkie est le compagnon d’accueil du Bridge. On peut le solliciter pour comprendre une étape ou découvrir un outil au moment où il peut servir le projet. Un journal Git, un export ou une aide à la réalisation deviennent des options qu’on explore à son rythme.

L’objectif est d’éclairer chaque choix. Lorsqu’un outil est proposé, Sparkie doit expliquer à quoi il sert, ce qu’il demande comme accès ou comme données, ses limites et les autres façons de poursuivre. La personne choisit ce qu’elle active et quand. Le parcours et les facettes de Sparkie sont en cours d’expérimentation. [Laboratoire Sparkie](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/lab-sparkie-facettes/lab/sparkie-facettes)

## Essayer l'alpha 0.5.5
Télécharger le ZIP du dépôt, décompresser, ouvrir Firefox 128+ à `about:debugging#/runtime/this-firefox`, charger temporairement `extension/manifest.json`. Cliquer sur l’icône du Bridge pour ouvrir ou fermer le panneau latéral natif Firefox, redimensionnable. Autoriser l’accès à ChatGPT si nécessaire (sans activation automatique du listener). Ajouter son dépôt, sa branche et les chemins du journal, du pilotage et des instructions. Associer une conversation à un agent. Autoriser le listener si souhaité. Le badge détecte les destinataires explicites, pas la réalisation effective du travail. Cliquer pour retrouver le destinataire, préparer et copier une consigne de reprise. Le connecteur GitHub ChatGPT est nécessaire à la lecture automatique des fichiers par l'assistant ; à défaut, lecture manuelle.

Le mode local ne demande ni inscription, ni serveur ni API IA payante. Les comptes et la synchronisation sont prévus mais non réalisés. La recette Firefox réelle et la signature restent nécessaires. Le module temporaire disparaît au redémarrage.

[Mettre en place son dépôt](SETUP-REPOSITORY.md) · [Feuille de route](../ROADMAP.md) · [Contribuer](../CONTRIBUTING.md)

## BJB/1 · 0.5.5 alpha
Créer un signal, copier la consigne de test, la soumettre manuellement puis parcourir le chat actif associé. Résultat non attribué et non vérifié, aucune action automatique. Recette Firefox réelle en attente.
[Protocole](PROTOCOL-BJB1.md)

Tableau d’état : projet/agent associé actif, Git non vérifié, association ChatGPT et stockage local Firefox lisible ; voyant du listener séparé.

Badges BJB/1 : compacter explicitement les lignes autonomes émises, déplier pour voir la balise complète, rétablir l’affichage. Recette Firefox en attente.

Surveillance BJB/1 : activer séparément pour le chat associé ; détection et compactage des marqueurs émis, arrêt pour rétablir. Aucune navigation ni action Git automatique.

0.5.5 corrige l’autorisation Firefox déclenchée par clic direct. Recette automatique en attente.

Les badges dépliés permettent d’ouvrir l’agent associé du même projet et le journal Git sur clic explicite. Pas de vérification Git automatique.

## Licences et crédits
[Licence du logiciel](../LICENSE) · [Sources, attributions et licences des ressources](../CREDITS.md) · [Charte graphique](DESIGN.md).

## Activer les agents d’un projet

Dans **Menu du Bridge → Gestion**, choisis le projet et clique sur **Activer le projet Git et préparer les chats**. Le Bridge lit `agents/MANDATS.md` sur la branche configurée et prépare un onglet par agent sans conversation associée. Pour chaque onglet préparé, copie la phrase d’ouverture dans Gestion, colle-la et envoie-la dans ChatGPT. Le Bridge enregistre le lien lorsqu’il reconnaît la phrase dans la conversation créée.

Dans Gestion, **Associer ou modifier** permet de rattacher une conversation existante à un agent déclaré. **Copier le titre du chat actif** fournit le code et le libellé Git à utiliser dans **Renommer** sur ChatGPT. Pour ajouter un agent ou modifier son libellé, enregistre le changement dans le fichier Git puis relance l’activation.

La lecture directe des mandats couvre les dépôts GitHub publics. Elle utilise une permission Firefox optionnelle vers l’API GitHub. Les associations et les onglets préparés sont stockés localement. Les liens établis persistent et les onglets préparés sont suivis pendant la session du navigateur.

## Première ouverture (0.6.5)
1. Cliquer sur Git en orange. Si aucun projet n'est sélectionné, le guide Git s'ouvre automatiquement.
2. Connecter GitHub par jeton à granularité fine (dépôts sélectionnés, Metadata/Contents en lecture, expiration courte), ou utiliser un dépôt public sans compte. Le jeton reste en mémoire de session : ne jamais le coller dans le chat.
3. Ouvrir ChatGPT dans Firefox et confirmer que la session est ouverte. Cette confirmation n'est pas une authentification OAuth.
4. Afficher les dépôts accessibles, choisir un dépôt et vérifier journal, roadmap, instructions et mandats. Enregistrer le profil, puis continuer vers Agents. Pour un dépôt vide, créer les fichiers d'après templates/repository sur GitHub ; le Bridge ne fait aucune écriture distante.
5. Les icônes Git et IA ouvrent l'action utile ; la zone de notification indique la prochaine étape. La base distante reste indisponible et non bloquante. Paramètres est un menu depliable, un second clic ferme le menu et rétablit la vue précédente ; ses rubriques sont exclusives.

## Projets liés et retours d'expérience

Le [portfolio Broken Arms Workshop](https://github.com/brokenarmsworkshop) relie les projets publics de l'atelier. [Expertise Locale](https://github.com/brokenarmsworkshop/expertise-locale-public) est un cas de recherche et développement distinct : un assistant documentaire local pour l'expertise psychologique judiciaire, encore expérimental. Son carnet public expose les jalons, limites et décisions sans publier le développement privé ni de données judiciaires. Les enseignements génériques de ce projet enrichissent le Bridge; en retour, les méthodes du Bridge contribuent à améliorer la conduite du projet et les compétences du porteur. Le Bridge reste le lieu privilégié des échanges et contributions méthodologiques. Ne publiez aucun contenu confidentiel dans les Issues ou les conversations associées.
