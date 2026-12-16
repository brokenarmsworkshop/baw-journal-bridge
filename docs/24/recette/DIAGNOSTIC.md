# Pourquoi le parcours court échoue-t-il ?

Les 100 idées CORDIS reprennent les cibles fixées avant le premier essai. La référence est la variante B de fcf807d. Le pilote choisit le mot exact si le bouton apparaît. Il ne consulte ni recherche ni liste étendue en mode court. Un seul libellé absent suffit à faire échouer la fiche.

| Sur 100 projets | Avant | Après |
|---|---:|---:|
| Fiche complète | 21 | 75 |
| Domaine seul manquant | 7 | 6 |
| Objet seul manquant | 16 | 17 |
| Les deux manquants | 56 | 2 |

## Ce que mesure le test

Les intitulés du domaine et de l’objet doivent apparaître dans les propositions courtes et se retrouver dans la fiche. Une réponse manquée au début modifie parfois les choix suivants. La présence d’un résultat générique ou de données fictives ne compense pas une lacune. La réussite guidée vérifie que le mot est accessible en connaissant déjà la cible.

Deux difficultés se cumulent. Des expressions ordinaires comme « lacs » et « reboisement » étaient peu reliées au vocabulaire des domaines. Par ailleurs, « suivre » décrit une opération compatible avec plusieurs objets. Le classement propose des formes possibles à confirmer. Le test ne mesure ni le choix spontané ni la clarté perçue.

Le corpus a servi à ajuster le dictionnaire. Le score obtenu sur ces idées mesure la progression sur ces exemples, sans garantir le même taux sur des récits inédits. Les questions de planification disposent de tests séparés dans indices.py.

## Gains et pertes

| Lot | Mode | Avant | Après | Gains | Pertes |
|---|---|---:|---:|---:|---:|
| CORDIS | Court | 21 | 75 | 54 | 0 |
| CORDIS | Guidé | 100 | 100 | 0 | 0 |
| Libres | Court | 4 | 4 | 0 | 0 |
| Libres | Guidé | 15 | 15 | 0 | 0 |

## Cibles restant à examiner en parcours court

Les termes ci-dessous sont les attentes du scénario. Pour chaque objet implicite, demander quel support la personne souhaite produire avant de créer une règle supplémentaire.

| N° | Idée | Cibles manquantes |
|---|---|---|
| 13 | Montrer la découpe robotisée de blocs sur une maquette virtuelle | Architecture |
| 19 | Analyser les défauts de fabrication de puces sur des données fictives | Logiciel |
| 20 | Étudier un objet imprimé en 3D à partir de résidus d’olive | Maquette |
| 21 | Repérer les plantes introduites en montagne avec des relevés publics | Atlas |
| 25 | Illustrer les relations entre insectes dans les cultures de cacao | Agroforesterie · Guide pratique |
| 31 | Illustrer le principe de séparation de composés dans l’eau | Simulateur |
| 34 | Illustrer la diversité du plancton marin | Atlas |
| 36 | Illustrer la décomposition de l’eau dans un cours de physique | Énergie |
| 37 | Cartographier la présence simultanée de polluants marins | Tableau de bord |
| 38 | Montrer les liens entre rivières et océans | Géographie · Carte interactive |
| 40 | Arbitrer des usages concurrents du littoral | Outil interne |
| 44 | Décaler une production selon l’électricité renouvelable disponible | Logiciel |
| 50 | Comparer des matériaux limitant le givrage | Guide pratique |
| 54 | Présenter le partage d’énergie entre véhicule et bâtiment | Maquette |
| 60 | Évaluer l’intérêt de batteries sodium-soufre pour la mobilité | Guide pratique |
| 63 | Présenter des récits publics d’amitié et de handicap depuis 1960 | Histoire locale |
| 70 | Faire visiter en réalité virtuelle un service de soins adapté aux enfants | Architecture |
| 72 | Associer des récits environnementaux à des lieux sur une carte | Éducation à l’environnement |
| 77 | Simuler les effets des inégalités dans une classe | Jeu de société |
| 81 | Reconstituer l’évolution de sites archéologiques endommagés à partir d’archives | Atlas |
| 89 | Choisir des solutions sobres pour conserver une collection | Guide pratique |
| 96 | Documenter les transformations du travail nocturne en ville sans identifier les personnes | Étude |
| 97 | Expliquer les recommandations d’agents IA pour un quartier bas carbone | Outil interne |
| 99 | Comparer les dates de floraison entre ville et campagne | Observatoire |
| 100 | Anticiper les pics d’aérosols avec un modèle entraîné sur des relevés publics | Climat |
| L02 | À Allenc, les bénévoles du foyer rural oublient qui doit assurer la permanence. On veut un planning. | Lozère |
| L03 | Je veux monter un réseau de trains miniatures très détaillé par passion. | Modélisme ferroviaire · Réseau ferroviaire miniature · Une maquette à tester |
| L04 | Je souhaite rendre mon salon plus confortable avec un coin lecture. | Une maquette à tester |
| L06 | Je veux ouvrir un salon de thé dans mon village et vérifier si je peux en vivre. | Entrepreneurial · Un budget validé |
| L07 | Dans mon quartier on voudrait cultiver ensemble un potager au rythme des saisons. | Une première récolte |
| L08 | Notre classe aimerait apprendre dehors en observant les arbres en forêt. | Élèves · Une séance pilote |
| L09 | Je collecte des notes pour une encyclopédie à moi, mais je ne sais pas programmer. | Programmation |
| L10 | Un club de sciences avec grands-parents et enfants dans la commune. | Enfants · Une séance pilote |
| L11 | Pour notre association dans l’Hérault je cherche une entraide entre jeunes adultes autistes, avec des coordonnées personnelles. | Autisme et inclusion |
| L14 | Au fablab je voudrais fabriquer un boîtier sur mesure et apprendre l’impression 3D. | Impression 3D · Un premier objet fonctionnel |
| L15 | Avec un LLM sur mon ordinateur je veux tester un assistant documentaire sans cloud en local. Je maîtrise la programmation. | En local · Programmation |
