# Tri de la file de revue · #29

**Proposition du 02/01/2027 à arbitrer par le propriétaire.** Qualifier 0.6.23 dans #20 avant le prologue J0 de #24. Retenir la consolidation #22 comme source unique de travail. Suspendre toute promotion tant que R13 et R06 restent ouverts.

## File avant la PR de tri

14 PR ouvertes, dont 13 brouillons. Seule #3 est hors brouillon. #13 figure dans la file et #33 est fusionnée. Les décisions ci-dessous sont proposées, sans changement des PR ni des branches. La cible désigne la branche source de la PR indiquée. « Registre » désigne `fix/dialogue-registry-0623`.

| PR · tête | Cible | Décision proposée | Motif et condition |
|---|---|---|---|
| #1 · 5bcd012 | main | DIFFÉRÉE | Configuration Git et préparation des chats en 0.6.9. Rattacher au contrôle des accès facultatifs de #20. Reprendre uniquement si la recette révèle un blocage. |
| #2 · 8352f8a | Registre | REMPLACÉE par #3 | Même base, solutions distinctes. Vérifier la persistance et les accès de #2 dans #22 avant clôture. |
| #3 · c0722b4 | Registre | REMPLACÉE par #22 | Stabilisation des associations reprise via #5. Contrôler la distinction entre dialogue associé, actif et suivi. |
| #5 · 8d5993d | #3 | REMPLACÉE par #22 | Registre #4. Vérifier la persistance sans doublon après réouverture. |
| #7 · f5e1391 | #5 | REMPLACÉE par #22 | Conserver les cas de conflit de fiche de #6. Rejouer sur le futur ZIP unique. |
| #12 · eb9dbd0 | #7 | REMPLACÉE par #22 | Socle #11. Rejouer REC-001 et REC-002 après création et navigation, puis après redémarrage. |
| #13 · a658d2f | main | DIFFÉRÉE | Démo publique à rattacher à #20 après recette. Aligner les deux README sur les fonctions observées. |
| #14 · 13fee65 | #12 | REMPLACÉE par #22 | Accueil local de #11. Vérifier le départ hors ligne sans compte, indépendamment du futur J0. |
| #17 · 9a14385 | #14 | REMPLACÉE par #22 | Premier acquis et reprise Markdown de #11. Exiger une preuve de conservation après réimport et nouvelle validation. |
| #18 · 8485528 | #17 | REMPLACÉE par #22 | Référence du parcours invité de #11. Comparer les trois fichiers produit divergents et conserver une voie sans compte. |
| #22 · 40d372b | main | INTÉGRÉE | Porter la consolidation #20 sur la branche candidate neuve décrite ci-dessous. Conserver ses tests et son historique d’écarts. |
| #23 · c384753 | main | DIFFÉRÉE | Scénario de présence et d’invocation à rattacher à #24 après qualification. Distinguer recherche visuelle et aide locale minimale. |
| #25 · a3018d3 | main | DIFFÉRÉE | Trois univers de #24. Repartir de la version qualifiée avant toute intégration J0. |
| #26 · e5c011b | #18 | DIFFÉRÉE | Carte enrichie à rattacher à #11 après #20. Préserver la référence #18 et isoler la reprise minimale de la dépendance graphique. |

## Pourquoi partir de #22

Relevé par `gh pr list --state open --limit 100 --json number,headRefOid,baseRefName,isDraft` et contrôle séparé de #33. Les SHA courts du tableau permettent de refaire les comparaisons dans un clone complet.

