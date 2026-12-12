# Roadmap
| Milestone | Status | Exit criteria |
|---|---|---|
| 0.4.7 | Alpha, native sidebar; listener real test not qualified | Real Firefox Windows and Linux test, opt-in and revocation |
| 0.5.0 | Alpha, manual detection observed in Firefox | Strict BJB/1 generator/parser, route scope, explicit scan of rendered chat, unverified proposals |
| 0.5.1 | Alpha, visual dashboard; browser acceptance pending | New icon, active project and role, Git unverified, ChatGPT association, local storage read status, legacy listener state |
| 0.5.2 | Alpha, compact and expand observed in Firefox; full regression pending | Explicit local BJB/1 compact/restore, expanded raw signal, no change to original text |
| 0.5.3 | Alpha, activation failed on real Firefox (user-gesture restriction) | New signals, no duplicate badge, route and permission revocation |
| 0.5.4 | Alpha, Firefox permission activation fix; user confirmed working | Direct user-gesture permission request, stage diagnostics, same route validation |
| 0.5.5 | Alpha, badge navigation implemented; Firefox acceptance pending | Trusted click, source scope, same-project target, no automatic navigation or extra permission |
| 0.5.5 QA | User confirmed A00 → A03 | Complete remaining browser acceptance scenarios |
| 0.6.0 | Alpha, implemented locally | Git mandates, preparation and association of missing chats, separate workspace and management; Firefox acceptance pending |
| 0.6.1 | Alpha, hotfix tested automatically | Project choice/addition, distinct views, association protection and graphic integration; Firefox acceptance pending |
| 0.6.2 | Alpha, automated tests passing | Compact non-redundant header; same functional hotfix |
| 0.6.3 | Alpha, automated tests passing | Automatic and explicit theme, official marks, restored Git icon, visible settings; Firefox acceptance pending |
| 0.6.4 | Alpha, automated tests passing | Official compact B! on narrow panels, visual Firefox acceptance pending |
| 0.6.5 | Alpha, automated tests passing | First-run guide, read-only GitHub account and repo checks, actionable status and retractable settings; real Firefox pending |
| 0.6.6 | Alpha, automated tests passing | Token creation guidance and explicit copy feedback, GitHub token status and named ChatGPT session, automatic repository listing and direct import; real Firefox pending |
| 0.6.7 | Alpha, automated tests passing | Workspace after import, persisted Git mandates and verification, start or link agent conversations; real Firefox pending |
| 0.6.8 | Alpha, automated tests passing | Editable name, session-only multi-account tokens, contextual repository compatibility, switches and GitHub status icon; real Firefox pending |
| 0.6.x | P0, planned | Supabase/PostgreSQL, optional account creation, sync, tenant isolation and deletion |
| 0.6.x | Planned | Editable profiles, import/export, Git verification after database foundation |
| 0.7 | Planned | Selected repository GitHub App access; least privilege |
| 0.8 | Planned | Admin and community workflows |
| 0.9 | Planned | Public beta, independent security review |
| 1.0 | Planned | Signed Firefox package and documentation |
No promised dates or unlimited hosted service. Local mode must remain usable without accounts.

See [naming and versioning](docs/VERSIONING.md), [testing](docs/TESTING.md), and [creation history](docs/DEVELOPMENT-HISTORY.md). BJB/1 manual recognition and automatic detection are implemented; the user confirmed the corrected activation works; detailed automatic regression remains pending. Authentication is not implemented.

Visual design and asset attribution: [design](docs/DESIGN.md), [credits](CREDITS.md).

## Bibliothèque pédagogique — décision du 9 décembre 2026
Priorité immédiate inchangée : recette des connexions GitHub et séparation Git/IA. Incrément 0.6.9 : visibilité des profils, découverte publique, accès à un cas fictif et catalogue initial. Recette réelle et tests automatisés à exécuter. Ensuite : démonstration interactive isolée, format de packs versionnés, import explicite et modèles réutilisables. Cadence éditoriale cible après stabilisation : un contexte par mois, avec cas d’étude, mandats justifiés, exercices, limites et annonce communautaire. Aucun engagement de date fixe. Voir [catalogue](contexts/README.md).

