# REC-P0-003 · audit du candidat aec88842787d

**Recette Windows refusée.** Firefox a ouvert ChatGPT sans texte visible. Après collage et envoi manuels, la commande de connexion n’a pas donné le résultat attendu. Version, état de la permission, URL et message affiché inconnus. Les scénarios ci-dessous reproduisent des défauts possibles, sans attribuer à distance la cause de l’incident.

## Chemins accessibles et décisions

Inventaire statique du paquet de 43 fichiers. Le manifeste désigne quest.html et deux scripts d’arrière-plan. Le clic sur l’icône bascule la barre latérale via background.mjs. Aucun popup automatique. Les scripts .js sont construits depuis les sources .mjs. Comptage HTML hors commandes créées dynamiquement : 85 champs ou commandes dans quest, 2 dans discovery, 95 dans popup. Les 13 data-tool utilisent une délégation, spark-open et spark-dismiss passent par living-engine, git-copy-name et git-copy-description sont liés par boucle. Aucun module MJS sans référence textuelle repéré. Une référence ne démontre ni l’accessibilité ni le fonctionnement.

| Entrée et événement | Gestionnaire et état | Résultat et décision |
|---|---|---|
| Idée, saisie puis Préparer | quest.mjs, buildPrompt, saveDraft, storage.session par fenêtre | Aperçu Q-000 avec repère, sans envoi. Conserver, vérifié hors ligne. |
| Autoriser et préparer, Réessayer | prepareInTab → permission hôte → tabs.create ou query → fillNewDialogue → fillComposer | Échec humain. Le bouton principal ne copiait rien dans le presse-papiers. Vérification immédiate du champ uniquement. Refactoriser ce chemin unique. |
| Copier le message, Ouvrir sans injection, voie invitée | manual écrit le prompt, open-manual ouvre uniquement, guest-copy produit une autre consigne sans repère | Distinguer explicitement copie, insertion et ouverture. Préserver la voie invitée indépendante. |
| Chats connectés → Connecter ce chat | renderDialogueNav → associateMain → permission, onglet actif de la fenêtre, mainAssociationRoute, inspectIdeaOpening puis mutateRegistry | Échec humain. Registre local questDialogueRegistryV1. Une URL reconnue sans repère peut être liée pour naviguer, sans suivi. Un repère confirmé permet de proposer la lecture séparément. |
| Retrouver, vérifier, déconnecter | retrieveDialogue, associateMain(route), forgetStoredMain | Conserver les cartes dynamiques. Navigation sur adresses synthétiques vérifiée. Le raccourci main-dialogue-return est lié mais maintenu masqué. Candidat à retirer après vérification. |
| Assistance et lecture | prepareSupport, associateSupport, observe, halt, revoke | Rôle distinct et consentement indépendant. Conserver les garde-fous. DOM simulé pour les signaux. |
| Continuer sans chat, Capitaliser | offerCapitalisation, transition, session, discovery.html via openDiscovery | Conserver. Quêtes et bibliothèque sont des vues. La copie relue et le cadrage modifiable peuvent diverger. |
| Exporter le parcours, Rouvrir | exportJourney, importJourney, storage.session | Référence pour la reprise durable, testée sur fichier réel. Les exports de note, de cadrage et de bibliothèque sont partiels. Conserver et clarifier. |
| Ancien espace, outils Git et IA | popup.html et popup.mjs via lien ou paramètre view, projets, routes, jetons locaux | Historique toujours accessible. Préparation et copie d’agent concurrentes, non qualifiées dans P0. Isoler ces commandes après arbitrage, conserver migrations et données. |
| Surveillance historique | background.js, auto-listener.js, auto-bjb.js, badge-navigation.js | Dépend des routes et autorisations historiques. Auditer les profils existants avant retrait du paquet. Ne pas assimiler au suivi Q-000. |
| Facettes, constellation, son expérimental | Branches de laboratoire | Archiver hors paquet comme actuellement. |

## Reproductions avant correction

Trois tests rouges sur la source livrée, avec onglets et exécution de script simulés. Le test antérieur supposait filled puis appelait associateMain directement. Il sautait le bouton. Le montage omettait aussi le module guest-journey.

1. halt déclenche un rendu pendant launching. Le bouton dynamique est désactivé. Le finally réactive les boutons statiques sans recalculer la carte. Sans événement ultérieur, le clic reste impossible.
2. Un about:blank complet avant la destination termine la tentative en Q0_WRONG_PAGE.
3. Quand l’éditeur perd le texte juste après insertion, aucune seconde lecture ne contredit le succès annoncé. Le diagnostic se trouve dans le panneau de lecture qui peut être inaccessible avant association.

## Ordre proposé à A00

D’abord réparer la transition ouverture → saisie → connexion et afficher le résultat au point d’action. Ensuite vérifier sur Firefox Windows. Avant toute simplification plus large, valider une seule entrée quest, une carte par conversation et un fichier de reprise. Migrer les accès Git et IA avant d’archiver popup. Retirer les seuls raccourcis démontrés redondants après test de migration. Ne supprimer aucun stockage ni historique. Les 182 contrôles statiques ne sont pas tous qualifiés. Aucun accord de refonte déduit du présent audit.
