# Corpus de référence · Fin de la première phase

[Grille des 512 scénarios](audit-512.csv) · [Registre des amendements](amendements.csv) · [Protocole](PROTOCOLE.md) · [Sources sociales](INITIATIVES.md)

## Quatre lots, quatre usages

| Lot | Taille | Ce que le lot permet de vérifier | Limite |
|---|---:|---|---|
| Catalogue interne | 197 | Accès aux intitulés connus et à leur domaine | La phrase reprend le titre exact |
| Adaptations CORDIS | 100 | Passage de l’intention à un domaine et à un objet | Les règles ont été ajustées sur ces idées |
| Formulations libres | 15 | Ambiguïtés, contexte, appuis et contraintes | Plus de champs attendus et peu de cas |
| Initiatives sociales et environnementales | 200 | Quatre familles de 50 projets | Cibles éditoriales et couverture inégale des sous-thèmes |

Les 512 lignes sont des scénarios de test. Il ne faut ni additionner les pourcentages ni compter les relectures Firefox comme de nouveaux projets. Une fiche complète indique que les choix cibles ont été retrouvés. Elle peut encore contenir des pistes inutiles.

## Revue proposée

1. **Lire l’idée seule.** Faire expliciter par deux lecteurs le besoin, le public, le domaine et les formes possibles. Indiquer ce qui demeure inconnu. Ne demander aucune information personnelle pour compléter un scénario.
2. **Comparer avec les premières propositions.** Relever les choix pertinents, les intrus, les exclusions ignorées et les confusions entre domaine, objet, moyen et compétence. Noter séparément les résultats de la recherche assistée.
3. **Classer l’écart.** Terme absent, synonyme manquant, mauvais classement, mauvaise rubrique, cible discutable ou information non formulée. Une question courte vaut mieux qu’une supposition sur le public ou l’identité d’une personne.
4. **Décider et tracer.** Ajouter une ligne dans le registre en reprenant la référence de la grille. Indiquer la justification, une alternative recevable, un contre-exemple et la décision. Les deux premières propositions sont ouvertes. Aucune cible modifiée.
5. **Rejouer.** Conserver les résultats du jeu initial. Pour une cible révisée, publier séparément le résultat de la nouvelle version. Comparer les gains, les pertes et les suggestions non pertinentes par lot. Vérifier les exclusions et la recherche avec des formulations absentes des exemples de développement.

## Suite proposée

- Examiner d’abord les deux cibles discutables puis les 15 récits libres. Contrôler aussi les réussites afin de repérer les rapprochements trompeurs.
- Revoir le médico-social, les discriminations et les milieux naturels avec des personnes du domaine. Les cas portant directement sur des discriminations sont peu nombreux.
- Mesurer avec des personnes les hésitations, les corrections, les retours et la compréhension de la fiche. Ces mesures n’existent pas dans le pilote automatisé.
- Pour chaque extension future, conserver un lot inédit à évaluer avant tout ajustement. Les contrôles de citoyenneté, de souveraineté numérique et d’éducation aux médias restent distincts des 512 cas.
- Garder le retour au classement antérieur disponible. Toute fusion demeure soumise à A00.

## Intégrité et mise à jour

La grille est dérivée des traces et peut être régénérée. Les décisions humaines restent dans le registre séparé. Les empreintes portent sur les entrées de référence et non sur les scores. Avant une évolution, conserver le commit de référence et vérifier les empreintes depuis la racine.

```sh
sha256sum -c docs/24/recette/corpus.sha256
python3 tests/parcours24/audit_corpus.py
```

La commande Python rapproche les entrées des traces archivées et régénère la grille. Elle ne relance pas le navigateur. Les procédures de simulation sont dans les deux protocoles liés en tête de page.
