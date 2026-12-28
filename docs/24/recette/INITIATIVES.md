# Corpus 02 · Initiatives sociales et environnementales

[Explorer le rapport hors ligne](Initiatives.html) · [Table des 200 adaptations et sources](200-initiatives.csv) · [Cibles figées](../../../tests/parcours24/solidarites.json) · [Traces des deux campagnes](traces-sociales.json.gz)

## Constitution du corpus

| Répertoire | Liens de fiches recensés | Retenus | Apport |
|---|---:|---:|---|
| [La France s’engage](https://fondationlafrancesengage.org/nos-laureats-par-promotions/) | 267 | 120 | Projets associatifs, santé, inclusion et accès aux droits |
| [Avise](https://www.avise.org/portraits) | 167 | 31 | Économie sociale et solidaire, coopération locale, activités de proximité |
| [Centre de ressources pour l’adaptation au changement climatique](https://www.adaptation-changement-climatique.gouv.fr/s-inspirer/projetotheque) | 208 | 49 | Retours d’expérience territoriaux, littoral, milieux naturels et adaptation |

Les index publics fournissent 642 adresses candidates avant dédoublonnage des initiatives. Les liens source de chaque cas sont conservés avec le titre de la fiche consultée. Le projet de pépinière urbaine de [Pépins Production](https://www.avise.org/portraits/pepins-production) complète les 49 projets d’adaptation dans le lot nature.

Les idées sont des propositions originales à petite échelle inspirées des initiatives. Les cibles sont des choix éditoriaux du Bridge. Les fiches proviennent de plusieurs années. La sélection est raisonnée, sans prétention de représentativité statistique. Les adresses, les titres et les phrases retenus sont distincts au sein de ce corpus. Une même famille de solutions peut revenir dans plusieurs contextes. Aucune situation personnelle réelle n’est requise.

## Quatre angles de lecture

- **S001 à S050** · Autonomie, proches aidants, handicap, enfance, santé mentale et accès aux soins. [Banlieues Santé](https://fondationlafrancesengage.org/portfolio/banlieues-sante/) permet de distinguer médiation de proximité et offre de soins.
- **S051 à S100** · Vivre ensemble, réciprocité, lieux partagés, bénévolat, démocratie et lien entre générations.
- **S101 à S150** · Égalité et obstacles à la participation. Seuls trois scénarios ont pour cible principale « Lutte contre les discriminations ». [CoExist](https://fondationlafrancesengage.org/portfolio/collectif-dassociations-coexist/) aborde les stéréotypes racistes et antisémites, [La Cravate Solidaire](https://fondationlafrancesengage.org/portfolio/la-cravate-solidaire/) les obstacles liés à l’apparence en entretien. Le lot comporte aussi des réponses à des inégalités de ressources, à des difficultés d’accès ou à des violences. La seule mention d’un public ne suffit pas à caractériser une discrimination.
- **S151 à S200** · Écosystèmes, agriculture, risques et adaptation des lieux de vie. [Les tourbières du Jura](https://www.adaptation-changement-climatique.gouv.fr/s-inspirer/projetotheque/rehabiliter-les-tourbieres-du-jura-pour-faire-face-aux-secheresses) illustrent un projet de restauration écologique. La source climatique favorise les enjeux d’adaptation. La protection des espèces et la biodiversité marine méritent un corpus complémentaire.

### Références de contrôle sur les discriminations

Trois publications du Défenseur des droits apportent des situations et des distinctions pour la revue humaine. Elles sont hors échantillon.

- [Jeunesses et discriminations fondées sur l’origine](https://www.defenseurdesdroits.fr/jeunesses-et-discriminations-fondees-sur-lorigine-repondre-limperatif-degalite-1070)
- [19e baromètre sur les perceptions des discriminations dans l’emploi](https://www.defenseurdesdroits.fr/19e-barometre-sur-les-perceptions-des-discriminations-dans-lemploi-1267)
- [Genre et origine supposée sur deux plateformes collaboratives](https://www.defenseurdesdroits.fr/eclairages-les-discriminations-en-raison-du-genre-et-de-lorigine-supposee-sur-deux-plateformes-157)

## Mesure

Le commit a451379 fige la version issue des 100 innovations. Le commit 301d26c ajoute les 200 idées et cibles avant la première simulation. Le pilote Chromium teste deux chemins par idée, avant puis après extension du dictionnaire. Le mode court cherche les libellés exacts parmi les premiers boutons. Le guidé connaît les réponses et recourt aux options étendues et à la recherche. Un cas complet exige les trois libellés de domaine, objet et résultat dans leurs rubriques. Les choix proposés en trop ne sont pas pénalisés. Aucun diagnostic individuel ni aucune qualification juridique ne peuvent être déduits de ce test.

Pour reproduire, utiliser le même environnement que dans le [protocole](PROTOCOLE.md). Pour le comparatif courant, lancer la première commande sur 2b74666 et la deuxième sur la version enrichie en conservant le même dossier temporaire. La troisième régénère les livrables. Pour la toute première mesure, utiliser 301d26c puis 2b74666.

```sh
python3 tests/parcours24/run.py solidarites chromium > "$D/avant.jsonl"
python3 tests/parcours24/run.py solidarites chromium > "$D/apres.jsonl"
python3 tests/parcours24/rapport_social.py "$D/avant.jsonl" "$D/apres.jsonl"
```

## Résultat de la première itération

| Famille | Court initial | Court enrichi | Guidé initial | Guidé enrichi |
|---|---:|---:|---:|---:|
| Médico-social et autonomie | 1 | 13 | 9 | 50 |
| Vivre ensemble | 1 | 6 | 12 | 50 |
| Égalité et lutte contre les discriminations | 0 | 10 | 5 | 50 |
| Nature et adaptation | 6 | 14 | 34 | 50 |
| **Ensemble** | **8** | **43** | **60** | **200** |

Dans les listes courtes, les 157 écarts restants incluent 128 objets et 108 domaines manquants, avec 79 cas où les deux manquent. Aucune fiche complète perdue. Seul le résultat initial mesure le transfert vers ce nouveau corpus. Le second passage inclut les libellés attendus dans le répertoire.

La page générale de la projetothèque renvoyait HTTP 503 au contrôle final. Les 49 pages individuelles ont été consultées pendant la sélection. Utiliser leurs liens dans le rapport ou le [plan du site](https://www.adaptation-changement-climatique.gouv.fr/sitemap.xml). Les adaptations du rapport sont accessibles sans requête externe tant qu’on n’ouvre pas un lien source.

## Passe « Vivre ensemble »

La référence est 2b74666. Parmi les 44 cas incomplets en court, 21 ne retrouvaient ni le domaine ni l’objet, 12 manquaient seulement du domaine et 11 seulement de l’objet. Les cibles des 50 fiches S051 à S100 restent identiques. La comparaison de la liste de choix et du portrait s’appuie sur les mêmes deux parcours par fiche.

| Sur 50 | Avant | Après |
|---|---:|---:|
| Domaine exact en court | 17 | 49 |
| Objet exact en court | 18 | 50 |
| Fiche complète en court | 6 | 49 |
| Fiche complète en guidé | 50 | 50 |

Les 100 traces de ce groupe concordent entre Firefox et Chromium. Le score mesure la disponibilité de choix précis après ajustement sur ces exemples, sans mesurer la facilité d’usage pour une personne qui découvre le sujet. L’unique écart S083 concerne un café de quartier visant à rompre la solitude des aînés. Les réponses « Lien social » et « Vie de quartier » sont cohérentes. La cible « Lien intergénérationnel » gagnerait à être confirmée en demandant qui fréquente le café.

Les cas complémentaires de citoyenneté, de souveraineté numérique et d’éducation aux médias ont leur propre contrôle. Ils ne modifient pas les 200 cibles.

```sh
python3 tests/parcours24/run.py solidarites firefox 'Vivre ensemble' > "$D/vivre-firefox.jsonl"
python3 tests/parcours24/citoyennete.py
python3 tests/parcours24/indices.py
node tests/parcours24/connecteurs.cjs
```
