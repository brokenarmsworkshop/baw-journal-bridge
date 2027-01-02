# Candidat 0.6.23 · session 1 du 02/01/2027

**Non qualifié. Promotion suspendue.** La revue Mistral, le choix du canal, les essais Firefox sur cible et la décision du propriétaire restent requis. Ne clore aucune PR source sur ce seul tableau.

Base après #39 : `669bb2d7a7de8ba47863dd831ef700847f2773c2`. Aucune tête `candidate-0.6.23-*` au relevé initial. Neuf sources (#22 et les huit lignes ci-dessous) et cinq PR différées (#1, #13, #23, #25, #26) encore visibles au relevé initial. Aucun apport de ces cinq dernières. Source unique #22 à `40d372bd533e4023ac4f831808c1c784d4b1c5b0`. Reprise des arbres extension et tests et des scripts de construction, sans rejouer la pile ni reprendre les anciennes livraisons. La documentation de main reste la référence.

## Matrice de reprise

« Couverte » désigne le comportement testé sous Node Linux. Les tests de panneau utilisent des doublures. Les noms courts ci-dessous désignent des fragments de titres exécutables avec `node --test --test-name-pattern='REC-001' tests/*.mjs` en remplaçant le motif. Les fichiers sont dans tests. Les huit têtes sont celles du [tri](TRI-FILE-29.md).

| PR | Exigence | Fichier et test | État et contrôle restant |
|---|---|---|---|
| #2 | Retrouver les deux rôles après rechargement | dialogue-registry.test.mjs · migrate both legacy roles | Couverte sur données synthétiques |
| #2 | Ne pas restaurer une association retirée | dialogue-sidebar-integration.test.mjs · unlink persists across reload | Couverte. Écart à reprendre en revue des quatre fichiers divergents de #3 avant clôture, notamment accès et navigation réelle |
| #3 | Association volontaire sans injection ni doublon | dialogue-sidebar-integration.test.mjs · fresh sidebar et preparation and matching listener | Couverte |
| #3 | Refuser une autre fenêtre ou une route réécrite | même fichier · retrieval does not focus | Couverte |
| #5 | Refuser les collisions et formats inconnus | dialogue-registry.test.mjs · reject role collision et malformed persisted registry | Couverte |
| #5 | Effacer la fiche sans perdre le lien | dialogue-sidebar-integration.test.mjs · removing fiche content | Couverte |
| #7 | Empêcher une écriture périmée de rétablir une fiche | même fichier · delayed save from window two et a stale idea edit | Couverte |
| #7 | Connexion effective après ouverture | même fichier · REC-P0-003 et firefox-dialogue-smoke.py | Écart à reprendre sur cible. Le bouton simulé ne prouve pas R06 |
| #12 | REC-001, retour sans doublon | dialogue-sidebar-integration.test.mjs · REC-001 | Couverte en simulation |
| #12 | REC-002, ordre idée, dialogues, suivi | même fichier · REC-002 | Couverte en simulation |
| #14 | Accueil local, orientation sans Git | test_guest_journey.mjs · chat and local scaffolds et test_discovery_ui.mjs · rail and separate discovery tab | Couverte pour le contenu local et la structure. Report tracé du prologue J0 vers #24 |
| #17 | Valider explicitement, retirer puis conserver la copie | test_quest_state.mjs · quest lifecycle et a resume uses only | Couverte |
| #17 | Réexport sans perte après revalidation | test_portable_journey.mjs · R13 et firefox-dialogue-smoke.py --guest | Couverte sous Node. Écart à reprendre sous Firefox |
| #18 | Parcours invité malgré une limite fournisseur | test_guest_journey.mjs · guest limits | Couverte pour la voie locale. Accès réel non qualifié |
| #18 | Reprise Markdown et parcours après fermeture | test_portable_journey.mjs · Markdown preserves et firefox-dialogue-smoke.py --guest | Couverte pour la sérialisation. Écart à reprendre après fermeture complète sur cible. Report de la carte enrichie #26 vers #11 |

