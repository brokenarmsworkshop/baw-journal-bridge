# Stratégie de test et recette
## Unit tests
`node --test tests/*.mjs` et `node --check` sur les scripts. Les tests Node emploient des fixtures synthétiques et DOM simulé ; ils ne prouvent pas la compatibilité au site. Exécuter avant chaque versement de code.

## Matrice
| Domaine | Cas à couvrir | État |
|---|---|---|
| Profils | dépôt/branche/chemins, rejet traversal, inconnus | simulé |
| Routage | association exacte, remplacement, domaine étranger, séparation projet | simulé |
| Permissions | pas de lecture sans opt-in, révocation, changement URL, double injection | simulé |
| Détection | marqueur explicite, doublons, absence de rôle, racines imbriquées/indépendantes, exclusion utilisateur | simulé ; réel KO/non qualifié |
| Diagnostics | codes, compteurs, sélection sans texte brut, copie manuelle | simulé et retours réels |
| Sidebar | manifest natif, contrôle présent, clavier, clair/sombre, changement onglet | contrôle statique ; recette complète à faire |
| BJB/1 | pictogramme seul, mauvais préfixe/suffixe, UUID, mauvais projet/route, doublon, types, GIT, variation Unicode, faux signal cité | prévu |
| Git | lecture HEAD et SHA, refus accès, vérification événement, aucune écriture automatique | à qualifier |
| Multi-poste | comptes et isolation, révocation, panne réseau | prévu, non implémenté |

## Protocole réel
Firefox Windows et Linux, relever version navigateur/extension et commit. Charger temporairement, associer deux conversations fictives, autoriser l'accès explicitement, activer listener, tester transmission dans réponse et dans message utilisateur, vérifier absence de fausse attribution, navigation, rechargement, désactivation, révocation, absence de données brutes dans le log. Vérifier mode dégradé et retour au Git. Le module temporaire ne persiste pas au redémarrage : distinguer rechargement page et redémarrage Firefox. Conserver uniquement résultats techniques minimaux et codes ; ne pas publier les journaux utilisateur bruts. Résultat KO doit rester visible.

## BJB/1 manual acceptance (0.5.0)
Associate a synthetic chat, create TX A03, copy and manually submit test prompt, scan active chat. Expect one unverified/unattributed proposal. Repeat scan (no duplicate), switch to another associated route (no match), reload sidebar (registry persists), check malformed and isolated pictograms are ignored. Record version and fixed BJB_* diagnostic codes only. This acceptance is pending on real Firefox.

## Status dashboard (0.5.1)
40 Node tests passed (including static header controls); SVG rendered by Inkscape at 16, 32 and 64 px. Browser acceptance pending: associated vs unassociated tabs, Git always unverified, storage access failure, keyboard focus and compact sidebar. A local Chromium simulation could not launch because its binary was unavailable.

## Compact badges (0.5.2)
Five simulated DOM tests: exact marker retained, restore, exclusion of user/malformed/mixed prose, repeat operation, route/registry change and mutated nodes. Total 45 Node tests; syntax checks. Real Firefox acceptance pending: expand/collapse, scan while compact, restore, route change, reload, keyboard and light/dark. Refresh page after extension disable if display remains.

## Automatic BJB/1 (0.5.3)
Previous manual acceptance: detection, compact rendering and expansion observed on user's Firefox; not full cross-platform acceptance. Seven additional VM/bundle tests cover consent, permission, scope, new response, repeat/observer deduplication, stop and revocation. Test real browser: enable BJB/1 on associated synthetic chat, issue fresh signal, manually submit test prompt, wait for automatic compact badge, inspect counts, expand, stop, verify original restored. Check other chat remains untouched. `node scripts/build-bjb.mjs --check` checks classic bundle parity.

## Firefox activation regression (0.5.4)
0.5.3 real activation failed with user gesture restriction; manual detection/compact/restore worked. Four tests simulate immediate permission request, denial/exception, route change and injection rollback. 56 Node tests passed; real Firefox retry pending.

0.5.4 follow-up: user confirmed correction works on Firefox; detailed fresh-signal, stop/revocation and cross-platform checks remain open.

## Badge navigation (0.5.5)
Six additional tests check trusted click, exact local target, focus, cross-project and invalid URL, sender/route/private denial, journal URL construction. 62 Node tests, both generated bundles checked. Real Firefox: click expanded TX recipient, try existing and missing association, journal link, switch route, no automatic navigation or prompt.

## 0.6.1 hotfix
69 automated Node tests pass, generated bundle parity and syntax checked. Test on Firefox without clearing storage: select project, reopen sidebar, add another, activate agents, return to A00, attempt to associate A03 to the same conversation (must reject), open separate A03, test old valid signal then fresh signal. Check four views, icon status, credits and remote DB shown unconfigured.

0.6.2: 70 tests pass, including no duplicate content header; visual Firefox acceptance still required.

