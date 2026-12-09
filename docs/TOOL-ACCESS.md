# Accès direct et mode développeur
Décision du 9 décembre 2026.

## Interface
Conserver le raccourci de suivi et les préférences de Sparkie. Un unique menu rétractable en bas du Bridge, fermé par défaut, recense les capacités par fonction : dialogue, capitalisation et conservation, organisation, Git, environnement, audit, préférences et assistance. Réutiliser les contrôles existants plutôt que les dupliquer. Indiquer les outils disponibles, à configurer ou non implémentés. Ouvrir un outil connu sans quête ne vaut ni activation ni validation. Une préférence d'accès ou d'épinglage volontaire peut être mémorisée ; aucune obligation d'épingler.

## Mode développeur et assistance
Interrupteur dans les préférences de Sparkie, désactivé par défaut, mémorisé dans le profil normal, révocable. Quand activé, accès aux outils de recette, états et diagnostics techniques et à une conversation d'assistance distincte ; quand désactivé, masquer les fonctions développeur sans effacer les associations autorisées. L'assistance ordinaire reste accessible directement, sans mode développeur ni quête. Ne pas créer de conversation avant demande explicite ; réutiliser une association vérifiée ou proposer une nouvelle conversation si nécessaire. Ne pas injecter le mandat technique dans le dialogue de l'idée. Aucun transfert automatique de texte brut, aucun droit supplémentaire, aucune télémétrie implicite. Ne pas présenter l'ouverture d'un onglet comme preuve d'une conversation créée.

## Critères de recette
- Au départ, interface minimale et menu inférieur replié ; suivi et préférences restent accessibles.
- Ouvrir un outil disponible directement sans déclencher sa quête ; vérifier les prérequis et le consentement.
- Un outil non disponible est signalé, sans simulation d'activation.
- Activer le mode développeur, rouvrir le panneau, vérifier la préférence ; désactiver et vérifier le masquage sans perte des acquis.
- Ouvrir l'assistance sur action volontaire, vérifier la séparation des conversations et le retour au projet ; aucune donnée brute copiée automatiquement.
- La quête de découverte n'est pas exigée, ni reproposée systématiquement pour un outil déjà connu.

## Statut
Spécification pour la prochaine itération, non implémentée dans ce lot. La 0.6.18 en cours de recette demeure inchangée.

## Navigation indépendante — correctif candidat 0.6.20
Le dialogue d'idée conserve sa destination, le dialogue technique possède sa liaison locale propre, et le projet sélectionné expose séparément la dernière association enregistrée (pas le dernier onglet visité) et A00 si associé. Une assistance en attente réutilise son onglet ; la liaison confirmée est relue du stockage. Ne pas remplacer une association sans retrait explicite. Aucun contenu de réponse technique lu pour la liaison, aucune permission nouvelle. Recette : basculer idée/assistance plusieurs fois, fermer/réouvrir panneau et onglet, vérifier refus des conflits et absence de création de chat si une liaison est présente. Vérifier également projet sans A00 et changement de projet.

### Complément : nom du dialogue principal
Le parcours initial propose un nom local court modifiable, dérivé de l'idée sans appel IA, sans modifier le titre distant. La préférence suit le brouillon de session et la conservation locale volontaire de l'idée. Le raccourci de retour est nommé et n'apparaît qu'après association confirmée. La reprise multi-dialogues et le chef d'orchestre ne sont pas exposés dans ce parcours tant que la configuration effective d'un projet IA n'est pas implémentée ; les outils historiques restent séparés. Aucune permission supplémentaire.
