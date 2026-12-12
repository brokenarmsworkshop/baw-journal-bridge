# Sparkie — animations et changements d’état

Sparkie est un seul feu follet. Son apparence change selon l’aide qu’il apporte. La forme, le mouvement et le libellé rendent la facette identifiable. La couleur renforce cette lecture.

| Facette | Rôle | Geste dans la démo |
|---|---|---|
| Sparkie bleu | Accueillir et expliquer où trouver les informations du Bridge | Se divise pour ouvrir le volet, puis laisse une lueur dans le décor |
| Le Phare | Garder l’idée directrice et la remettre en regard d’un choix | Fait passer un faisceau ambré |
| Le Guide | Aider à choisir comment accomplir l’idée | Mêle le bleu et l’orange, puis éclaire la direction sélectionnée |
| La Pousse | Préparer le premier geste, le coût, le principe directeur, les jalons et l’environnement de travail | Laisse pousser une liane. Sa silhouette reste celle d’un feu follet effilé, avec une petite feuille |
| La Flammèche | Transmettre un savoir technique à la demande et retenir ce que l’utilisateur veut garder | Fait monter des volutes rapides. L’explication vient après la sélection d’un sujet |

## Animations utiles à prototyper en priorité

| Événement réel | Animation | Résultat et retour au repos |
|---|---|---|
| L’utilisateur ouvre l’accueil ou un volet | Sparkie se divise, la place s’ouvre, les fragments convergent | Le contenu apparaît. La lueur se pose dans le volet |
| L’utilisateur replie le volet | Le halo se contracte et quelques fragments reviennent | L’espace se referme. Le feu follet reprend sa forme |
| L’utilisateur change de facette | Le feu follet se resserre en noyau, puis sa silhouette et sa traîne changent | Le même compagnon reste au même endroit. Le nom de la nouvelle facette est immédiatement visible |
| Une action ouvre une étape suivante | Un bref filet de lumière s’arrête sur la commande disponible | La commande garde un libellé clair et reste accessible au clavier |
| L’idée directrice est confirmée ou modifiée | Le faisceau du Phare passe une fois sur la phrase | L’idée affichée sert de repère au Guide |
| Un moyen de soutien est confirmé, comme un jalon ou une collaboration | Dans une version illustrée du logo, le pont ajoute un appui ou élargit sa travée sous l’idée | L’icône de barre reste stable. Le nouvel appui correspond à un élément que l’utilisateur peut relire |
| Une approche est choisie | La traîne du Guide se sépare. Le chemin choisi s’éclaire davantage | L’approche choisie reste lisible et réversible |
| Un plan ou un jalon est réellement validé | Une feuille s’ouvre au point où la liane s’arrête | Le statut textuel confirme le résultat enregistré |
| L’utilisateur demande une explication technique | Une courte volute ouvre l’explication de la Flammèche | Le texte est immédiatement disponible. La volute s’éteint |
| Une action échoue ou reste en attente | Le mouvement en cours s’arrête et le statut apparaît près de la commande | L’utilisateur lit le résultat exact et peut réessayer si l’action le permet |

Les deux premières scènes et les gestes propres aux facettes existent dans la démo. Le passage continu d’une silhouette à l’autre, les réactions aux validations et les retours d’erreur restent à concevoir sur des événements réels. Cette liste précède leur implémentation.

## Règles de réalisation

- Un événement confirmé déclenche au plus une animation. La répétition du même état n’ajoute aucun effet.
- Fermer un volet ou changer de facette interrompt l’effet précédent. L’état final ne dépend pas de la fin de l’animation.
- En mouvement réduit, afficher immédiatement l’état final et garder les mêmes libellés, commandes et annonces.
- La lumière guide le regard sans déplacer le focus ni imposer un défilement. Les actions clavier donnent le même résultat.
- Les effets sont brefs. Le halo peut rester fixe, comme trace du passage. Le son reste facultatif et se déclenche sur action explicite.
- La Flammèche transmet son savoir à la demande. Sparkie ouvre le chemin quand l’utilisateur cherche ses repères.