0.6.3: 72 tests pass; theme selection wiring, header access, original Git SVG and local PNG assets. Chromium launcher cannot start (missing binary). Firefox recipe: automatic light/dark, manual overrides and persistence, readable icons and logo at narrow widths; confirm profile and associations unchanged.

0.6.4: verify logo switching at 280 px and above/below, circle and peripheral text not displayed, light/dark contrast, no overflow. 73 automated tests pass; visual Firefox acceptance pending.

0.6.5: 79 automated tests including mocked fresh-sidebar runtime, GitHub validation/pagination, project file checks, session token deletion and settings close. Actual Firefox: fresh setup without clearing an existing install, open Git, connect a fine-grained read-only token, list repositories, select/configure, confirm ChatGPT session, verify files and activate agents. Never paste a real token into the test log or chat.

## 0.6.6 connection status
79 Node tests pass. Simulated onboarding verifies the GitHub login and expiration display, a rejected recheck and successful retry, named ChatGPT confirmation, tab closure and clearing confirmation. Bundle parity and script syntax checked. Actual GitHub token and clipboard acceptance on Firefox remain pending.
The simulated import also verifies automatic repository listing and local registration without manual data entry.

## 0.6.7 workspace continuity
79 Node tests pass. The simulated onboarding covers import, journal navigation, prepared opening instructions, linking and reopening an existing chat, and restoring project state on sidebar reload. Live ChatGPT DOM recognition and Firefox acceptance remain pending.

0.6.8: verify editing the proposed token name, refresh, copying and reopening the sidebar. 80 automated tests pass.

### Recette manuelle 0.6.8 — GitHub
1. Ouvrir GitHub : sans projet, le panneau indique la connexion et l’import.
2. Créer un jeton GitHub de test en lecture seule (Metadata, Contents), sélectionner un dépôt, définir une durée, copier le nom proposé puis coller le jeton uniquement dans le Bridge.
3. Vérifier : login, valeur masquée, échéance si GitHub la communique, liste des dépôts.
4. Importer le projet, vérifier ses fichiers, revenir à l’espace de travail. Pictogramme vert si accès connu et projet vérifié.
5. Ajouter un autre jeton (autre compte ou autre dépôt), sélectionner le premier projet, vérifier classement et couleur.
6. Activer le premier interrupteur, vérifier que le second s’éteint. Neutraliser, contrôler le bandeau ; réactiver.
7. Retirer un jeton inactif, vérifier que l’autre demeure. Révoquer un jeton de test sur GitHub puis revérifier : rouge si refusé.
8. Fermer et rouvrir le panneau : projet et jetons de session conservés. Redémarrer Firefox : secrets oubliés, projet conservé. Ne jamais copier les secrets dans les logs.

## 0.6.9 — recette à effectuer
Vérifier le profil public sans jeton, les libellés de visibilité après import public/privé, les anciens profils (visibilité inconnue), le bandeau actif, les liens du catalogue et du cas fictif. Vérifier la préservation des associations et la gestion des jetons. Aucun test Node ni Firefox exécuté pour ce lot dans cet environnement.

## 0.6.10
Tests ajoutés : node --test tests/test_demo.mjs (non exécutés ici). Recette : ouvrir la démonstration sans jeton, changer chacun des huit contextes, simuler, quitter et contrôler que le projet réel et les jetons ne changent pas. Vérifier absence d'envoi depuis la simulation, retour Git et autres vues. Tester les trois thèmes existants. Refonte visuelle différée.

## Recette du parcours autonome — cible après 0.6.10
Le retour utilisateur confirme la visualisation du contexte associatif et de la liste des agents ; la transmission actuelle ne produit aucun effet réel. Ne pas confondre avec recette complète. Tester en environnement privé : Git absent, session sans jeton, lecture, écriture explicitement autorisée ; compte IA confirmé, formule et réglages inconnus/déclarés/vérifiés, création ou association réelle du projet, persistance, sélection de contexte et personnalisation ultérieure des agents, reprise et conversion Git sans perte. Cas négatifs : permissions refusées, quota, fournisseur inaccessible, projet public contenant des données privées, conflits de mandat, changement de compte, régression des routes. Aide claire sans sollicitation obligatoire. Aucune donnée réelle sensible. Noter résultats observés, coûts et écarts ; ne pas annoncer un test non réalisé. Ce lot documentaire ne change pas le code.

## 0.6.11 REC-000
Profil Firefox neuf sans Sync ni sessions fournisseur. Charger édition laboratoire, vérifier aucun projet sélectionné, Git facultatif, idée vide, copie manuelle et ouverture ChatGPT, panneau IA distinct, choix déclarés, bouton déconnexion, conservation du profil standard. Tester déconnexion et arrêt surveillance. Tests Node ajoutés/adaptés, non exécutés ici. Ne pas annoncer une recette complète.