- Avec M = `872c00205edfe12f4637e9179a3eaebe71583c5a` et S = `40d372bd533e4023ac4f831808c1c784d4b1c5b0`, `git rev-list --left-right --count M...S` donne 87 et 5. Depuis la base commune `dda332d`, main n’a changé aucun fichier sous `extension/`. Préserver sa documentation récente et examiner les cinq commits de S dans l’ordre.
- `git diff --name-only 8485528 40d372b -- extension tests` donne trois fichiers produit (portable-journey.mjs, quest.html, quest.mjs) et trois tests. Cela rend la comparaison ciblée possible. La reprise annoncée de la pile ne prouve pas l’équivalence fonctionnelle.
- Entre #2 et #3, quatre fichiers de l’extension diffèrent (popup.mjs, quest-core.mjs, quest.mjs, tool-access.mjs). Le risque de perdre un comportement propre interdit une clôture sur le seul titre.
- Le [bilan de #22](https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/40d372bd533e4023ac4f831808c1c784d4b1c5b0/docs/p0/README.md) rapporte une perte de contenu après revalidation et réexport sur le ZIP testé sous Firefox Linux (R13). Le premier export reste intact. L’essai réel autorisé sous Windows (R06) reste à faire. Ces constats historiques n’ont pas été rejoués dans #29.

## Ordre proposé pour #20

1. **Arbitrer les 14 lignes.** Relever de nouveau têtes et bases. Suspendre les décisions concernées si elles ont changé. Conserver les branches et les SHA, y compris la base commune. Le propriétaire peut clore les cinq PR différées avec renvoi au suivi indiqué, #26 avant toute clôture de #18.
2. **Comparer avant de remplacer.** Construire une matrice par exigence et test de #2, puis #3 → #5 → #7 → #12 → #14 → #17 → #18 face à S. Pour chaque écart, décider entre reprise minimale et report tracé. Conserver les PR sources tant que leur apport reste incertain.
3. **Créer une seule candidate.** Après accord sur le seuil ci-dessous, vérifier la protection de main et l’absence de `candidate-0.6.23-q000`. Si elle existe, suspendre et identifier son mandat. Sinon partir du SHA de main revalidé après #29. Porter sur cette unique branche les changements utiles de S et les manques validés, sans rejouer en double la pile ni importer les ZIP historiques. Préserver la gouvernance de main. Ouvrir une seule PR #20 vers main. Lier #22 comme provenance et geler sa revue concurrente.
4. **Lever les blocages.** Trancher le canal et l’identité de l’extension (main 0.6.11, manifeste laboratoire 0.6.23 dans S), la migration et le retour arrière. Protéger l’acquis précédent avant revalidation, couvrir R13 par un test de non-régression et rejouer le cycle export, import, modification, validation, réexport. Conserver une sauvegarde indépendante.
5. **Recetter le même artefact.** Produire un ZIP reproductible avec version, commit et SHA-256. Exécuter les tests automatisés puis la [recette minimale](INFRA-DEV.md) sur machines cibles Linux et Windows. Vérifier installation fraîche, aide locale, voie sans compte, navigation #11, décision et premier acquis, reprise après fermeture complète, permissions accordées, refusées et révoquées. Séparer R06 sur route autorisée sous Windows, association volontaire puis désactivation. Si inaccessible, inscrire « non qualifié » et maintenir le blocage. Après toute correction, renouveler l’artefact et ses preuves.
6. **Statuer sur les remplacements.** Après validation de la matrice sur la candidate, faire confirmer chaque clôture par le propriétaire, dans l’ordre #2 puis #18, #17, #14, #12, #7, #5, #3, enfin #22. Lier la PR canonique et les preuves à chaque étape. Garder les branches. Aucune fusion intermédiaire de la pile.
7. **Promouvoir sur décision explicite.** Joindre matrice, preuves, limites, procédure de restauration et concordance avec le livret. Revue contradictoire Mistral, recette utilisateur puis décision de fusion du propriétaire sur la seule PR candidate. Ouvrir ensuite la séquence J0 de #24.

## Rituel à valider

À chaque jalon et chaque semaine, recompter les PR, vérifier les bases, noter le responsable de la décision et le prochain contrôle. Après clôture de #29 et report des cinq PR différées, limiter la file à neuf PR sources, toutes rattachées à #20, avant ouverture de la candidate. Aucune autre candidate pendant sa qualification. Le propriétaire fixe le seuil et tranche les exceptions.