## R13 et limites

Sur #22, le test ajouté échoue à la deuxième validation car la copie précédente est absente. La correction conserve les versions validées distinctes lors du remplacement, dans la section lisible et dans les données de reprise du parcours Markdown. Le test compare les textes exacts après deux revalidations et refuse un historique endommagé. Le test Firefox invité vérifie désormais le troisième téléchargement même sans option d’audit. Aucune récupération rétroactive des données déjà perdues.

L’export de l’acquis seul reste limité à la copie courante. L’export du parcours contient aussi les versions retirées. Le relire avant partage. Les limites de 100 événements et 4 Mio subsistent. Conserver les originaux séparément, notamment avant une réimportation dans une version antérieure qui ignore cet historique.

## Décision de canal

| Option | Installation et chemin | Migration et retour arrière |
|---|---|---|
| Identité publique de main 0.6.11 | Identifiant Gecko public existant. Une mise à jour remplacerait l’installation correspondante. Le panneau historique popup.html deviendrait quest.html. | Préserver le profil, exporter avant mise à jour, tester la reprise des clés existantes et la révocation. Retour via profil sauvegardé et paquet antérieur compatible. Adapter le script réservé au labo et refaire la recette si ce canal est retenu. |
| Identité laboratoire 0.6.23 de #22 | Identifiant Gecko lab distinct, panneau quest.html, accès aux outils via popup.html. Stockage local séparé du public. Une ancienne installation lab peut partager cet identifiant. | Utiliser un profil Firefox de test vierge. Import explicite des seuls exports compatibles, sans copie automatique des permissions ni des associations. Pour revenir, exporter, retirer le labo et rouvrir le profil public intact. |

**Recommandation à arbitrer** — conserver provisoirement le manifeste de #22 pour la recette isolée. Aucun changement de canal public décidé. Les deux manifestes déclarent clipboardWrite, storage, activeTab et scripting. Les accès tabs, ChatGPT et API GitHub restent facultatifs. Tester octroi, refus et révocation sur le profil retenu.

## Vérification avant décision

Exécuter la suite Node et le contrôle syntaxique du workflow Bridge QA. Sur profil synthétique neuf avec geckodriver local et Firefox, lancer `python3 tests/firefox-dialogue-smoke.py --guest --archive CHEMIN_ZIP` puis le même essai sans --guest. Contrôler aussi le redémarrage complet, la reprise, l’absence de doublons et les permissions selon [INFRA-DEV](INFRA-DEV.md). R06 reste au propriétaire sous Windows sur une route autorisée, avec vérification de la connexion effective puis désactivation. Ne joindre aucun contenu de conversation. Toute modification du produit exige une nouvelle empreinte et une nouvelle recette.

## Artefact de recette unique · laboratoire 0.6.23

- Commit produit `cf0e1bf3c26806925bacf56353eab787eb4d0518`. Les ajouts documentaires ultérieurs ne changent pas le paquet.
- `BAW-Journal-Bridge-0.6.23-laboratoire-cf0e1bf3c268.zip` hors Git.
- SHA-256 `548c3a0b687824274778b195874b3c45dcc3dc319b9d33e771e3fc1291e478d9`.
- Reproduire avec `python3 scripts/package-lab.py cf0e1bf3c26806925bacf56353eab787eb4d0518 ../artefact20`, puis vérifier dans le dossier cible avec `sha256sum -c *.sha256`. Deux constructions locales identiques et contrôle ZIP réussi.
- Linux local, Node 24.22.3, 193 tests sur 193 réussis. Syntaxe des modules et compilation du banc Python vérifiées. Firefox et geckodriver indisponibles localement. Le contrôle GitHub Actions utilise Node 22. Consulter le résultat attaché à la PR avant toute décision.

Le seuil de neuf concerne les sources retenues pour #20. Les cinq reports restent ouverts hors séquence. Aucune clôture effectuée.
