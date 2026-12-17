# Recueil d’idées et tri par étapes

[Fiche technique du recueil autonome](INTEGRATION-RECUEIL.md) · [Exemple JSON](recette/exemple-L01.json) · Le recueil reste distinct du paquet Firefox 0.2.7.

[Répertoire de projets, facettes et sources France Travail](filters/README.md)

Dans [la simulation](Rencontre.html), choisir « Passer à mon idée » ou garder un univers. Utiliser uniquement des exemples fictifs. L’espace de stockage du navigateur ne constitue pas un environnement sécurisé pour un dossier professionnel.

## Méthode

Le [tri de cartes hybride](https://www.nngroup.com/articles/card-sorting-definition/) associe des catégories proposées et des ajouts libres. Le [Card Sort d’IDEO](https://www.designkit.org/methods/card-sort.html) inspire le classement par importance. Le cercle, le trio prioritaire et les trois contre-exemples facultatifs sont des choix de conception à tester.

1. Décrire une idée fictive sans identité ni dossier réel. Répondre aux questions à son rythme. Le territoire et le besoin d’un tiers ouvrent des questions selon le contexte. Les mots suggérés et la liste élargie restent modifiables.
2. Noter les critères de 1 à 3 étoiles (cinq suggestions au plus, autres critères sur demande, égalités conservées), puis tester le retrait en partant du moins important. Choisir entre essentiel, négociable et secondaire. Les exclusions restent distinctes. Les principes à préserver déclarés dans la collecte sont protégés du retrait. Revenir à la question correspondante pour revoir une proposition.
3. Lire la fiche d’analyse, l’imprimer en PDF ou télécharger le JSON local. Voir le [cas de l’expertise judiciaire](PORTRAIT-EXPERTISE.md). Elle sépare nature, finalité, publics, domaines, axes prioritaires et vigilance. Les réponses d’accompagnement restent hors de l’export. Le texte libre du projet peut cependant être identifiant. [Constitution, lois, décrets et pactes](GOUVERNANCE.md).
4. L’écran présente séparément les moyens, contraintes, savoir-faire déclarés et besoins d’aide. Les réponses passées ne sont pas inventées. Enregistrer volontairement la fiche conserve aussi ces réponses dans le navigateur. Les comptes rendus de compétences ne valent pas certification.
5. Pour les situations sensibles ou incertaines, examiner la matrice fictive. La préparation du partage est bloquée si la catégorie des données manque ou si une règle de prudence s’applique. Le repérage lexical est indicatif, sans garantie de détection. Les cercles et réglages avancés restent dans « Outils du portrait ».

Test de bout en bout avec python tests/fiche24.py. Les fiches antérieures restent lisibles. Un classement ancien n’entraîne aucune adoption de principes.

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

## De la fiche au premier essai

« Préparer mon premier essai » reprend le premier axe retenu, à défaut le résultat ou l’objet déclaré. Les propositions locales tiennent compte de la recherche, du numérique, du manque de temps et de l’appui demandé. Pour les données sensibles, la matrice fictive prend la priorité. Aucun contrôle technique des droits réels n’est effectué.

Choisir un cas, puis « Utiliser cette proposition » pour remplir uniquement l’action et le critère de réussite. Les deux restent modifiables. Ouvrir la suite pour noter l’observation, l’acquis et le prochain geste. Enregistrer et reprendre la même fiche. Le bilan distingue les essais décrits des observations consignées. La simulation conserve un essai par idée, sans historique des versions. La liaison avec un chat externe reste hors de cet essai local.

Le domaine et le type de projet ouvrent la collecte. Justice et Vie associative ont des propositions ciblées pour les activités, publics et données. Les six types orientent notamment le résultat attendu. « Autres mots » déplie les choix restants. Les données décrivent le projet en service. Les essais fictifs relèvent des recommandations du Bridge.

## Du portrait cible au parcours

Le recueil commence par le projet et les personnes concernées. Il relie ensuite un obstacle principal à trois changements au maximum, puis à un seul premier résultat observable. Les conditions d’usage et les moyens personnels viennent après. Tout reste facultatif. En présence de changements sélectionnés, le classement privilégie ces changements. Les anciennes notes sont conservées.

Les [situations du catalogue](filters/catalogue.json) associent des expressions et domaines à des suggestions. La personne choisit le point de départ. Le Bridge propose un essai et un critère uniquement si le résultat correspondant est retenu. Changer de résultat retire cette proposition sans écraser un essai déjà rédigé.

| Point de départ | Premier résultat possible | Contrôle |
|---|---|---|
| Guide difficile à appliquer | Procédure de vérification | Distinguer deux cas fictifs |
| Saisie répétitive | Tâche sans double saisie | Comparer les saisies et vérifier le résultat |
| Responsabilités floues | Planning attribué | Repérer une tâche sans responsable |
| Faisabilité incertaine | Preuve de faisabilité | Identifier une condition et un obstacle |

### Pour chaque prochaine recette

1. Écrire un exemple fictif et son portrait cible. Distinguer les faits déclarés, les inconnues et les suggestions.
2. Rejouer le parcours sans ouvrir les outils avancés. Relever les choix absents, ambigus et superflus.
3. Corriger le lexique pour les synonymes ou la rubrique `situations` pour une nouvelle branche. Ajouter une expression témoin et un contre-exemple. Aucun apprentissage automatique sur les fiches privées.
4. Reconstruire avec `python docs/24/filters/build.py`. Vérifier le portrait, les exclusions et la réversibilité dans `tests/portrait24.py`. Conserver les cas précédents.

## Carte mentale d’audit

Ouvrir [la carte](Rencontre.html#audit) ou choisir « Carte d’audit du parcours » dans les outils du portrait. Explorer par question, contexte, obstacle ou dictionnaire. « Tout ouvrir » déploie aussi le code des conditions. Utiliser la recherche pour isoler un terme. JSON exporte l’arbre complet indépendamment des branches ouvertes. Aucun récit ni lexique personnel ne sert à le construire.

La carte est reconstruite à chaque ouverture à partir des définitions embarquées. Après modification du catalogue ou de filters/audit.js, exécuter `python docs/24/filters/build.py` puis recharger la simulation. Les règles contextualisées dans contextualHints sont communes au parcours et à la carte. Les résumés pédagogiques des décisions, de la visibilité des questions et des sorties doivent être revus lors d’un changement de logique. Les conditions techniques restent consultables dans la dernière branche.

« Sans filtre dédié » recense les contextes sans suggestions, métiers ni situations associés explicitement. Les propositions générales restent disponibles. Ce compteur ne mesure ni la pertinence ni la couverture des tests. La carte décrit les embranchements et non toutes les combinaisons de réponses. Vérifier les évolutions avec `python tests/audit24.py`.

### Renvois et requalification

Les occurrences contextuelles d’un choix gardent leur place dans la carte. La flèche ↗ ouvre sa rubrique de référence. « Retour au renvoi » restitue la recherche et les branches précédentes. Les clés `ref` du JSON désignent les `id` des questions, sans développer récursivement les cycles. La navigation d’audit ne modifie aucune réponse.

Dans le questionnaire, la temporalité peut rester à préciser. Le classement propose alors un rappel facultatif. La fiche permet de revoir ce choix à tout moment. Une précision remplace « À préciser » et retirer « Selon la saison » supprime ses saisons dans cette rubrique. Le retour ramène au classement ou à la fiche.

### Règles des rappels

Huit rubriques comportent une aide à la qualification. Les données, le public, le domaine, la situation, le résultat, la temporalité, les besoins et l’appui extérieur ont chacun une clé stable. La liste est recalculée à partir des questions actives. Un besoin d’appui devenu sans objet ne produit donc plus de rappel.

- Une question passée reste facultative dans « Autres rubriques à revoir ». Des données inconnues restent visibles et imposent le mode local.
- « Je ne suis pas sûr » conserve une réponse éventuelle comme provisoire. L’aide explique ce qui peut être vérifié. Confirmer explicitement lève le doute. Une incertitude sur le public, le domaine ou les données maintient la restriction locale.
- Les choix explicites « À préciser » et « Je ne sais pas encore » restent ouverts jusqu’à leur remplacement ou retrait. Les saisons manquantes et les anciens résultats multiples sont signalés séparément.
- Un doute sur l’obstacle ou le résultat suspend la proposition d’essai associée. Un essai déjà rédigé est conservé.
- Le classement et la fiche permettent la reprise sans renvoi forcé. Les doutes et la destination de retour sont enregistrés avec l’idée. Le JSON et l’impression du portrait excluent les rappels personnels sur les besoins et l’appui.
- Dans la carte, ouvrir « Décisions et sorties » puis « Boucles de requalification ». Les liens documentent le retour vers chaque question sans lire les fiches privées.

### Cadre et orientations

Après le domaine, la question « Dans quel cadre se situe ton projet ? » accepte plusieurs réponses. Elles orientent le type, le public et la finalité, sans remplir ces champs. Les premiers choix des différents cadres sont alternés. « Autres mots » conserve le choix complet. Le cadre peut être requalifié depuis la fiche.

Le volet facultatif sépare le niveau d’exigence, la diffusion, l’intention commerciale, la place dans l’activité et les bénéfices attendus. Chaque dimension peut rester vide. Plusieurs bénéfices peuvent être sélectionnés. Les réponses décrivent le projet et ne deviennent pas des priorités à étoiler.

| Exemple | Cadre | Précisions possibles |
|---|---|---|
| Catalogue naturaliste amateur | Loisir ou passion | Très pointu, recherche, partage de connaissances |
| Outil de contrôle documentaire | Plutôt professionnel | Interne à l’équipe, non commercial, appui au métier, moins d’erreurs |
| Ateliers de quartier | Communautaire et associatif | Impact collectif, diffusion publique |
| Produit dérivé du savoir-faire d’un atelier | Plutôt professionnel | Activité complémentaire, commercialisation possible, revenu complémentaire |

La valeur créée peut soutenir l’activité principale ou provenir d’une activité complémentaire. Seule la personne précise une éventuelle commercialisation.

### Rattraper une priorité oubliée

À « Qu’est-ce qui compte le plus ? », ouvrir « Voir plus de critères ». La liste reprend les réponses pertinentes, puis propose des changements, des critères de protection et de fiabilité, des valeurs et des bénéfices. Les libellés identiques sont présentés une seule fois. Une exclusion explicite reste écartée. Un principe protégé peut être étoilé et reste protégé.

Ouvrir ou refermer la liste ne modifie pas le portrait. Les critères supplémentaires étoilés rejoignent la liste courte puis le jeu du retrait. Recliquer sur la même note annule l’ajout. Les changements initiaux restent inchangés. La liste élargie est une sélection thématique, sans obligation de remplir un quota.
