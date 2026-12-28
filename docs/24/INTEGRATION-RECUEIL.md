# Bridge · Fiche technique du recueil et de la qualification de projet

[Sceaux de confort](CONFORT.md) · Proposition à évaluer, observation désactivée.

**Référence fonctionnelle** — branche `feat/24-univers`, commit [47508e0](https://github.com/brokenarmsworkshop/baw-journal-bridge/commit/47508e0), issue [#24](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/24). Premier corpus clos pour audit. Aucune fusion sans validation A00.

**Destinataires** — coordination A00, développement de l’extension, conception de l’interface et recette.

Le recueil transforme une idée libre en portrait de projet que la personne peut corriger, hiérarchiser, exporter et confronter à un premier essai. La qualification fonctionne localement, sans compte, sans clé API et sans modèle de langage. Le livrable exécutable est la [simulation Rencontre](Rencontre.html). Le panneau de l’extension [prologue](../../prologue/manifest.json) charge encore son propre `index.html`. Le ZIP Firefox 0.2.7 ne constitue donc pas une livraison de cette boucle.

| Besoin immédiat | Point d’entrée |
|---|---|
| Essayer le parcours | Ouvrir `docs/24/Rencontre.html` dans un navigateur puis choisir « Passer à mon idée » |
| Inspecter les embranchements | Ouvrir `docs/24/Rencontre.html#audit` et exporter la carte en JSON |
| Réutiliser la détection seule | [filters.js](filters/filters.js) et [catalogue.json](filters/catalogue.json) |
| Lire une fiche depuis un autre composant | [Exemple JSON réel du test fictif L01](recette/exemple-L01.json) et contrat ci-dessous |
| Vérifier les résultats | [Audit des 512 scénarios](recette/AUDIT.md), [100 innovations](recette/Recette-2026.html), [200 initiatives](recette/Initiatives.html) |

## 1. Du récit au premier essai

1. **Recueillir.** La personne saisit son idée, corrige le titre proposé et enregistre volontairement sur l’appareil. Au-delà de 30 000 caractères, le texte reste visible et l’enregistrement est désactivé.
2. **Proposer.** La détection lexicale repère des expressions, leur rubrique et leur relation au projet. « Avec » ou un + isolé soutiennent l’inclusion. « Sans » ou 🚫 marquent une exclusion. « Ou » laisse des alternatives à examiner. La personne peut corriger les choix.
3. **Préciser.** Le domaine, le cadre et le type de projet orientent les questions suivantes. Les 25 rubriques possibles comprennent deux questions conditionnelles sur le territoire et l’appui extérieur. Cinq précisions de cadre séparent exigence, diffusion, intention commerciale, place dans l’activité et valeur créée. Le projet peut être pointu, personnel et non commercial.
4. **Arbitrer.** Les étoiles expriment l’importance de 1 à 3. Le tri par retrait distingue l’essentiel, les éléments négociables, les secondaires et les questions ouvertes. Les moyens de la personne restent séparés du portrait exporté.
5. **Éprouver.** La fiche propose, lorsque la situation et le résultat sont compatibles, une action et un critère observable. Le recueil conserve séparément tentative, observation, acquis et suite. Un principe proposé reste à valider selon la [gouvernance du projet](GOUVERNANCE.md).

**Exemple L01.** Une experte veut rendre un guide applicable à des dossiers confidentiels. Le domaine est Justice, le rôle Experte judiciaire, l’objet Environnement de travail et le moyen En local. La priorité « Rendre le guide applicable » reçoit trois étoiles. Le premier essai oppose deux dossiers inventés, l’un conforme et l’autre non. La procédure doit les distinguer et indiquer la règle à vérifier. Cet exemple ne suppose ni IA ni dossier réel.

## 2. Comment le moteur a été construit

Nous avons combiné un [tri de cartes progressif](RECUEIL.md), des référentiels croisés et des tests à cibles fixées. Le catalogue contient 228 entrées de détection et quatre situations guidées. Les 48 familles de projets fournissent 197 intitulés. Ces nombres décrivent des couches différentes. Les 512 scénarios sont des données de recette, inutiles à l’exécution du moteur.

| Couche | Source à modifier | Rôle et limites |
|---|---|---|
| Expressions | [catalogue.json](filters/catalogue.json), [filters.js](filters/filters.js) | Normalisation des accents, expressions de cinq mots au plus, pluriels réguliers et connecteurs. Les contradictions repérées peuvent rester incertaines. |
| Familles et facettes | [repertoire.txt](filters/repertoire.txt), [facettes.txt](filters/facettes.txt) | Séparer domaine, objet, activité, métier, méthode, compétences et besoins. Une recherche infructueuse ne crée pas une catégorie partagée. |
| Référentiels professionnels | [Sources et licences](filters/README.md), [métiers émergents](filters/metiers-avenir.txt) | ROME, correspondances NAF partielles et 44 profils complémentaires. Les rapprochements proposés par Bridge restent éditoriaux. |
| Classement | [directory.js](filters/directory.js) | `positiveClauses`, `readingHints`, `contextualPairs`, `intentFormats` et `readingSuggestions` exploitent les mots, les verbes et les indices présents ensemble. Trois pistes de lecture au plus. Les familles spécialisées, dont la planification, ont leurs propres choix. |
| Orchestration | [Rencontre.html](Rencontre.html), hors blocs générés | `prompts`, `suggestions`, `activeQuestions()`, `optionsFor()`, `answerWord()`, `reviewPoints()`, `projectSheet()`. Les raccourcis de recherche et les conditions du parcours y sont aussi définis. |
| Carte d’audit | [audit.js](filters/audit.js) | `auditTree()` lit les définitions et renvois. Il faut vérifier que toute nouvelle condition y est compréhensible. La carte ne représente pas les données d’une personne. |

Le classement rapproche les formes possibles sans les imposer. « Planifier » donne accès à l’agenda, à la feuille de route, au Gantt et au plan d’action. Les permanences orientent vers un planning de ressources. L’avancement peut suggérer un Kanban. De même, vérifier une rumeur peut ouvrir l’éducation aux médias, reprendre la maîtrise de ses données la souveraineté numérique, et simuler un conseil municipal la citoyenneté.

## 3. Points d’intégration

### A. Réutiliser le filtre lexical

Exemple exécutable depuis la racine du dépôt avec Node.js. Le filtre est une fonction pure. Il ne nécessite ni DOM ni stockage.

```js
const filterIdea = require('./docs/24/filters/filters.js');
const catalogue = require('./docs/24/filters/catalogue.json');
const result = filterIdea('application 🚫 cloud + sécurité', catalogue);
console.log(result.map(({ label, relation }) => [label, relation]));
// [['Application', 'yes'], ['Cloud', 'no'], ['Sécurité', 'yes']]
```

Chaque élément contient `id`, `label`, `axis`, `relation` et `source`. La source est l’expression normalisée et peut révéler un mot personnel. Ne pas la journaliser. Les valeurs possibles sont `yes`, `and`, `no`, `or`, `but` et `maybe`. Conserver la relation originale. Le filtre seul ne produit ni les questions ni la fiche.

### B. Raccorder le portrait à la suite du Bridge

Dans la simulation, `dictionary()` ajoute les mots personnels au catalogue. `suggestWords()` met à jour `picks`. Les réponses par rubrique résident dans `profile`. `doubts` conserve les incertitudes. Le parcours avance vers `order`, `distill` et `compass`. Ces fonctions utilisent l’état de la page. Elles ne constituent pas une API publique autonome.

**Frontière recommandée aujourd’hui** — transmettre au prochain composant une copie de la sortie de `projectSheet()` après revue. Pour un échange manuel, utiliser « Télécharger la fiche JSON » et le fichier `Bridge-analyse-projet.json`. Le téléchargement PDF produit des pages A4 en image. Pour du texte sélectionnable, utiliser Imprimer puis enregistrer en PDF. En cas de blocage du JSON, déplier la fiche brute et copier son contenu. Aucun import universel de fiche n’est établi dans cette version.

| Champs de `bridge-analyse-v1` | Lecture par le composant destinataire |
|---|---|
| `format`, `caracteristiques` | Vérifier le format. Les clés des caractéristiques sont des intitulés français et les valeurs des tableaux de chaînes. Une rubrique absente reste inconnue. |
| `importance`, `axesPrioritaires`, `aExaminer`, `secondaires` | Dictionnaire libellé → étoiles et listes de décisions. Préserver les égalités. |
| `nonNegociables`, `compromis` | Propositions distinctes. Aucun engagement signé ni adoption automatique. |
| `pointsOuverts`, `hypotheses`, `exclusions` | Maintenir les réserves et les exclusions lors de la reprise. |
| `essaiPropose`, `criterePropose`, `recommandationEssais` | Chaînes éventuellement vides. Ne pas présenter une proposition comme un essai réalisé. L’écran peut afficher un exemple de repli malgré des champs vides. |
| `vigilance`, `traitement` | « Local uniquement » interdit de préparer un partage dans le parcours. « Local par défaut » ne vaut jamais consentement à transmettre. |

L’enveloppe exportée ne contient pas d’identifiant stable de projet, de date de révision ni de version du dictionnaire. Si la suite doit relier plusieurs fiches, prévoir ces métadonnées dans une enveloppe distincte et tester la migration avant d’introduire un nouveau format. Ne pas fusionner deux projets parce que leurs titres se ressemblent.

### C. Préparer l’intégration Firefox

1. Conserver la simulation comme référence. Isoler l’état et le calcul des suggestions avant de les relier au panneau. Garder une seule source des règles.
2. Charger les scripts locaux depuis le panneau de l’extension et vérifier sa politique de sécurité. Le HTML autonome contient du JavaScript intégré. Une copie directe dans la WebExtension peut bloquer son exécution.
3. Définir un adaptateur local pour lire, enregistrer, supprimer et migrer les brouillons. Vérifier les changements d’origine, les quotas, les mises à jour et les erreurs d’écriture. Le panneau ne récupère pas automatiquement les données du serveur de démonstration.
4. Tester dans un profil Firefox isolé la création, la reprise après redémarrage, l’export, les exclusions, la fermeture du panneau et la suppression. Vérifier séparément la copie vers un chat et l’association d’une discussion. Les résultats du recueil ne prouvent pas ces deux fonctions.

## 4. Données et garde-fous

- Le recueil utilise `localStorage` avec `bridge.recueil.v1` et le lexique personnel avec `bridge.lexique.v1`. Le brouillon enregistré contient le récit, les réponses, des informations personnelles et les essais. Il est plus riche et plus sensible que le JSON exporté. Ce stockage n’offre pas de chiffrement applicatif.
- `cautious()` et `localOnly()` combinent règles et détections lexicales. Une catégorie de données non renseignée, un contexte sensible détecté ou l’option locale peuvent bloquer la préparation d’un partage. Les contrôles sont heuristiques et ne garantissent ni anonymisation ni conformité.
- Distinguer les données réelles prévues à terme des données de développement. Utiliser uniquement des exemples fictifs pour la recette. Relire les mots libres, y compris dans les exports locaux.
- Le parcours d’aide prévoit avertissement, relecture et action de copie. La comparaison de réponses est manuelle. Aucun envoi automatique ni escalade vers un fournisseur ne fait partie de cette qualification.

## 5. Objectifs et preuves

Résultats archivés au commit de référence. Un cas complet exige tous les libellés attendus dans les bonnes rubriques. Le pilote court reconnaît la cible parmi les premiers boutons. Le pilote guidé connaît les mots à rechercher. Les réponses excédentaires ne sont pas pénalisées.

| Lot | Court | Guidé | Décision |
|---|---:|---:|---|
| Titres internes | 197/197 | 197/197 | Contrôle d’accès au catalogue. Titres repris mot pour mot. |
| Innovations CORDIS | 99/100 | 100/100 | Seuil de 95 % atteint sur le lot travaillé. Une cible à arbitrer. |
| Formulations libres | 4/15 | 15/15 | Priorité d’audit. Davantage de rubriques à retrouver. |
| Initiatives sociales et environnementales | 86/200 | 200/200 | Progression depuis 8/200 en court sur la version initiale. Généralisation insuffisante. |

Dans les 200 initiatives, le parcours court atteint 49/50 pour le vivre ensemble, 13/50 pour le médico-social, 10/50 pour l’égalité et 14/50 pour la nature. Les six exemples et six contre-exemples de citoyenneté, médias et souveraineté restent hors du score. Les 512 scénarios ont servi à ajuster les règles. Ces scores ne mesurent ni le taux de réussite des débutants ni la qualité du conseil.

## 6. Reproduire et maintenir

Depuis la racine, avec Python 3, Node.js et, pour les tests d’interface, Playwright Python avec Firefox installé et Chromium dans `/usr/bin/chromium`. Le serveur local n’est utile que pour servir la simulation depuis une origine stable.

```sh
python3 docs/24/filters/build.py
git diff --stat -- docs/24
sha256sum -c docs/24/recette/corpus.sha256
python3 tests/parcours24/audit_corpus.py
node tests/parcours24/connecteurs.cjs
python3 tests/fiche24.py
python3 tests/parcours24/indices.py
python3 tests/parcours24/citoyennete.py
```

Pour une recette manuelle, lancer `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs/24` et ouvrir `http://127.0.0.1:8000/Rencontre.html`. Avec la même origine et le même profil, enregistrer un cas fictif, recharger, retrouver le portrait, essayer l’impression et comparer le JSON aux attentes.

Le [constructeur](filters/build.py) remplace les blocs `filters`, `directory` et `audit` du HTML, puis régénère les CSV de projets et de métiers émergents. Modifier les sources des blocs plutôt que leur copie générée. Vérifier le diff avant de livrer. Le commutateur `associationsActives` de `filters.js` permet de retirer les associations expérimentales et les raccourcis symboliques après reconstruction. Il ne rétablit pas un ancien dictionnaire.

La grille d’audit est régénérée depuis les traces archivées. Pour rejouer les parcours, suivre le [protocole général](recette/PROTOCOLE.md) et le [protocole social](recette/INITIATIVES.md). Conserver le [registre des amendements](recette/amendements.csv) séparément de la grille. Ne pas réécrire les cibles pour faire progresser le score.

## 7. Travail restant et critères de sortie

| Priorité proposée | Travail | Preuve attendue |
|---|---|---|
| 1 · Audit | Arbitrer S083, café de quartier et lien intergénérationnel, puis CORDIS 036, physique ou énergie. Examiner les 15 récits libres. | Décision motivée, version, contre-exemple et résultats avant/après. |
| 2 · Pertinence | Distinguer les besoins sociaux, les discriminations, les milieux naturels et les objets encore indéterminés. Vérifier les quatre situations de premier essai. | Sur des récits inédits, mesurer suggestions inutiles, faux rapprochements, corrections et adéquation des essais. |
| 3 · Expérience | Observer des utilisateurs sur téléphone et panneau étroit, y compris au clavier. | Mesurer le temps, les retours, les abandons et la capacité à reformuler la fiche. |
| 4 · Intégration | Stabiliser les identifiants, valider le schéma, isoler le stockage et raccorder le panneau Firefox. | Reprise après mise à jour, contrôle des données, tests hors ligne et recette du paquet réel. |
| 5 · Extensions éventuelles | Évaluer une assistance locale puis une escalade facultative seulement si le besoin est établi. | Décision A00 sur le périmètre, la confidentialité, l’hébergement, les coûts et le consentement avant tout raccordement externe. |

**Point de reprise pour A00** — le corpus est disponible pour audit. Le choix suivant porte sur les ambiguïtés et la recette humaine. Les évolutions d’architecture restent proposées, sans lancement ni fusion automatique.
