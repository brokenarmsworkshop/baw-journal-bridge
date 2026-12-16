# Pourquoi le parcours court échoue-t-il ?

Les 100 idées CORDIS reprennent les cibles fixées avant le premier essai. La référence est la variante B de fcf807d. Le pilote choisit le mot exact si le bouton apparaît. Il ne consulte ni recherche ni liste étendue en mode court. Un seul libellé absent suffit à faire échouer la fiche.

| Sur 100 projets | Avant | Après |
|---|---:|---:|
| Fiche complète | 21 | 99 |
| Domaine seul manquant | 7 | 1 |
| Objet seul manquant | 16 | 0 |
| Les deux manquants | 56 | 0 |

## Ce que mesure le test

Les intitulés du domaine et de l’objet doivent apparaître dans les propositions courtes et se retrouver dans la fiche. Une réponse manquée au début modifie parfois les choix suivants. La présence d’un résultat générique ou de données fictives ne compense pas une lacune. La réussite guidée vérifie que le mot est accessible en connaissant déjà la cible.

Deux difficultés se cumulent. Des expressions ordinaires comme « lacs » et « reboisement » étaient peu reliées au vocabulaire des domaines. Par ailleurs, « suivre » décrit une opération compatible avec plusieurs objets. Le classement propose des formes possibles à confirmer. Le test ne mesure ni le choix spontané ni la clarté perçue.

Le corpus a servi à ajuster le dictionnaire. Le score obtenu sur ces idées mesure la progression sur ces exemples, sans garantir le même taux sur des récits inédits. Les questions de planification disposent de tests séparés dans indices.py.

## Gains et pertes

| Lot | Mode | Avant | Après | Gains | Pertes |
|---|---|---:|---:|---:|---:|
| CORDIS | Court | 21 | 99 | 78 | 0 |
| CORDIS | Guidé | 100 | 100 | 0 | 0 |
| Libres | Court | 4 | 4 | 0 | 0 |
| Libres | Guidé | 15 | 15 | 0 | 0 |

## Cibles restant à examiner en parcours court

Les termes ci-dessous sont les attentes du scénario. Pour chaque objet implicite, demander quel support la personne souhaite produire avant de créer une règle supplémentaire.

| N° | Idée | Cibles manquantes |
|---|---|---|
| 36 | Illustrer la décomposition de l’eau dans un cours de physique | Énergie |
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
