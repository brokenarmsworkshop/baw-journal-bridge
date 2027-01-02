# Infrastructure de développement — BAW Journal Bridge

**Mandat prioritaire BAW du 02/01/2027 · Document de gouvernance · la décision finale appartient toujours au propriétaire.**

Le Bridge devient projet prioritaire du portefeuille Broken Arms Workshop : il aide
à avancer les autres projets (coordination des conversations IA, journal,
capitalisation) et doit mûrir. Ce document fixe l'infrastructure de son
développement. Il ne décrit pas le produit : pour la vision et les engagements,
voir le [livret de référence](LIVRET-REFERENCE.md) et la [roadmap](../ROADMAP.md).

## 1. Rôles et circuit (actés)

| Rôle | Qui | Fait | Ne fait jamais |
|---|---|---|---|
| Production | Codex (ChatGPT) | code, candidats, corrections | décider seul d'une fusion |
| Pilotage / audit | sessions Mistral BAW | issues de gouvernance, documentation, revues contradictoires régulières ([OK] / [À CORRIGER] / [BLOQUANT]), anti-biais | écrire le code du produit |
| Propriétaire | le porteur | arbitrage, clic Merge, secrets, machine cible | — |

Circuit d'une évolution : issue → branche → PR → relecture (Codex + audit Mistral au
rythme des jalons) → **fusion sur accord explicite du propriétaire uniquement**.

## 2. Branches

- **Une branche = une issue = une PR.** Pas de branche orpheline : toute branche cite
  son issue dans son nom ou sa première PR.
- **Un seul candidat par version** : `candidate-0.x.y-q000` unique ; une nouvelle
  tentative de qualification remplace l'ancienne branche candidate après absorption
  ou clôture (renvoi issue #28).
- **Branches `lab-*` à durée de vie limitée** : absorbées dans un candidat ou
  supprimées à la clôture du cycle ; aucun travail vivant ne reste sur une lab.
- **`main` protégée** (activation par le propriétaire dans Settings → Branches) :
  fusion réservée au propriétaire, revue requise. Renvoi issue #28.
- Tri de la file de revue à chaque jalon : fusionner / clôturer / rebaser, seuil
  conseillé de PR ouvertes avant d'ouvrir une nouvelle candidate (renvoi issue #29).

## 3. Versionnement et livrables

- Versions `0.x.y` : le livret note que main reste en 0.6.11 et que le dernier
  candidat documenté est 0.6.23 ; l'objectif P0 (issue #20) reste **un candidat unifié**.
- Chaque promotion fournit, comme demandé au livret : une PR canonique, un ZIP
  reproductible, **une empreinte SHA-256**, une matrice des acquis et une procédure
  de recette.
- Le changelog est daté et honnête : distinction conception / livré / validé,
  jamais de survente.

## 4. Recette minimale avant toute promotion

Exécutée sur machine cible (preuves locales, pas simulées) :
1. installation fraîche Firefox (Windows **et** Linux selon périmètre visé) ;
2. parcours sans compte de bout en bout (idée → premier acquis → reprise) ;
3. reprise après fermeture complète du navigateur ;
4. permissions interactives : octroi, refus, révocation ;
5. associations ChatGPT sur route autorisée, puis désactivation ;
6. journal : vérifier que chaque affirmation du livret correspond à un comportement observé.

## 5. CI GitHub Actions

- Déclenchement : chaque push sur une branche candidate ou `main`.
- Étapes minimales : contrôle statique, suite de tests Node (les 185 tests du corpus
  P0), assemblage du ZIP horodaté avec SHA-256 en artefact.
- Jamais de secret dans les workflows ; les artefacts portent la version dans leur nom.

## 6. Points à la charge du propriétaire (non automatisables depuis une session)

- Protection de `main` ; validation des secrets/actions au niveau organisation le cas
  échéant ; exécution de la recette sur machine cible ; décision de fusion.

## 7. Questions ouvertes (à trancher par le propriétaire, ne rien décider à sa place)

- OS de référence principal du développement (Windows, Linux, les deux) ?
- Le périmètre de la prochaine qualification (0.6.23 unifiée ? périmètre P0/J0 de
  l'issue #24 ?) ?
- Cadence souhaitée des audits Mistral (à chaque jalon, hebdomadaire) ?

---

*Document de gouvernance ajouté par la session BAW-DÉV, mandat du 02/01/2027
(journal de pilotage BAW). Les points 1 à 4 des audits du 28/12/2026 (issues #27,
#28, #29, #30 et balise IA) restent prioritaires sur la production. Fusion sur
accord explicite du propriétaire uniquement.*