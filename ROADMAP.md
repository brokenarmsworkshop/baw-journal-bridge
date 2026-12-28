# Roadmap — arbitrage A00 du 15 décembre 2026

## Priorités actives — complément du 15 décembre 2026

Introduction terminée selon le porteur ; qualification complète non vérifiée. J1 en cours avec sas local préalable, Atelier éditorial A05 prioritaire en parallèle et Relais documentaire. Voir [arbitrage détaillé](docs/ROADMAP-BOUCLES-CAPITALISATION.md) et [mandat A05](agents/A05-ATELIER-EDITORIAL.md). Les anciennes priorités contradictoires sont historiques. Diagrammes non validés.


**Référence active : [cycles, capitalisation, pactes et ouverture](docs/ROADMAP-BOUCLES-CAPITALISATION.md).** J0 introduction et trois univers (#24), puis validation utilisateur, J1 première boucle, J2 reprise et capitalisation visuelle/informationnelle, J3 audit comparatif et bifurcations, J4 communauté et communication externe différées. Les mesures facultatives nécessitent un consentement éclairé. Ne pas élargir le chantier d'introduction en cours. Les arbitrages historiques ci-dessous sont conservés, mais ne priment plus sur cette feuille de route.

---

# Roadmap — arbitrage de référence du 13 décembre 2026

[Exports du portrait et proposition de confort](docs/24/INTEGRATION-RECUEIL.md) · Essai des sceaux à arbitrer.

[Fiche technique du recueil](docs/24/INTEGRATION-RECUEIL.md) · Intégration Firefox à qualifier.

[Corpus de référence — audit et amendements](docs/24/recette/AUDIT.md) · Premier lot clos, revue qualitative à mener avant extension.

[#24 · Choisir son univers et déplier les textes](docs/24/README.md) — alignement Technique, décor validé et lot 01, repli SVG, visite animée, confirmation et [recueil, [carte d’audit avec renvois](docs/24/Rencontre.html#audit), [répertoire croisé et métiers émergents](docs/24/filters/README.md), portrait par cadre et orientation, guidé du besoin au résultat vérifiable, étoiles et critères supplémentaires, impression A4, premier essai et bilan de séance](docs/24/RECUEIL.md), rappel contextuel, retour après cinq secondes hors champ et [comparateur Sobre et Standard](docs/24/Comparaison.html) à qualifier, sans fusion. [Recette sur 100 idées 2026](docs/24/recette/PROTOCOLE.md). [Écarts et corrections](docs/24/recette/COMPARAISON.md). [Essai des associations](docs/24/recette/ASSOCIATIONS.md). [Diagnostic du parcours court](docs/24/recette/DIAGNOSTIC.md). · Couverture des 100 idées et préparation du lot social et environnemental. [Corpus de 200 initiatives](tests/parcours24/solidarites.json). · [Mesures et sources du lot 02](docs/24/recette/INITIATIVES.md). · [Vivre ensemble et citoyenneté](docs/24/recette/INITIATIVES.md#passe-vivre-ensemble).
La trajectoire actuelle est présentée dans le [livret de référence](docs/LIVRET-REFERENCE.md) : **P0 consolidation #20**, P1 qualification réelle, P2 accompagnement, P3 extensions conditionnelles, P4 communauté et transmission. Les décisions et versions historiques ci-dessous sont conservées comme traces ; elles ne constituent pas toutes des priorités actives. En particulier, Supabase/PostgreSQL, authentification, synchronisation et autres connecteurs restent des solutions candidates facultatives, non des prérequis P0. Aucune date promise ni promotion de version sans preuve.

[Livret V0.5 en PDF et Markdown](docs/LIVRET-REFERENCE.md#fichiers-de-référence) · Document de travail du 13 décembre 2026.

---

## Historique des jalons et arbitrages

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

## Arbitrage après recette 0.6.13 laboratoire — 9 décembre 2026
REC-005 préremplissage et REC-006 reprise idée/consigne confirmés par utilisateur sur Firefox ; pas une validation exhaustive. Réponse utile déclarée ; environnement et estimations visibles. REC-007 réception balise CONTINUER non confirmée (panneau ouvert manuellement) ; REC-008 nouvelles briques insuffisamment perceptibles. Prochaine candidate P0 : reprise explicite de l'observation liée à la conversation, diagnostics, reconnaissance de DOM alternatif et signaux sur plusieurs tours, suggestions contextualisées et dédupliquées, première maturation validée, navigation vers nouveautés. Ne pas refaire le préremplissage validé. Sparkle, pactes, inventaire et bibliothèque documentés ; détails graphiques et communauté différés. Main code inchangé jusqu'à recette.

Précision de conception : parcours narratif composé dynamiquement (livre dont vous êtes le héros), bibliothèque de ressources et actions vérifiées préconstruites, pas de wizard rigide. REC-007/008 restent P0 ; qualifier d'abord réception des signaux, suggestions divergentes et reprise, sans générateur d'interface arbitraire.

## Jalons proposés — Sparkie, le premier compagnon (candidate laboratoire 0.6.15)
La branche lab-0.6.14 existe (HEAD observé 2fcf68f36c601e77b29ce84ad55f03c6b276b35b), distincte de main ; capitaliser sur ses composants Q-000, journal volontaire et métriques. P0 REC-007/008 et recette réelle de 0.6.14 avant promotion ; ne pas refaire le préremplissage validé. J0 origine minimale et accueillante ; J1 compagnon contextuel ; J2 propositions proportionnées ; J3 capitalisation et réversibilité ; J4 bilan mesuré volontaire ; J5 autonomie, portabilité et confidentialité transversales. Périmètre du prochain livrable à arbitrer par l'utilisateur. Aucun changement de code ni numéro de version publié dans ce lot. Voir [principes et critères](docs/SPARKIE-PRINCIPLES.md).

## Arbitrage après retour utilisateur 0.6.15 — prochaine candidate 0.6.16
Priorité P0 : listener réel et cycle de vie de Capitaliser, acceptation explicite chat/Bridge, historique depuis l'idée, bibliothèque et espace Quêtes conditionnels, hublot permanent et cliquable, toc toc testable, son facultatif, repli après environ 60 s sans interaction, retrait du bouton permanent vers les outils historiques. Voir [cycle de vie](docs/QUEST-LIFECYCLE.md). Audit à la demande, indicateurs essentiels par défaut et diagnostic système proportionné : [Q-AUDIT](bible/quetes/Q-AUDIT.md). Curiosités et compagnon natif reportés. La 0.6.15 laboratoire est disponible ; le toc toc est signalé non fonctionnel sur Firefox réel. La 0.6.16 n'est pas livrée dans ce lot documentaire ; REC-007/008 ouverts.


## Arbitrage utilisateur — croissance progressive, candidate laboratoire 0.6.18
Anticiper la navigation escamotable et les effets utiles pour accompagner les besoins réels. Langage de Sparkie codifié ; première quête accomplie → nouvel onglet local et accès latéral ; bibliothèque sur acquis effectif ; retour et retrait sans perte. REC 0.6.17 : 12/23 validés, 11 non vérifiés, son et habillage des balises en régression signalée. Candidate distincte [lab-0.6.18](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/lab-0.6.18) au SHA b468b4ded1e6e4ee7cfd1531f978fb4a0681c92a : code versé, 248 contrôles V8 déclarés dans son journal (235 + 13, non équivalents à des tests navigateur) ; suite Node et recette réelle non exécutées. Priorité P0 : recette ciblée et protection de fin de session avant choix de conservation. Ne pas promouvoir le laboratoire avant qualification. Aucun compte, Git, audit ni base supplémentaire imposé. Voir [langage](docs/SPARKIE-LANGUAGE.md).


## Arbitrage de recette 0.6.18 — accès direct et support séparé
Retour REC-018-01 : repli de l'idée observé ; transition plus douce et résumé visible à prévoir. REC-018-02 : séparer conversation de l'idée et assistance technique ; ne pas mêler audit et maturation. Prochaine candidate : menu inférieur unique replié recensant les fonctionnalités, accès direct sans quête obligatoire, interrupteur mode développeur mémorisé dans les préférences Sparkie, création/association du dialogue technique sur demande explicite. Préserver les accès suivi et préférences, la sobriété et les consentements. Voir [accès direct](docs/TOOL-ACCESS.md). Lot documentaire seulement ; version en recette inchangée.

## Décision — BJB/2, conteneurs minifiés et signature B!
Unifier toutes les balises visibles et titres suggérés sous B!, sans changer silencieusement BJB/1 ou Q-000. Identité, progression minimale, sauvegarde de reprise volontaire ; aucune dépendance obligatoire à la mémoire fournisseur, Git ou un compte. [Contrat de conception BJB/2](docs/PROTOCOL-BJB2.md). P0 : recette navigation/associations et stabilité des balises existantes, puis rendu commun, grammaire stricte et tests, avant émission BJB/2. Lot documentaire uniquement ; aucune nouvelle version ni qualification.

## Retour d'expérience — collaboration IA (12 décembre 2026)
Capitaliser les pratiques de cadrage, autorisations, continuité jusqu'au résultat, dialogues par chantier, audit critique, ADR et versement Git effectivement vérifié. Fiches courtes et copiables, proposées en contexte par Sparkie et accessibles directement, sans imposer de quête ni d'outil. [Retour d'expérience](bible/retours-experience/2026-12-12-collaboration-ia.md). Lot documentaire uniquement ; intégration UI après stabilisation P0, aucune nouvelle version.

## Présentation publique de Sparkie

La fiche présente le pont qui se construit autour de l’idée, l’accompagnement facultatif de Sparkie et les informations qui doivent éclairer chaque choix d’outil. Le laboratoire reste le lieu d’expérimentation. [Journal](journal/2026-12-12-fiche-publique-sparkie.md)

[État public au 12 décembre](journal/2026-12-12-etat-public-bridge.md) : archive de l’extension, correctifs en validation et prototypes de laboratoire, avec des preuves et limites distinctes.

[Logo public Sparkie](journal/2026-12-12-logo-public-sparkie.md) : le feu follet bleu introduit les README français et anglais.
