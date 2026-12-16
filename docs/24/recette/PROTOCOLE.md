# Recette du portrait · 100 idées pour 2026

[Rapport autonome à ouvrir dans un navigateur](Recette-2026.html) · [Table des idées](100-idees-2026.csv) · [Traces JSON Lines compressées](traces.jsonl.gz)

[Comparaison avant et après correction](COMPARAISON.md) · Le rapport, les traces et le CSV présentent la dernière exécution. Les chiffres ci-dessous documentent la référence initiale conservée dans le commit aaf8e61.

[Diagnostic du parcours court et écarts résiduels](DIAGNOSTIC.md) · Comparaison à la variante B du commit fcf807d.

## Base de comparaison

Version fdb8425 de Rencontre.html. Les 312 scénarios sont joués deux fois sous Chromium 156. Les 100 idées externes sont également rejouées dans les deux modes sous Firefox 153. Les 200 traces Firefox correspondent aux traces Chromium, y compris les fiches et les essais. Total de 824 parcours automatisés à 390 × 844 avec réduction des mouvements.

| Cas | Listes courtes | Avec options et recherche |
|---|---:|---:|
| 100 adaptations CORDIS | 2 | 46 |
| 15 formulations libres | 1 | 14 |
| 197 entrées internes | 0 | 197 |

Une réussite exige la présence de chaque libellé cible exact dans sa rubrique. Les réponses supplémentaires ne sont pas pénalisées. Les lots ont des cibles différentes. Aucune moyenne globale. Ces chiffres ne mesurent ni la compréhension humaine, ni la précision sémantique, ni la réussite du projet.

| Cibles CORDIS | Court | Guidé |
|---|---:|---:|
| Domaine | 16/100 | 79/100 |
| Objet | 6/100 | 56/100 |
| Résultat | 100/100 | 100/100 |
| Données explicites ciblées | 17/17 | 17/17 |

Sur 54 fiches incomplètes après guidage, 11 manquent des deux libellés domaine et objet, 33 de l’objet seul et 10 du domaine seul. Les résultats utilisent six formulations connues du Bridge. Les données sont ciblées par quelques expressions explicites. Leur taux élevé est donc attendu. Une case vide signifie qu’aucune valeur n’a été observée pour ce champ.

## Origine et biais