## Parcours et direction UI validés — 9 décembre 2026
0.6.10 : démonstration locale isolée, huit contextes de prévisualisation, sélection publique/privée conservée. 0.6.11 : packs structurés, import volontaire et création de projet. Recette des parcours et jetons avant toute refonte. Ensuite 0.7.x : navigation verticale inspirée de Leaflet/sidebar-v2, panneaux rétractables, projet actif permanent, GitHub/IA/base séparés, Octocat conservé. Thèmes automatique selon préférence exposée par Firefox, clair et sombre forcés. Halos, pulse temporaire, beam, sparkles de succès, shimmer de chargement, spotlight et transitions facultatifs ; respecter reduced-motion. Dépendances gratuites, commercialement réutilisables, embarquées localement, notices et licences vérifiées ; CSS/JS natif privilégié avant migration Vue. Aucune date ferme.

## Arbitrage canonique — choix éclairé et auto-recette (9 décembre 2026)
Remplace les propositions antérieures de parcours et la création d'un journal local obligatoire. Voir [charte](docs/PRODUCT-CHARTER.md) et [référentiel fournisseurs](docs/PROVIDER-REFERENCE.md).
- P0 : recette 0.6.10 (prévisualisation observée, transmission seulement simulée), séparer les configurations Git/IA, reconnaître capacités et confidentialité, vérifier le parcours de création/association ChatGPT réel sans Git. Aucun agent à créer avant ce point. Tester Free/Plus séparément si comptes disponibles, sinon non testé.
- 0.6.11 cible : onboarding indépendant, aide pédagogique, choix du projet IA et capacités. 0.6.12 cible : projet IA persistant sans journal Git ; contextes et mandats personnalisables après configuration. 0.6.13 cible : navigation/transmissions réelles contrôlées. 0.6.14 cible : rattachement Git volontaire et migration validée. Versions indicatives, pas de promesse de date.
- 0.7.x : refonte Leaflet après recette fonctionnelle, thèmes Firefox/clair/sombre et effets optionnels, licences commerciales permissives privilégiées. Auth/synchronisation multiposte et GitHub App restent des chantiers séparés et facultatifs ; ne pas les rendre prérequis.
- Référentiel pédagogique : passeports fournisseurs, comparatifs datés, qualité statistique, souveraineté, RGPD/AI Act et coûts. Publication cible mensuelle des contextes après stabilisation.
- Auto-recette : pilotage et essais dans le référentiel privé, moteur canonique public ; publier seulement éléments génériques et preuves expurgées après revue. Suivre veille, coût, usage, qualité, éthique et écarts sans collecte brute ni surveillance cachée.

0.6.11 alpha : premier écran par idée, Git facultatif, configuration IA séparée, choix déclaratifs, déconnexion Bridge visible. Édition laboratoire via packaging distinct et profil Firefox vierge ; aucune suppression automatique. Association réelle d'un projet IA et agents autonomes encore à développer. Recette REC-000 à effectuer avant nouvelle couche visuelle.

## Arbitrage après recette 0.6.11 — P0
REC-002 parcours confus ; REC-003 état Firefox/ChatGPT insuffisamment détecté ; REC-004 consigne générique. Recette non concluante (retour utilisateur). 0.6.12 : Q-000, contexte autonome + notice publique, consentement et préremplissage sans envoi, alternative manuelle, état observable, premier bilan volontaire. Reporter projet persistant automatisé et agents après validation. Architecture Living Bridge, Quest, Bible, Metrics, Assets et Lab documentée ; pas de rendu procédural avant validation du réel.

0.6.12 : développement candidat Q-000 sur branche isolée ; premier moteur de consigne, filtrage URL, estimation volontaire et signal non exécutable. Interface et recette à compléter avant promotion.

0.6.12 candidate REC-000 : entrée Q-000 distincte, esthétique locale CSS/SVG avec animations réduites, consigne contextualisée, préremplissage volontaire d'un nouvel onglet et repli manuel, observation limitée à la première conversation, export relu, premières estimations optionnelles. Retour vers le panneau historique ; aucune migration destructive. Qualification Firefox et suite Node requises avant intégration main. Pas de projet ChatGPT créé automatiquement ni de mesures énergétiques réelles.

Candidate laboratoire : première arche visuelle et deux voies après réponse (compte/projet ou export sans compte), observation ciblée et contrôles de révocation, estimations volontaires. Préparation de la recette réelle ; aucune validation standard.

