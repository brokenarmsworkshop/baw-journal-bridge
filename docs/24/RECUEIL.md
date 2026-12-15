# Recueil d’idées et tri par étapes

Dans [la simulation](Rencontre.html), choisir « Passer à mon idée » ou garder un univers. Utiliser uniquement des exemples fictifs. L’espace de stockage du navigateur ne constitue pas un environnement sécurisé pour un dossier professionnel.

## Méthode

Le [tri de cartes hybride](https://www.nngroup.com/articles/card-sorting-definition/) associe des catégories proposées et des ajouts libres. Le [Card Sort d’IDEO](https://www.designkit.org/methods/card-sort.html) inspire le classement par importance. Le cercle, le trio prioritaire et les trois contre-exemples facultatifs sont des choix de conception à tester.

1. Décrire le besoin. La détection utilise des expressions du dictionnaire local et quelques règles de proximité. Elle ne comprend pas toute la syntaxe. Les accents, le pluriel régulier de mots simples et certaines variantes sont traités. Vérifier particulièrement les négations et les alternatives.
2. Choisir les cercles pertinents, par exemple Justice, Métiers, Territoire ou Identité sensible. Piocher dans leur nuage, ajouter un mot libre, ou mémoriser un terme pour les prochaines idées. Le dictionnaire personnel reste dans ce navigateur.
3. Classer les mots avec les flèches. « Oui » et « Et » retiennent un critère, « Mais » signale une condition, « Ou » ou « À vérifier » maintiennent une possibilité. Déplacer les exclusions hors du cercle. Le classement initial suit l’ordre de détection. La personne arbitre les priorités.
4. Relire le portrait. « En local » ne suffit pas à exclure tout service externe. « LLM peut-être » laisse le modèle en question. Pour l’experte judiciaire, partir d’une exigence du guide et décrire la tâche actuelle sur un cas fictif avant toute proposition d’automatisation.
5. Enregistrer volontairement plusieurs idées. Le recueil conserve texte, titre, choix, ordre, essai et acquis dans bridge.recueil.v1. L’ancienne idée est lue en l’absence de recueil. Vérifier les modifications avant de changer de fiche. Un seul navigateur et une seule origine, sans synchronisation.

Les cercles sont des propositions éditoriales. [ROME](https://www.francetravail.org/opendata/repertoire-operationnel-des-meti.html?type=article) et [ESCO](https://esco.ec.europa.eu/fr/classification/occupation_main) sont des références pour approfondir les métiers. Aucun code officiel n’est attribué. Allenc, Lozère et Hérault sont des entrées explicites, sans géocodage.

## Aide et souveraineté

« Comment Sparkie fait-il le tri ? » ouvre l’aide. L’avertissement précède le brouillon. Une deuxième validation précède la copie. Modifier le brouillon révoque cette validation. Le navigateur peut refuser la copie. La sélection manuelle reste possible. Le Bridge ne transmet rien aux fournisseurs. Les liens documentaires, si ouverts, contactent leurs sites. Les mots eux-mêmes peuvent être identifiants.

Une comparaison locale masque les étiquettes de deux ou trois réponses collées et mélange leur ordre. Le contenu peut révéler sa provenance. La préférence ne vérifie ni les faits ni la conformité de l’offre. Aucune réponse externe n’est enregistrée dans le recueil. Vérifier séparément résidence du stockage, lieu de calcul, accès et contrat. Une localisation inconnue ne vaut pas une garantie européenne.

La possibilité d’un petit modèle hors ligne puis d’un avis Mistral sur un extrait relu reste à qualifier. Aucune bascule automatique. Exiger une demande explicite et un aperçu du contenu, et interdire tout transfert si le projet est strictement local. Mesurer l’apport sur des cas nouveaux avant de choisir un modèle.

## Consultation et maîtrise

Le carnet note le niveau de lecture le plus avancé pour confidentialité, souveraineté, tokens et quotas. Il conserve uniquement ces niveaux dans bridge.simulation.read.v1. Une ouverture de fiche ne prouve aucune acquisition.

À soumettre à validation avant d’ajouter une évaluation de maîtrise :

- Parcours réalisé avec traces d’une action et contexte, par exemple correction d’un partage sur dossier fictif.
- Quiz ultérieurs avec objectifs, version, résultat et conditions de passation.
- Validation officielle externe avec organisme émetteur, compétence couverte, authenticité vérifiée, date et éventuelle expiration.

Conserver séparément origine, périmètre et état de vérification des preuves. Les critères de combinaison, les seuils et le rôle du validateur restent ouverts. Aucun score de maîtrise livré.

## Essais du vocabulaire

Les concepts attendus ont été choisis manuellement. Le compte mesure seulement la présence des libellés, y compris les concepts exclus. Il ne valide ni le sens ni la précision globale. Les 13 premiers cas ont donné 16 sur 71 avant enrichissement. Deux cas territoriaux ont ensuite été ajoutés. Le jeu de 15 a servi au réglage.

| Projet | Retrouvés | Concepts attendus non retrouvés | Autres propositions |
|---|---|---|---|
| Randonnée | 5/6 | cartographie | création, sentiers |
| Encyclopédie | 5/5 | — | création |
| Bibliothèque | 5/5 | — | — |
| Agenda | 5/5 | — | création, simple |
| Jardin | 4/5 | agriculture | légumes |
| Club | 6/6 | — | création |
| Expertise | 7/7 | — | — |
| Musique | 2/5 | musique, patrimoine, langues | transmission, chants, traditions |
| Réparation | 6/6 | — | — |
| Littoral | 3/5 | cartographie, données ouvertes | mesure |
| Jeu vidéo | 6/6 | — | création |
| Jeu de cartes | 4/5 | cartes à jouer | création |
| Guide éditorial | 5/5 | — | — |
| Foyer rural | 5/5 | — | — |
| Association | 6/6 | — | — |

74 concepts retrouvés sur 82.

### Cinq cas ajoutés après le réglage

Premier passage de 3 sur 20. Après correction du pluriel « soignants » et de la confusion entre organiser et classer, les résultats restent faibles. Les lacunes concernent notamment le logement, les mobilités, l’agriculture et la culture. Réserver de nouveaux cas indépendants pour la prochaine évaluation.

| Projet | Retrouvés | Concepts attendus non retrouvés | Autres propositions |
|---|---|---|---|
| Logement | 0/4 | rénovation, copropriété, chauffage, énergie | — |
| Restauration | 1/4 | cantine, gaspillage alimentaire, marché | — |
| Mobilité | 1/4 | covoiturage, hôpital, nuit | — |
| Agriculture | 1/4 | agriculture, mutualisation, irrigation | création |
| Culture | 1/4 | restauration, musique, formation | — |

4 concepts retrouvés sur 20.

## Reproduction

Dans docs/24/filters, lancer node coverage.cjs puis node coverage.cjs --inedits. Les formulations sont dans cas.json et inedits.json. Modifier catalogue.json et filters.js puis exécuter python build.py pour réintégrer la version autonome dans Rencontre.html. Depuis la racine, exécuter python tests/recueil24.py et python tests/idee24.py avec Playwright.

## Fin de séance

En bas du panneau, Sparkie propose « Voir mon bilan de séance ». La durée écoulée commence à l’ouverture du panneau ou à la dernière remise à zéro. Le temps visible exclut la page masquée et le bilan ouvert. Il inclut les pauses, sans prétendre mesurer l’attention. Le parcours indique le premier passage par type d’action.

Les livrables comptent les fiches distinctes enregistrées pendant la séance et leurs composants dans leur dernière version sauvegardée. Les consultations ne valent pas validation. Les avis copiés et les textes des idées sont exclus du bilan téléchargeable. Aucun historique de bilans n’est enregistré automatiquement. Télécharger le fichier texte avant de fermer ou de terminer si on souhaite le conserver.

Terminer relance les compteurs sans effacer le recueil ni enregistrer les brouillons. Un brouillon reste ouvert et sera perdu à la fermeture de la page si on ne le sauvegarde pas. Test automatisé via python tests/seance24.py.
