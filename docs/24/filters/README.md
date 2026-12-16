# Répertoires croisés du Bridge

Dans Rencontre, ouvrir le recueil, puis « Explorer le répertoire par famille ». La recherche accepte un mot ou plusieurs fragments, sans distinguer accents et casse. Les mots associés ouvrent une famille. Les résultats professionnels sont proposés à partir de trois caractères en recherche globale ou directement dans leur source. Les résultats sont paginés. Confirmer une destination pour la retenir. Une recherche infructueuse oriente vers les rubriques existantes. Elle ne modifie ni le vocabulaire partagé ni la fiche.

## Trois lectures complémentaires

- **Bridge** — 48 familles dans `repertoire.txt`. Une ligne par famille, sept colonnes séparées par une barre verticale. Univers, domaine, mots associés, projets, pratiques, compétences et rôles. Les points-virgules séparent les choix. Les termes associés facilitent la découverte sans équivalence automatique. Les projets sont des exemples et les rôles émergents des propositions éditoriales. `facettes.txt` complète les 25 rubriques, sans imposer leurs termes dans la liste courte.
- **ROME** — métiers, domaines professionnels, savoirs, macro-compétences et compétences. Les appellations sont des clés de recherche. Les liens métier–compétence ou savoir sont issus du bloc 5 et des identifiants OGR. La rubrique personnelle distingue les acquis des besoins. Un métier associé ne prouve aucune aptitude.
- **NAF** — 85 divisions présentes dans la correspondance France Travail avec les métiers. Ce sous-ensemble décrit l’activité économique. Il ne couvre ni toute la NAF ni les centres d’intérêt. Aucun code administratif ne peut être attribué à partir de cette sélection.

Un rapprochement Bridge–ROME par recherche commune ne constitue pas une équivalence officielle. Les liens NAF–métier et métier–compétence sont consultables sans ajout automatique. Le répertoire est local. L’index de recherche élargi reste distinct du lexique de détection automatique du récit. Le texte de la requête n’est pas enregistré avec la fiche. Les réponses confirmées le sont à la demande. La carte résume les grands référentiels pour éviter de déplier des dizaines de milliers de nœuds.

## Source et reproduction

France Travail, [Répertoire opérationnel des métiers et des emplois](https://www.data.gouv.fr/datasets/repertoire-operationnel-des-metiers-et-des-emplois-rome), [Licence Ouverte](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). Extraction [CSV v463](https://api.francetravail.fr/api-nomenclatureemploi/v1/open-data/csv), archive datée du 11 décembre 2026. SHA-256 de l’archive source `df8f0effa686fe8df6df6edfa0144b7ffef1999889f6022c02c964903fa098ad`. Transformations Bridge : sélection de colonnes, nettoyage des espaces, dédoublonnage des libellés, regroupement des chemins et index des relations. Les identifiants numériques internes à l’index ne sont pas des codes officiels.

Depuis la racine, `python docs/24/filters/build.py` reconstruit Rencontre hors ligne avec le fichier dérivé `rome.json.gz`. Pour renouveler la source, exécuter au préalable `python docs/24/filters/import_rome.py chemin-archive.zip` et contrôler schémas, licence, version, relations et empreinte. Les résultats de recherche ne doivent jamais être réinjectés dans le dictionnaire sans revue. Tester avec recherche24.py, repertoire24.py et audit24.py dans tests.
