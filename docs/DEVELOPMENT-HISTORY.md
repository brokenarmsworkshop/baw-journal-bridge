# Carnet de création — BAW Journal Bridge
Ce document explique le cheminement, les erreurs, les hypothèses écartées et les décisions. Il est complémentaire aux entrées chronologiques de [journal](../journal/README.md) et n'est pas un journal brut de conversations.

## Origine et architecture
L'objectif est de coordonner plusieurs conversations et projets Git sans serveur imposé ni API IA payante. Le navigateur observe uniquement les conversations autorisées ; Git conserve le canon. Un service de synchronisation optionnel pourra être développé ; n8n est facultatif. Développement public indépendant, usages et profils internes séparés. MIT. Le modèle de dépôt est fourni en exemple. Le module est alpha, non signé et non publié sur Mozilla Add-ons.

## Cycle d'expérimentation du 8 décembre 2026
| Version | Modification | Tests automatisés locaux | Observation réelle / état |
|---|---|---:|---|
| 0.4.0 | Première alpha publique, profils génériques, listener natif | 22 | Chargement temporaire déclaré par le testeur ; listener non qualifié |
| 0.4.1 | Panneau latéral natif, navigation, état, thème clair/sombre | 25 | Mise à jour déclarée ; association initialement grisée, puis surveillance en attente |
| 0.4.2 | Journal technique local, distinction injection/DOM, protection du résultat manuel | 27 | Injection réussie et DOM_NO_ASSISTANT en automatique et manuel |
| 0.4.3 | Comptage de 25 catégories de marqueurs HTML, sans texte | 28 | main=1, iframe=1, articles=0, marqueurs usuels=0, shadow roots ouverts=0. L'iframe n'a pas été identifiée comme conversation |
| 0.4.4 | Diagnostic de l'ascendance du message sélectionné | 29 | Classes à sémantique prose et group observées, aucun attribut de rôle identifié |
| 0.4.5 | Ascendance 28 niveaux, classes structurelles et commandes classifiées | 30 | Comparaison : thread-scroll-container partagé, group/user-message chez utilisateur, prose chez assistant ; boutons modifier/copier aussi dans des ancêtres communs |
| 0.4.6 | Compatibilité thread et exclusion des groupes utilisateur | 32 | DOM_NO_ASSISTANT persiste dans les logs réels |
| 0.4.7 | Racines imbriquées/masquées, compteurs des gardes R/V/U/P/Q/S/A | 33 | Pas de nouveau résultat réel confirmé |
| 0.5 (prévu) | BJB/1 : protocole indépendant de la présentation, identité et événements | — | Spécification uniquement |

Les chiffres représentent les tests Node exécutés dans l'environnement de développement, pas une recette Firefox complète. Les observations réelles proviennent de retours de test, pas d'une inspection directe du poste. Aucun succès du listener réel n'est établi. Les journaux publics ne contiennent ni données privées, ni URLs de conversation ni logs bruts.

## Leçons
- L'interface du site n'est pas une API stable : prouver l'injection ne prouve pas l'identification du rôle.
- Préférer des diagnostics explicites à des échecs silencieux. Ne pas réduire les protections du navigateur.
- Les heuristiques DOM doivent échouer prudemment. La présence d'un conteneur prose ou d'un bouton copier ne garantit pas la provenance.
- Un protocole textuel avec préfixe/suffixe et identifiants réduit les faux positifs, mais ne prouve pas l'authenticité.
- Les tests simulés doivent être complétés par une recette reproduisant la structure réellement observée et une recette physique Windows/Linux.
- Une mise à jour doit préserver le même dossier temporaire et ID extension. Le ZIP main reste le canal pratique en alpha ; les instantanés versionnés se distinguent des publications signées.

## Prochaine étape
Implémenter BJB/1 avec parser, générateur et contrôles d'identité ; prototypes testés hors navigateur avant essai réel. Maintenir les anciennes détections comme non vérifiées. Séparer lecture de signal, identification d'auteur, validation Git et navigation.

## 0.5.0 — BJB-FEAT-0001
The previous assistant-role detector remained unqualified on real Firefox. The alternative is a locally issued strict envelope and explicit scan of the active conversation. Recognition does not authenticate authorship. Local 100-event registry and scoped matching; no new permissions. 39 automated tests, browser acceptance pending. See [run](../journal/2026-12-08-bjb1-local.md).

## 0.5.1 — BJB-UX-0002
Original bridge icon and compact header status dashboard. Git access remains unverified, local DB means Firefox storage only; ChatGPT association is not listener confirmation. Real Firefox acceptance remains pending.

## 0.5.2 — BJB-UX-0003
Explicit compact native details for exact local issued BJB/1 markers, reversible display-only. 45 Node tests passed; Firefox acceptance pending. No new permission, no automatic listener or Git confirmation.

## 0.5.3 — BJB-FEAT-0004
Real user feedback confirmed V0.5.2 detection, compact badge and expanded exact marker. No raw identifiers/screenshot published. Automatic BJB/1 is implemented with separate route opt-in and shared generated bundle; 52 Node tests, real automatic test pending.

## 0.5.4 — BJB-FIX-0005
Firefox real test failed at automatic activation because permission request followed an asynchronous context read. Direct gesture call, post-grant scope revalidation and stage-specific diagnostics; 56 Node tests, real acceptance pending.

Follow-up 2026-12-08: user confirmed 0.5.4 activation correction works in Firefox. Full automatic regression remains open.

## 0.5.5 — BJB-FEAT-0006
Trusted-click navigation in expanded badges. Revalidation in background, same-project target only, journal opening distinct from verification. 62 Node tests; real Firefox acceptance pending.

## 2026-12-08 — BJB-DOC-0007
Documented graphics design and asset licenses, with reference attribution and proposed AI chip. No change to 0.5.5 runtime. Reprioritized navigation acceptance then database/auth/sync.

## 0.6.1 — BJB-FIX-0009
Corrects 0.6.0 local alpha regression: visible project creation, independent persisted project selection, explicit navigation between workspace, agents, transmissions and settings; protected route association. Monochrome original icons and explicit credit for the non-bundled bridge reference. 69 Node tests pass; real Firefox pending.

## 0.6.2 — BJB-UX-0010
Remove duplicated native sidebar title. Compact header, 70 tests pass; Firefox acceptance pending.

## 0.6.3 — BJB-UX-0011
Unified theme system, visible settings shortcut, official BAW identity and attributed Surprizi bridge artwork, restored previous Git icon. 72 tests pass; browser validation remains pending.

## 0.6.4 — BJB-UX-0012
Official B! compact wordmark, narrow-sidebar responsive switching and display-only crop; 73 automated tests pass.

## 0.6.5 — BJB-UX-0013
First-run Git wizard, session-only fine-grained token, project checks, contextual status and exclusive retractable settings. ChatGPT user-confirmed session; remote DB pending. 79 tests pass, actual Firefox and GitHub account recipe pending.

## 0.6.8 — BJB-FIX-0016
Editable suggested token name, session-only customization retained during refresh. 80 tests pass; real Firefox acceptance pending.

0.6.8 complément : gestion multicomptes, interrupteurs exclusifs, choix du projet en tête et pictogramme GitHub Lucide ; 80 tests Node.
