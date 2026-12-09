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