## 0.6.12 candidate Q-000
Lancer node --test tests/test_quest_core.mjs tests/test_quest_ui.mjs puis suite complète et node --check. Vérifier Firefox Linux/Windows : profil normal vierge, permissions refusées puis accordées, nouvel onglet uniquement, champ vide, jamais d'envoi automatique, changement d'URL, brouillon existant, fermeture, arrêt observation, réponse non liée, lecture volontaire, export, animation réduite, reprise profil standard. Le nouveau panneau n'altère pas les données historiques. Recette réelle non effectuée dans ce lot.

Revue Q-000 : 19 assertions moteur + 78 références HTML contrôlées + 36 assertions DOM/Firefox simulés sur commit 86ef351. Ces contrôles ne remplacent ni les tests Node ni la recette réelle. Vérifier également le passage manuel et la révocation, le texte de consentement et l'arrêt des animations.

## 0.6.13 — REC-005 / REC-006
Retour utilisateur 0.6.12 : nouvel onglet ouvert mais pas de préremplissage ; temps et tokens estimés affichés ; idée perdue au retour. Recharger le panneau, vérifier reprise du brouillon, de la consigne et du cadrage dans la même fenêtre. Fermer Firefox puis vérifier idée seule si option locale activée. Oublier et vérifier suppression. Refuser accès puis réessayer dans onglet racine actif : diagnostic précis, champ unique, aucun écrasement, aucun envoi. Tester notamment interface sans compte. Aucune reprise d'observation automatique au rechargement. Comparer les compteurs uniquement comme estimations visibles.

Vérifier aussi qu'un formulaire non reconnu ne reçoit aucun texte, et qu'une fenêtre non persistante n'efface pas la copie durable existante. Stockage durable unique au profil, non synchronisé.

## 0.6.14 — REC-007/008
Vérifier sur Firefox réel : démarrage compact, aperçu et consentement, préremplissage inchangé, balise CONTINUER puis EXPORT sur tour suivant, absence de balise et DOM alternatif, reprise explicite après fermeture panneau, arrêt si autre conversation, consentement mots-clés, différences de pistes, aucun nouveau droit, onglets accessibles, modes Sparkle et mouvement réduit, notes validées/retirées/réactivées et export sans Git, compte et alternatives non imposés. Suite Node non exécutée ici.

0.6.14 : 10 assertions moteur + 199 contrôles statiques/ciblés + 33 assertions DOM/API simulées avant dernier delta ; dernier delta 193 références et syntaxe vérifiées. Vérifier la lisibilité du statut sans ouvrir le diagnostic, le repli après reprise, le journal et les trois modes d'effets. Aucun test de rendu ou navigateur réel.

## 0.6.15 — recette hublot
Vérifier nouvelle installation laboratoire, reprise 0.6.14, écrans étroits et clavier, modes sans/discret/ludique et mouvement réduit, animation finie, panneau caché, préremplissage et secours, signal CONTINUER/EXPORT/PROJET, apparition contextuelle et report, journal sans perte, métriques désactivées et bilan après deux heures écoulées consenties. 290 contrôles V8 + 13 assertions DOM simulé du Living Engine réussis. Nouveau test Node à exécuter. Suite Node et recette réelle non exécutées.

## 0.6.23 — registre et navigation
9 tests registre + 18 tests intégration simulée/structure exécutés dans V8 ; fichiers tests/dialogue-registry.test.mjs et tests/dialogue-sidebar-integration.test.mjs. DOM, stockage, onglets et permissions simulés, pas de qualification Firefox. Git direct DNS indisponible, suite Node complète non exécutée. Recette prioritaire et limites : [journal 0.6.23](../journal/2026-12-09-lab-0623.md).

## Qualification indépendante
Le workflow Bridge QA vérifie syntaxe et suite Node complète sur le SHA exact de la branche de correction. Il ne valide ni le DOM de ChatGPT ni la persistance réelle de Firefox. Tout échec est bloquant ; ne pas modifier les assertions pour faire passer une régression. Recette réelle et revue requises avant promotion.

## Banc Firefox hors ligne du registre — BJB-FIX-0001

Dans un profil temporaire local, lancer geckodriver avec `MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1 geckodriver --port 4444`. Depuis le dépôt, exécuter `python3 tests/firefox-dialogue-smoke.py`. Le script installe le module temporairement, utilise des associations synthétiques et passe Firefox hors ligne avant le scénario. L'option `--firefox` sélectionne le binaire et `--driver` l'adresse du serveur WebDriver. Le test vérifie les API et le rendu du panneau sans compte. Pour la couverture, les échecs et les limites observés, voir le [journal du correctif](../journal/2026-12-09-dialogue-stabilisation.md).

## Issue nº 4 · Registre des dialogues

Lancer `node --test tests/*.mjs` et `node scripts/build-bjb.mjs --check`. Le banc Firefox hors ligne couvre aussi la route de projet, une sonde sur DOM synthétique et la propagation du retrait entre fenêtres. [Scénarios, preuves et recette fournisseur](../journal/2026-12-10-issue-4-dialogues.md)
