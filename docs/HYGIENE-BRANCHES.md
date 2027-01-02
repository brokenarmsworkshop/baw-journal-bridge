# Hygiène des branches · issue #28

**Suivi du 02/01/2027 · #37.** Les lignes 04, 05, 08, 16, 28, 29, 30, 41 et 43 ont été [archivées sans suppression](ARCHIVAGE-37.md). Le tableau conserve le relevé initial de #28.

Relevé public du **2 janvier 2027, 08 h 48 UTC**, avant création de `docs/28-hygiene-branches` (à conserver pour la présente PR jusqu’à décision du propriétaire). Référence `main` à `8e69ebb043ce4fd4cc153f2efb4884c0325835f1`. Application de [INFRA-DEV](INFRA-DEV.md).

**46 branches, 20 PR dont 14 ouvertes.** Aucune paire de têtes identiques, même en comparant les arbres Git. Les trois candidates concernent trois versions différentes. Aucune branche nommée candidate pour 0.6.23. La qualification du candidat unifié reste en #20.

## Décisions proposées

- **C** (2) — conserver les deux références stables.
- **C29** (15) — maintenir les 14 sources ouvertes et leur base supplémentaire 20 jusqu’au tri #29. Aucun choix de PR ici.
- **D** (20) — retrait envisageable après vérification pour 6 PR fusionnées et 14 anciens jalons dont l’historique existe ailleurs.
- **O** (4) — orphelines présumées, sans PR source ou cible ni mention exacte relevée dans les titres et corps des issues et PR. Conserver et identifier le mandat.
- **I** (5) — demander au propriétaire quels livrables ou travaux isolés garder. Maintenir en attendant.

« Retirer » propose une suppression par le propriétaire uniquement. Avant chaque lot, vérifier à nouveau les SHA, les bases de PR, les liens de livraison et les apports utiles. Sauvegarder les références et objets dans un bundle Git vérifié permettant la restauration sous les mêmes noms. Contrôler que les descendants censés préserver le travail resteront disponibles après le lot. Suspendre au moindre écart.

## Inventaire

Les numéros sans # désignent les lignes. **PR** indique la source, puis la cible si différente de main. B = ouverte en brouillon, R = ouverte hors brouillon, F = fusionnée hors brouillon, — = sans PR source. **Retard/avance** compte les commits exclusifs à main puis à la branche. 0/0 = à jour, n/0 = en retard et incluse, n/m avec m positif = tête non intégrée. Seules 06 et 45 sont strictement incluses. **Suite** donne les descendants les plus proches parmi les branches recensées. **U** compte les commits absents de toutes les autres branches.