[Commission européenne, CORDIS, Horizon Europe](https://cordis.europa.eu/data/cordis-HORIZONprojects-csv.zip). Titres, dates de début et identifiants conservés dans sources.json. Archive évolutive, empreinte SHA-256 contrôlée dans selection.py. Projets SIGNED avec début renseigné en 2026. Dix thèmes déterminés par expressions sur les titres, exclusions thématiques précisées dans le script, ordre par empreinte de l’identifiant avec graine BAW24v1-, dix entrées sans remise par thème. Un projet déjà retenu est exclu des thèmes suivants. Les idées françaises et leurs critères sont des adaptations éditoriales inspirées des titres. Les dates ne prouvent ni livraison ni succès. Le financement européen favorise la recherche et laisse de côté de nombreuses initiatives locales. Les cas libres complètent la couverture sans corriger statistiquement ce biais.

## Exécution

La cible est fixée avant le test. Le pilote repart d’une idée vide, saisit la phrase et clique sur les contrôles du parcours. Il passe les questions sans cible. En mode court il tente les premiers choix. En mode guidé il ouvre les options puis recherche le libellé attendu ou un mot prévu dans query. Il peut suivre le thème cible. Il ne parcourt pas toutes les pages. Cette aide suppose une connaissance du vocabulaire. Une absence peut provenir du classement, du contexte, du libellé ou du référentiel.

Le pilote passe à la hiérarchisation, tente trois étoiles pour la priorité ciblée et lit le portrait. Les besoins et compétences sont lus dans l’état du parcours. Dans les traces, runs contient le court puis le guidé. first conserve les suggestions initiales, detected les détections avant clic, trace la voie utilisée, path les étapes, observed les valeurs obtenues, sheet la fiche, trial l’essai et locked l’état désactivé du bouton de préparation. Cet état seul ne démontre aucune garantie de confidentialité.

## Prochaine revue

1. Vérifier les 6 occurrences de « Simulateur », les 6 de « Carte interactive » et les 4 de « Grille d’évaluation » manquées en guidé. Pour chaque écart, contrôler les synonymes et la rubrique avant d’ajouter un terme. Distinguer une équivalence, un résultat mal classé, une mauvaise affectation et une lacune.
2. Sur les 197 projets internes, le bon objet apparaît toujours une fois le domaine précis sélectionné. Tester la remontée des domaines depuis l’idée, avec contrôle des faux positifs sur salon de thé, salon professionnel et autres sens du mot salon. Le salon de thé reste en échec sur l’objet dans le lot libre.
3. Faire relire séparément l’essai et le critère proposé par deux personnes. Coder 0 hors sujet, 1 partiel, 2 vérifiable, arbitrer les désaccords et publier le nombre par note. Par exemple pour le cas 001, le contrôle d’accès ne vérifie pas la fidélité du résumé clinique. Utiliser uniquement des dossiers fictifs.
4. Figer les cibles pour comparer chaque version, consigner gains et régressions par identifiant, vérifier la conservation des 197 parcours guidés et rejouer sur un nouveau lot indépendant avant généralisation.

## Reproduction depuis la racine

Python 3, Playwright Python avec Firefox installé et Chromium dans /usr/bin/chromium. Les fichiers sources.json et idees.txt suffisent pour régénérer les cibles. Pour vérifier le tirage original, comparer la sortie de selection.py exécuté sur l’archive figée à sources.json.

```sh
set -e
T=tests/parcours24
D=$(mktemp -d)
python3 "$T/cibles.py"
python3 "$T/run.py" innovation chromium > "$D/inn.jsonl"
python3 "$T/run.py" innovation firefox > "$D/fx.jsonl"
python3 "$T/run.py" libres chromium > "$D/lib.jsonl"
python3 "$T/run.py" catalogue chromium > "$D/cat.jsonl"
python3 "$T/rapport.py" "$D"
python3 "$T/diagnostic.py"
git show aaf8e61:docs/24/recette/traces.jsonl.gz > "$D/base.gz"
python3 "$T/comparer.py" "$D/base.gz" docs/24/recette/traces.jsonl.gz > docs/24/recette/COMPARAISON.md
```

Le rapport est généré. Les chiffres du présent protocole sont le relevé initial à conserver pour comparaison.

## Critère proposé pour le prochain échantillon

Conserver le seuil de 95 fiches complètes sur 100 en parcours court. Le guidage mesure la disponibilité du vocabulaire et utilise les réponses attendues. Même le parcours court simule une personne qui sait reconnaître la cible parmi les propositions. Vérifier également les propositions hors sujet et la conservation des exclusions.

Après franchissement du seuil retenu, geler la version et constituer 200 nouvelles idées. Exclure les identifiants déjà utilisés ainsi que les reformulations d’une même idée. Fixer les cibles avant toute exécution et publier les résultats du premier passage avant correction. Les cas ajustés après examen des erreurs deviennent des cas de régression.

Les 312 phrases initiales ne contiennent ni + ni 🚫. L'ajout final des deux raccourcis est contrôlé à part avec `node tests/parcours24/connecteurs.cjs` et `python3 tests/parcours24/indices.py`.

## Comparaison des associations

[Résultats par scénario](ASSOCIATIONS.md) · [Données comparatives compressées](associations.json.gz). Le rapport HTML est actualisé à chaque campagne. Le bilan A/B archivé reste celui de fcf807d. Le nouveau bilan porte sur les 100 idées externes et les 15 cas libres. Les titres internes recopiés mot à mot sont exclus de cette comparaison. Lancer depuis la racine avec le commutateur actif.

```sh
D=$(mktemp -d)
python3 tests/parcours24/ab.py A > "$D/A.jsonl"
python3 tests/parcours24/ab.py B > "$D/B.jsonl"
python3 tests/parcours24/bilan_ab.py "$D/A.jsonl" "$D/B.jsonl"
node tests/parcours24/connecteurs.cjs
python3 tests/parcours24/indices.py
```

En recette humaine, alterner l’ordre A et B entre participants. Pour chaque tâche, relever les propositions jugées trompeuses, les retours et corrections, puis demander de reformuler le portrait et de signaler les erreurs. Revenir au témoin si la qualification recule ou que la confusion supplémentaire se confirme. Aucun de ces retours humains n’est simulé par le pilote.