0.6.13 candidate REC-000 : retour réel 0.6.12, ouverture ChatGPT OK, préremplissage KO, temps et estimation de consigne visibles (valeurs non validées), brouillon perdu au retour. Corriger persistance de session, option locale explicite et diagnostic du champ ; ne pas passer aux agents. REC-005 et REC-006 ouverts jusqu'à nouvelle recette.

0.6.14 candidate : moteur multi-tour et mots-clés optionnels, rattachement au prompt initial, notes validées ; interface à raccorder. REC-007/008 ouverts.

0.6.14 candidate : point zéro compact, panneau dialogue repliable, annonce de nouveauté accessible, effets bornés et modes sans/discret/ludique. Analyse locale des mots-clés opt-in ; pistes contextualisées, masquage et restauration. Journal de notes validées/retirées avec historique, optionnel, session Firefox et export sans Git. Alternatives informatives compte gratuit, export, base locale/distante et IA locale ; aucune intégration simulée. Listener multi-tour avec garde conversation et reprise volontaire. Recette réelle requise avant promotion.

## Arbitrage après recette 0.6.13 laboratoire — 9 décembre 2026
REC-005 préremplissage et REC-006 reprise idée/consigne confirmés par utilisateur sur Firefox ; pas une validation exhaustive. Réponse utile déclarée ; environnement et estimations visibles. REC-007 réception balise CONTINUER non confirmée (panneau ouvert manuellement) ; REC-008 nouvelles briques insuffisamment perceptibles. Prochaine candidate P0 : reprise explicite de l'observation liée à la conversation, diagnostics, reconnaissance de DOM alternatif et signaux sur plusieurs tours, suggestions contextualisées et dédupliquées, première maturation validée, navigation vers nouveautés. Ne pas refaire le préremplissage validé. Sparkle, pactes, inventaire et bibliothèque documentés ; détails graphiques et communauté différés. Main code inchangé jusqu'à recette.

Précision de conception : parcours narratif composé dynamiquement (livre dont vous êtes le héros), bibliothèque de ressources et actions vérifiées préconstruites, pas de wizard rigide. REC-007/008 restent P0 ; qualifier d'abord réception des signaux, suggestions divergentes et reprise, sans générateur d'interface arbitraire.

## Jalons proposés — Sparkie, le premier compagnon (candidate laboratoire 0.6.15)
La branche lab-0.6.14 existe (HEAD observé 2fcf68f36c601e77b29ce84ad55f03c6b276b35b), distincte de main ; capitaliser sur ses composants Q-000, journal volontaire et métriques. P0 REC-007/008 et recette réelle de 0.6.14 avant promotion ; ne pas refaire le préremplissage validé. J0 origine minimale et accueillante ; J1 compagnon contextuel ; J2 propositions proportionnées ; J3 capitalisation et réversibilité ; J4 bilan mesuré volontaire ; J5 autonomie, portabilité et confidentialité transversales. Périmètre du prochain livrable à arbitrer par l'utilisateur. Aucun changement de code ni numéro de version publié dans ce lot. Voir [principes et critères](docs/SPARKIE-PRINCIPLES.md).

## Candidate 0.6.15 — hublot vivant
Tranche J0–J2 : SVG/CSS local, Sparkie, propositions contextuelles facultatives ; J3 conserve le journal réversible ; J4 bilan après deux heures de durée écoulée consentie, une fois par mesure ; J5 garde-fous et alternatives. REC-007/008 et Firefox réel restent ouverts. Pas de promotion standard.


## Candidate 0.6.16
Capitaliser : proposition EXPORT, acceptation explicite chat ou clic, cadrage relu, validation locale en session, historique et retrait. Hublot sticky cliquable, son facultatif, repli après inactivité, préférences locales. Audit non sollicité par durée seule. Recette Firefox et monitoring avancé à faire ; diagnostic natif, curiosités, orchestration multi-quêtes différés.

Complément 0.6.16 : reprise des propositions manquées et acceptations explicites dans les tours appariés, signal d'état et aide locale. Référentiel main f0e0eb4659a2ef83b13042669ce43900f7ed296d repris pour audit et cycle de vie. Prochaine décision après recette utilisateur : arbitrage roadmap, monitoring et diagnostic seulement selon besoins.