| ID | Branche | Dernier commit UTC · SHA | PR | Retard/avance | Suite | U | Classe | Proposition et motif |
|---|---|---|---|---:|---|---:|---|---|
| 00 | `candidate-0.6.12-q000` | 2026-12-09 · `7c78c89085ef` | — | 104/3 | 01, 29 | 0 | D | Retirer après clôture de la qualification, historique repris par 01, 29. |
| 01 | `candidate-0.6.13-q000` | 2026-12-09 · `2733a3da21b6` | — | 104/5 | 02, 30 | 0 | D | Retirer après clôture de la qualification, historique repris par 02, 30. |
| 02 | `candidate-0.6.14-q000` | 2026-12-09 · `81902b089c07` | — | 104/8 | 31 | 0 | D | Retirer après clôture de la qualification, historique repris par 31. |
| 03 | `consolidation/p0-20` | 2026-12-13 · `40d372bd533e` | #22 B | 85/5 | — | 5 | C29 | Garder pour #20. #22 déclare reprendre #3 à #18, équivalence à vérifier. |
| 04 | `delivery/lab-0623-f5e1391` | 2026-12-11 · `8c6b3ead9c7c` | — | 104/34 | — | 1 | I | Garder le ZIP issu de 26 jusqu’à identification du livrable de référence. |
| 05 | `design/arche-015` | 2026-12-14 · `14e1a6c8a24e` | — | 86/10 | — | 5 | O | Garder les cinq commits propres au design avant rattachement à une issue. |
| 06 | `docs/27-portage-baw` | 2026-12-28 · `ce8fb397dfc9` | #31 F | 3/0 | 07, 27, 42 | 0 | D | Retirer après contrôle du résultat de #31 dans main. |
| 07 | `docs/32-credits-visuels-ia` | 2026-12-28 · `68f836339308` | #33 F | 2/1 | — | 1 | D | Retirer après contrôle du résultat de #33 dans main. |
| 08 | `docs/a00-doctrine-bridge` | 2026-12-14 · `97d64c7c2f86` | — | 86/22 | — | 22 | O | Identifier une issue pour les 22 commits de doctrine avant toute clôture. |
| 09 | `docs/public-bridge-demo` | 2026-12-12 · `a658d2f86b8d` | #13 B | 89/5 | — | 5 | C29 | Garder la démo pour revue, cinq commits propres. |
| 10 | `docs/public-progress` | 2026-12-12 · `0cdfd1534bfa` | #16 F | 88/1 | — | 1 | D | Retirer après contrôle du résultat de #16 dans main. |
| 11 | `docs/public-sparkie` | 2026-12-12 · `ec2779be13fa` | #15 F | 89/1 | — | 1 | D | Retirer après contrôle du résultat de #15 dans main. |
| 12 | `docs/public-vision-livret-v05` | 2026-12-13 · `9b12c593a4f9` | #21 F | 86/5 | 05 | 0 | D | Retirer après contrôle de #21 et des références du design 05. |
| 13 | `docs/sparkie-transparence-storyboard` | 2026-12-14 · `c384753885b3` | #23 B | 85/36 | — | 36 | C29 | Garder le storyboard distinct de la consolidation #20. |
| 14 | `feat/24-univers` | 2026-12-17 · `a3018d36b66d` | #25 B | 85/54 | — | 54 | C29 | Garder pour #24, série indépendante de la pile #11. |
| 15 | `feat/carte-reprise-parcours` | 2026-12-17 · `e5c011b1b9cd` | #26 B → 21 | 104/54 | — | 13 | C29 | Garder la suite de #18, distincte de la recette 43. |
| 16 | `fix/0.6.23-recette-dialogues-consolidee` | 2026-12-10 · `941308ddad91` | — | 104/33 | — | 2 | O | Comparer les deux commits propres à #22 avant de retirer cette variante de 17. |
| 17 | `fix/bjb-fix-0001-dialogue-stabilisation` | 2026-12-09 · `c0722b4e535e` | #3 R → 20 | 104/31 | 16, 25 | 0 | C29 | Garder la base de #5, comparer avec #2 et #22. |
| 18 | `fix/bjb-fix-0017-git-ia` | 2026-12-08 · `5bcd012d3217` | #1 B | 109/1 | — | 1 | C29 | Garder pour #1, vérifier le correctif isolé avant tout rebasage. |
| 19 | `fix/bjb-fix-0018-dialogue-persistence` | 2026-12-09 · `8352f8a68320` | #2 B → 20 | 104/31 | — | 1 | C29 | Garder la variante sœur de 17, vérifier son apport face à #3. |
| 20 | `fix/dialogue-registry-0623` | 2026-12-09 · `0ef9bd912abc` | — | 104/30 | 17, 19 | 0 | C29 | Garder la base commune de #2 et #3 tant que nécessaire. |
| 21 | `fix/issue-11-parcours-invite` | 2026-12-12 · `8485528b966f` | #18 B → 22 | 104/41 | 15, 43 | 0 | C29 | Garder pour #11, base de #26 et ancêtre de 43. |
| 22 | `fix/issue-11-premier-acquis` | 2026-12-12 · `9a14385003c8` | #17 B → 24 | 104/39 | 21 | 0 | C29 | Garder pour #11, base de #18. |
| 23 | `fix/issue-11-rec-navigation` | 2026-12-11 · `eb9dbd0859d0` | #12 B → 26 | 104/36 | 24, 41 | 0 | C29 | Garder pour #11, base de #14 et ancêtre de 41. |
| 24 | `fix/issue-11-sparkie-accueil` | 2026-12-12 · `13fee65d0f20` | #14 B → 23 | 104/37 | 22 | 0 | C29 | Garder pour #11, base de #17. |
| 25 | `fix/issue-4-dialogue-registry` | 2026-12-10 · `8d5993d18f9b` | #5 B → 17 | 104/32 | 26 | 0 | C29 | Garder pour #4, base de #7. |
| 26 | `fix/issue-6-dialogue-qualification` | 2026-12-10 · `f5e13910fa02` | #7 B → 25 | 104/33 | 04, 23 | 0 | C29 | Garder pour #6, base de #12 et source de 04. |
| 27 | `infra-dev-gouvernance` | 2027-01-02 · `a876d828cbba` | #35 F | 2/1 | — | 1 | D | Retirer après contrôle du résultat de #35 dans main. |
| 28 | `lab-0.6.11` | 2026-12-09 · `094021e0a7c9` | — | 105/1 | — | 1 | I | Vérifier le commit isolé du laboratoire initial avant clôture. |
| 29 | `lab-0.6.12` | 2026-12-09 · `b3e2a9282838` | — | 104/4 | — | 1 | I | Vérifier le commit isolé absent du candidat 00 avant clôture. |
| 30 | `lab-0.6.13` | 2026-12-09 · `46242ebde1ba` | — | 104/6 | — | 1 | I | Vérifier le commit isolé absent du candidat 01 avant clôture. |
| 31 | `lab-0.6.14` | 2026-12-09 · `2fcf68f36c60` | — | 104/9 | 32 | 0 | D | Retirer en fin de cycle, historique repris par 32. Vérifier le renvoi de la feuille de route. |
| 32 | `lab-0.6.15` | 2026-12-09 · `0497e4deb0ee` | — | 104/11 | 33 | 0 | D | Retirer en fin de cycle, historique repris par 33. |
| 33 | `lab-0.6.16` | 2026-12-09 · `4e093612640e` | — | 104/13 | 34 | 0 | D | Retirer en fin de cycle, historique repris par 34. |
| 34 | `lab-0.6.17` | 2026-12-09 · `d983ff292b17` | — | 104/14 | 35 | 0 | D | Retirer en fin de cycle, historique repris par 35. |
| 35 | `lab-0.6.18` | 2026-12-09 · `b468b4ded1e6` | — | 104/16 | 36 | 0 | D | Retirer en fin de cycle, historique repris par 36. |
| 36 | `lab-0.6.19` | 2026-12-09 · `ee3e06eddda8` | — | 104/17 | 37 | 0 | D | Retirer en fin de cycle, historique repris par 37. |
| 37 | `lab-0.6.20` | 2026-12-09 · `cbced2e5caad` | — | 104/19 | 44 | 0 | D | Retirer en fin de cycle, historique repris par 44. |
| 38 | `lab-0.6.21` | 2026-12-09 · `7d8f11a494fc` | — | 104/21 | 39 | 0 | D | Retirer en fin de cycle, historique repris par 39. |
| 39 | `lab-0.6.22` | 2026-12-09 · `9b73e0fc0a24` | — | 104/23 | 40 | 0 | D | Retirer en fin de cycle, historique repris par 40. |
| 40 | `lab-0.6.23` | 2026-12-09 · `96903f03af8d` | — | 104/29 | 20 | 0 | D | Retirer en fin de cycle, historique repris par 20. |
| 41 | `lab-sparkie-facettes` | 2026-12-12 · `20fd439d603d` | — | 104/49 | — | 13 | I | Vérifier la référence de #32 et transférer les 13 commits utiles avant clôture. |
| 42 | `main` | 2027-01-02 · `8e69ebb043ce` | — | 0/0 | — | 2 | C | Conserver et protéger la branche de référence. |
| 43 | `recette/carte-invite` | 2026-12-13 · `c8aae2d17220` | — | 104/44 | — | 3 | O | Rattacher la recette à une issue et comparer ses trois commits propres à 15. |
| 44 | `ref/dialogues-balises-0621` | 2026-12-09 · `947694338181` | — | 104/20 | 38 | 0 | D | Retirer après vérification des liens de recette, historique repris par 38. |
| 45 | `v0.4.3` | 2026-12-08 · `cdaa05e2eb7f` | — | 129/0 | 00, 03, 06, 08, 09, 10, 11, 12, 13, 14, 18, 28 | 0 | C | Conserver sans déplacement, instantané imposé par VERSIONING.md. |

