# A00 — Ordre de reprise opérationnelle, 14 décembre 2026

Mandat : terminer P0 et préparer une intégration progressive des acquis UX. Ne pas implémenter le Grimoire ni une nouvelle interface avant les portes de validation. Doctrine V0.22, commit 97d64c7c2f867e79a1dab3e92cc06340ddb89ca4 ; complément #23 et PRIORITES-CODEX.md. Aucun ordre de fusion.

## État vérifié dans Git
PR #22 ouverte, branche consolidation/p0-20, tête observée 40d372bd533e4023ac4f831808c1c784d4b1c5b0. Le rapport RECETTE-P0.md de cette tête désigne le candidat 86af7ac9fee36e64c7aa0fc2168d5a7963a8d363, ZIP BAW-Journal-Bridge-0.6.23-laboratoire-86af7ac9fee3.zip, SHA-256 b015a524ddfcec0b72d67dc7f259de544f127fcbe0cd8ca004d08225997a1ed1. 191 tests Node, deux scénarios Firefox Linux hors ligne, 43 fichiers comparés, résultats rapportés par Codex et non réexécutés dans cette revue. REC-P0-003 Windows reste non qualifié. Les travaux locaux non poussés sont inconnus ; vérifier la tête et le candidat réellement actuel avant toute intervention.

## Lot immédiat P0-R : recette et fermeture du défaut
1. Confirmer l'état de travail local, SHA source, ZIP exact, empreinte et écarts éventuels depuis la livraison documentée. Ne pas régénérer un ZIP inutilement.
2. Préparer une procédure Windows courte sur idée fictive : profil isolé, sauvegarde/export préalable, installation temporaire, préparation Q-000, distinction copie/insertion, envoi manuel, URL permanente, clic Connecter ce chat, état Associé avec lecture désactivée, navigation et rechargement sans doublon. Aucun contenu, identifiant ni URL privée dans le diagnostic.
3. En cas d'échec, obtenir uniquement version Firefox, état permission, champ vide/rempli, bouton actif/grisé, type de page et code générique. Reproduire et corriger la seule cause démontrée ; test de régression qui échoue avant et réussit après. Ne pas inventer une validation réelle.
4. Si réussite humaine : compléter les scénarios sans compte, reprise Markdown, changement d'avis, révocation, migration et retour arrière selon RECETTE-P0. Vérifier absence de perte, doublons, lecture non autorisée. Proposer le gel P0 et la version suivante à A00, sans fusion.

## Préparation seulement : P1-A
Pendant l'attente de recette humaine, travail documentaire borné : partir de l'audit existant et établir la matrice des commandes réellement accessibles (quest, discovery, popup, arrière-plan et surveillance historique). Distinguer vérifié, défaillant, non qualifié, redondant, historique. Définir les migrations des accès utiles Git/IA avant retrait de popup ; ne supprimer ni données, ni historique, ni permissions nécessaires à des usages conservés. Une seule commande canonique et un seul modèle d'état par fonction. Préparer le premier lot P1-A : navigation et quatre états du volet, sans moteur graphique nouveau ; prévoir tests clavier, 320 px, accès direct et reprise. Soumettre plan et dépendances à A00 avant implémentation.

## Hors lot
P2 : Sparkie, invocation, sceaux, traduction et détricotage pédagogique. R : langue vivante, corpus historique, chronologie, banque de glyphes. P3 : personnalisation avancée, éditeur et débogueur. Le complément #23 est une réserve documentaire, pas une liste de tâches à exécuter maintenant. Pas de PixiJS, nouveau framework, base distante, agent, collecte ni réécriture générale pour P0-R.

## Retour attendu de Codex
Un seul rapport court : état exact, ce qui a changé, preuves, blocages, procédure à faire par Philippe, critères de sortie et proposition du premier lot suivant. Si un autre chantier est en cours, le signaler avant de modifier sa branche. Ne pas lancer un second chantier concurrent.