## Candidate 0.6.17 — correctif ergonomique de recette
Retour utilisateur 0.6.16 : logo tronqué, suivi insuffisamment expliqué et mêlé à l'environnement, diagnostic à rapprocher du suivi. Correctif ciblé : image BAW existante sans recadrage CSS, suivi explicite autonome, diagnostic imbriqué, environnement séparé, raccourci d'état depuis le hublot. Recette réelle requise avant arbitrage roadmap ; pas de nouvelle fonctionnalité ni droit.


## Candidate 0.6.18 — croissance progressive et langage de Sparkie
Arbitrage utilisateur : anticiper la navigation latérale et les effets utiles, non le catalogue. Rail escamotable après premier accomplissement, onglet local dédié à l'historique et à la bibliothèque, idée repliée, préférences sonores accessibles et mémorisées, langage documenté et badges déployables sur dialogue associé. REC 0.6.17 : 12/23 points déclarés OK ; 11 à vérifier, son silencieux et habillage des balises signalé en régression. Prochain P0 : qualification réelle de la candidate et conservation au clic de fermeture Firefox ; aucun mécanisme de fermeture revendiqué ici. Voir [langage](docs/SPARKIE-LANGUAGE.md).


## Candidate 0.6.19
Accès direct inférieur, mode développeur mémorisé, support séparé (consigne générique copiée et envoyée manuellement, association explicite vérifiée), résumé d’idée et repli 380 ms. Espaces consultables à la demande sans quête. Préserver les consentements et les acquis. Fermeture navigateur avant choix toujours P0 non implémentée. Recette réelle requise.

## 0.6.20 — Correctif candidat navigation indépendante
Recette 0.6.19 : retour idée OK, réouverture assistance KO après tentative d’association. Candidat laboratoire : relire stockage, retrouver onglet associé ou en attente, contrôle initial technique indépendant, refus des conflits, deux accès projet distincts (dernière association enregistrée et A00 si présent). Suite Node et Firefox à exécuter ; aucune promotion main.

Complément 0.6.20 (même manifest) : nom local modifiable du dialogue principal, suggestion courte dérivée de l'idée, conservation selon le choix existant ; accès de retour nommé après association confirmée. Chef d'orchestre et reprise multi-dialogues retirés du parcours initial : attendre une configuration réelle de projet IA ; outils historiques inchangés. Recette et suite Node à exécuter.

## Candidate 0.6.21 — stabilisation P0 (spécification)
Registre de dialogues extensible, navigation et préremplissage mutualisés sans envoi automatique, personnalité Sparkie, réimplémentation et stabilisation des balises avec isolation par rôle, déduplication par tour et rendu réversible. Voir [spécification et recette](docs/DIALOGUE-REGISTRY-0621.md). Aucun agent ni permission supplémentaire, aucune promotion. Lot documentaire uniquement ; manifest 0.6.20 inchangé. Tests Node et Firefox à exécuter avant qualification.

0.6.21 premier lot candidat : code de navigation, préremplissage partagé, registre de vue, Sparkie et reconnaissance terminale des balises sur branche distincte ; qualification Node/Firefox et achèvement du cycle de vie des balises nécessaires. Aucun merge main.

## 0.6.22 — correctif candidat
Navigation permanente, récupération volontaire du dialogue principal et repère de projet 🌉 dans les nouveaux prompts et habillages. Continuité sans mémoire fournisseur : cadrage exportable ; restauration complète du contexte à concevoir. Recette réelle et suite Node non exécutées ; aucune promotion main.

## Décision — BJB/2, conteneurs minifiés et signature B!
Unifier toutes les balises visibles et titres suggérés sous B!, sans changer silencieusement BJB/1 ou Q-000. Identité, progression minimale, sauvegarde de reprise volontaire ; aucune dépendance obligatoire à la mémoire fournisseur, Git ou un compte. [Contrat de conception BJB/2](docs/PROTOCOL-BJB2.md). P0 : recette navigation/associations et stabilité des balises existantes, puis rendu commun, grammaire stricte et tests, avant émission BJB/2. Lot documentaire uniquement ; aucune nouvelle version ni qualification.

## 0.6.23 — consolidation P0
Recette 0.6.22 : affichage OK, actualisation après association et réutilisation assistance KO. Candidat registre local versionné, migration, rendu indépendant de la lecture des onglets, opérations séparées, fiches volontaires, signature B!. 9 contrôles unitaires et 18 scénarios intégration/structure réussis dans V8 simulé ; suite Node et recette Firefox restent bloquantes. Aucun développement d'agents ni BJB/2 avant qualification. Voir [journal](journal/2026-12-09-lab-0623.md).