## Dépendances à transmettre à #29

- #2 et #3 partent de 20. Leurs têtes diffèrent sur 16 fichiers. #5 cible #3. Les trois branches fix/bjb-* ont bien une PR ouverte.
- Dans l’ordre base → dérivée, #3 → #5 → #7 → #12 → #14 → #17 → #18 → #26. Les quatre sources liées à #11 forment des étapes successives. Vérifier les bases avant tout changement. #22 annonce une reprise de #3, #5, #7, #12, #14, #17 et #18 sur une autre histoire. Comparer les apports avant d’envisager un remplacement.
- #1, #13, #23 et #25 ciblent directement main. Les lignes 04, 16, 41 et 43 sont des dérivations hors PR à prendre en compte avant de clore le cycle.

## Reproduire et contester le relevé

1. Comparer `git ls-remote --heads origin` aux références d’un clone nu du dépôt public et à la liste GitHub paginée. Utiliser les SHA du tableau si les branches ont bougé. Date du committeur convertie en UTC depuis `git log -1 --format=%ct SHA`.
2. Pour chaque tête H, calculer `git rev-list --left-right --count MAIN...H`. Comparer les ensembles de `git rev-list H` deux à deux. Pour Suite, retenir les sur-ensembles stricts sans intermédiaire. Pour U, soustraire l’union des autres ensembles. Comparer les arbres avec `git rev-parse H^{tree}` et les variantes avec `git diff --shortstat 8352f8a c0722b4`. Une inclusion historique ne garantit pas la conservation fonctionnelle.
3. Rechercher toutes les PR GitHub du dépôt, tous états, et joindre par branche source et SHA. Contrôler cible, état, brouillon et fusion. Les résultats de fusion de #15, #16, #21, #31, #33 et #35 sont ancêtres de main ou égaux à main. Seule #31 y conserve aussi sa tête. Une fusion condensée peut changer les identifiants. Sans PR fusionnée ni inclusion, aucune fusion démontrée. Les reprises manuelles et les références externes ou en commentaires restent possibles.

## Réglages proposés au propriétaire

Dans Settings → Rulesets ou Branches, vérifier les règles effectives. Le constat de décembre ne certifie pas les protections actuelles.

- Sur main, imposer la PR, une approbation indépendante renouvelée après modification et la résolution des discussions. Interdire suppression et push forcé. Restreindre les mises à jour au propriétaire si disponible, sinon limiter les droits d’écriture. Vérifier qu’un relecteur habilité peut approuver. Revue contradictoire Mistral puis fusion manuelle par le propriétaire.
- Sur la seule `candidate-0.x.y-q000` de chaque version active, bloquer les réécritures et suppressions pendant la qualification. Exiger les contrôles de recette dès qu’ils sont opérationnels. Clore ou absorber l’essai précédent avant remplacement. Pour chaque lab, fixer la clôture du cycle et transférer le travail vivant avant retrait.
