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

## IA et métiers émergents

[Répertoire CSV](metiers-avenir.csv) · 44 rôles et 88 exemples de compétences. Dans le recueil, dérouler « Explorer le répertoire par famille » puis choisir « IA et métiers émergents ». Chaque proposition permet de consulter sa source, de choisir un rôle, de déclarer un acquis ou de demander de l’aide. Le lien externe ouvre le site de la source à la demande. Les contenus de la fiche ne sont pas transmis.

- **37 profils IA** — [CEN, CWA 18398:2026](https://www.cencenelec.eu/media/CEN-CENELEC/CWAs/RI/2026/cwa_18398_2026.pdf), juin 2026, réédition corrigée du 8 septembre. Les identifiants renvoient à l’annexe B. Cet accord d’atelier décrit des rôles et des profils de formation. Il ne constitue pas une norme européenne ni une prévision d’embauche.
- **3 exemples français** — [France compétences, liste du 3 février 2026](https://www.francecompetences.fr/app/uploads/2026/02/Liste-Metiers-en-evolution-ou-en-emergence_janvier_2026.pdf). Sélection numérique parmi les 11 métiers inscrits ou maintenus en 2026. Vérifier la liste de l’année suivante avant reconduction.
- **4 tendances technologiques** — [Forum économique mondial, Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/digest/). Projections mondiales d’employeurs pour 2025–2030. Elles ne préjugent pas du marché local.

Les libellés français, regroupements et exemples de compétences sont des choix éditoriaux du Bridge. Aucun niveau de qualification ou de maîtrise n’est déduit. Sources complémentaires à consulter pour une analyse des niveaux et des spécialisations : [SFIA, profils IA](https://sfia-online.org/en/tools-and-resources/ai-skills-framework/illustrative-levelled-role-archetypes-for-cwa-18398-ai-professional-role-profiles-mapped-to-sfia) et [ENISA, ECSF](https://www.enisa.europa.eu/topics/skills-and-competences/skills-development/european-cybersecurity-skills-framework-ecsf). Leurs grilles ne sont pas redistribuées.

## Indices tirés du récit

Les rubriques Domaine et Objet proposent jusqu’à trois pistes en tête des choix existants. Un intitulé complet du répertoire passe avant un libellé de facette, puis viennent les mots associés et expressions de readingHints dans directory.js. À priorité égale, les expressions longues passent en premier. La détection ignore les accents et respecte les frontières de mots. Quelques exclusions immédiatement adjacentes sont filtrées. Les négations complexes et les ambiguïtés demandent une vérification humaine. Une piste n'est jamais validée automatiquement par ce classement.

Les 17 domaines et 25 objets supplémentaires sont des entrées de recherche transversales. Deux objets existaient dans une autre famille, « Galerie virtuelle » et « Instrument de musique électronique ». Leur accès direct évite d’imposer une réorientation du domaine. Les 197 intitulés de référence restent inchangés.

Pour contrôler les indices et la carte d’audit, lancer `python3 tests/parcours24/indices.py` après reconstruction.

Dans le récit, un signe + isolé équivaut à « avec », 🚫 à « sans ». Le filtre lexical conserve « ou » comme alternative à vérifier. Par exemple, « application 🚫 cloud + sécurité » replace la sécurité dans le périmètre après l’exclusion du cloud. Les raccourcis s’appliquent aux termes reconnus, sans modifier le récit original. Le sélecteur du nuage propose toujours une troisième destination « À décider ».

## Expérimentation réversible

Le commutateur `associationsActives` de filters.js permet de revenir au comportement témoin. Le passer à false puis reconstruire avec `python3 docs/24/filters/build.py`. Le lexique, les recherches volontaires et les fiches enregistrées restent disponibles. Les raccourcis + et 🚫 et les suggestions de readingSuggestions sont alors désactivés. Le traitement historique des mots « avec », « ou » et « sans » reste actif.

La liste explorationOnly limite les rattachements automatiques trop spécifiques. Par exemple « maquette » reste un objet possible sans entraîner le modélisme naval. Les indices de lecture filtrent les exclusions coordonnées. Les expressions « hors ligne », « sans réseau » et « sans code » restent recherchables comme unités. Cette heuristique ne constitue pas un analyseur grammatical.

## Du verbe aux formes possibles

Les indices de domaine prennent en compte des termes de terrain et des variantes usuelles. Pour l’objet, les intitulés explicites passent avant les formes suggérées par le contexte et les verbes. Les suggestions restent des hypothèses et n’enregistrent aucune réponse. La liste courte garde sa capacité de cinq ou sept places avant ajout des choix conservés.

Le cas « planifier » bénéficie d’une famille de quatre propositions visibles en tête. L’indice le plus précis passe en premier. Les deux spécialisations supplémentaires peuvent prendre une place si la personne précise son besoin. La recherche « planifier » permet de retrouver les six.

| Besoin exprimé | Forme proposée |
|---|---|
| Rendez-vous, créneaux, rappels | Agenda |
| Stratégie, jalons, grandes étapes | Feuille de route (roadmap) |
| Durées, dépendances, chemin critique | Diagramme de Gantt |
| Actions, responsables, qui fait quoi | Plan d’action |
| Permanences, équipes, disponibilités | Planning de ressources |
| Tâches à faire, en cours, avancement | Tableau Kanban |

Ces réponses caractérisent l’objet souhaité. Les compétences et besoins en planification conservent leurs propres rubriques. Le Bridge ne génère pas ces outils à cette étape.

## Indices croisés

Les couples de contextualPairs utilisent deux indices dans un même segment, après retrait des exclusions. Ils proposent des thèmes ou des supports à confirmer sans choisir pour la personne. Les rapprochements visent notamment les récits historiques, les milieux naturels et les sciences de l’atmosphère. Les intitulés directs gardent la priorité. Une piste de classement ne vaut pas validation du domaine.

## Dimensions sociales et milieux naturels

Le [second corpus](../recette/INITIATIVES.md) distingue les besoins d’accompagnement, les lieux, les formes de participation et les supports de sensibilisation. Une association de mots propose une piste dans la rubrique concernée. Elle ne renseigne ni handicap, ni origine, ni état de santé dans le profil. Le lexique de recherche comprend aussi les métiers et publics de terrain. Le résultat guidé traduit la disponibilité des termes dans le répertoire.

## Vivre ensemble et citoyenneté

Les indices de voisinage sont croisés avec l’action envisagée. Un café géré avec des habitants, une permanence de médiation et un réseau de services entre voisins donnent des pistes distinctes. Les expressions « sans domicile », « sans abri » et « sans logement » ne doivent pas exclure la suite du récit.

| Domaine | Exemple de besoin | Pistes à confirmer |
|---|---|---|
| Citoyenneté | Faire comprendre le vote au conseil municipal | Débat public, jeu de rôle, consultation locale |
| Éducation aux médias et à l’information | Vérifier une rumeur et recouper des sources | Atelier de vérification des sources, grille d’analyse des médias |
| Souveraineté numérique | Reprendre la maîtrise de ses données | Choix d’hébergement, plan de continuité numérique, migration vers des logiciels libres |

La recherche volontaire connaît notamment « civisme », « EMI » et « indépendance numérique ». La souveraineté peut aussi être une valeur. Une personne peut choisir le domaine ou préciser un moyen plus tard. Aucun changement de fournisseur ou transfert de données ne résulte de ces propositions.

Pour vérifier les scénarios complémentaires sur les deux navigateurs, exécuter `python3 tests/parcours24/citoyennete.py`. Les six cas positifs et les six contre-exemples restent séparés du score du corpus.