## Verrou de qualification 0.6.23
Geler les fonctionnalités : exécuter la suite complète indépendamment de ChatGPT, revue du diff, recette Firefox réelle ; aucune promotion stable tant que ces preuves manquent. Voir [journal QA](journal/2026-12-09-qa-gate.md). Workflow candidat sur branche de correction, exécution à vérifier.

## 0.6.23 — Correctif BJB-FIX-0001
Association explicite, navigation sur adresse durable et préparation indépendante. Migration de la copie volontaire d'idée, séparation de l'onglet technique en attente et de la liaison confirmée, actualisation de la vue sans perte de la saisie lors du changement d'onglet. 150 tests Node réussis et six contrôles Firefox Linux hors ligne. Recette ChatGPT réelle, redémarrage avec installation persistante et revue encore requis. Voir le [journal du correctif](journal/2026-12-09-dialogue-stabilisation.md).

## Candidate 0.6.23 · Issue nº 4

AUD-001 à AUD-005 corrigés sur la branche issue de la PR nº 3. Suite Node, parité des bundles et banc Firefox Linux hors ligne vérifiés. La recette sur ChatGPT, les permissions interactives, l’installation persistante, le redémarrage complet et Windows précèdent l’arbitrage A00. [Journal et preuves](journal/2026-12-10-issue-4-dialogues.md)

## Candidate 0.6.23 · Issue nº 6

Conflits de fiche, titres obsolètes, consentement rapproché et lecture des anciens Q-000 vérifiés sur la branche issue de la PR nº 5. ZIP laboratoire reproductible et procédure Linux disponibles pour la recette de Philippe. Qualification fournisseur et arbitrage A00 en attente. [Journal et preuves](journal/2026-12-10-issue-6-qualification.md)

## Candidate 0.6.23 · Issue nº 11, lot A

REC-001 et REC-002 : commandes communes alignées, retour depuis l’assistance et ordre idée → dialogues → suivi. L’accueil Sparkie sur événements locaux confirmés relève du lot B. [Recette et limites](journal/2026-12-11-issue-11-navigation.md)

## Laboratoire · Facettes de Sparkie

Démo autonome conservée sur une branche dédiée. Comparaison du pont simple, du pont-tuteur et de l’aplat à la taille d’une icône de barre. Prototyper les transitions selon leur déclencheur avant d’envisager une intégration. [Journal et recette](journal/2026-12-12-sparkie-facettes.md)

Atelier d’écoute : test sonore depuis l’en-tête, coupure et reprise vérifiées en Chromium, retour par question sur écran étroit. Audibilité et appréciation musicale à confirmer sur l’appareil de recette.

[Recette utilisateur de l’atelier d’écoute](journal/2026-12-12-recette-ecoute-sparkie.md). Quatre essais sur cinq conviennent lors de cette session. Rendre la montée en cadence plus perceptible puis réécouter la transition. L’ambiance légère reste à évaluer sur dix minutes.

Nouvel essai sonore du laboratoire : corde pincée, violoncelle de synthèse lié au tempo et motifs distincts pour quatre actions. Évaluer la reconnaissance des motifs et la lisibilité de l’accélération à l’oreille.

Atelier d’écoute : les variations modifient désormais l’arrangement sur une pulsation commune. Réécouter les changements de rythme, d’articulation et d’harmonie pour vérifier leur lisibilité.

Voix du projet en simulation : jalons, instrumentation des outils, chœur des collaborateurs et accent de sauvegarde Git, sur une pulsation qui suit les interactions. Valider à l’écoute la lisibilité de l’évolution du projet avant de relier ces voix à des états réels.

[Deuxième recette de l’atelier d’écoute](journal/2026-12-12-recette-ecoute-sparkie-v2.md). Les cinq essais conviennent dans le parcours. Le rendu du violoncelle synthétique reste insatisfaisant. Prototype conservé en l’état et chantier sonore en pause. Pour la reprise, explorer les cordes tenues dans une composition plus travaillée.

[Scènes en pistes Ogg](journal/2026-12-12-sparkie-pistes-ogg.md). La structure du mix à partir de prises enregistrées convient en recette. Garder la synchronisation avec la carte et retravailler les voix. Passage des événements simulés aux événements réels à évaluer séparément.
