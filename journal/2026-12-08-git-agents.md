# 2026-12-08 — Activation Git des agents et espace de travail

- Référence BJB-FEAT-0008. Version alpha 0.6.0. Base 53b916f.
- La navigation A00 → A03 depuis une balise a été confirmée par l’utilisateur. Le registre d’agents se lit dans `agents/MANDATS.md` sur la branche configurée.
- L’activation prépare les onglets manquants et conserve les liens existants. L’association automatique exige la phrase d’ouverture exacte, envoyée par l’utilisateur dans l’onglet préparé. La création par envoi automatisé ou par API privée ChatGPT a été écartée. La gestion manuelle propose une confirmation avant remplacement.
- L’espace de travail présente le sélecteur de projet, le journal et le raccourci A00. Le menu replié donne accès à Gestion et Paramètres. Le code et le libellé Git composent le titre à copier pour le renommage dans ChatGPT.
- Validation Node 24.22.3. 67 tests passent, dont cinq nouveaux contrôles sur le registre, le routage, la phrase d’ouverture et la structure de l’espace de travail. Syntaxe, parité des scripts générés et `git diff --check` vérifiées. Pendant la mise en page, le contrôle des identifiants a détecté le panneau Gestion absent. Le panneau a été rétabli et le contrôle réussit.
- La recette Firefox complète reste à effectuer. Le registre GitHub est lu anonymement et les dépôts privés demandent une intégration distincte. Un onglet préparé et encore vide ne correspond pas à une conversation enregistrée.
- Recette suivante sur des conversations fictives. Activer un projet avec A00 et A03 déjà liés, ajouter un agent dans Git, vérifier l’ouverture d’un seul onglet, envoyer sa phrase, vérifier le lien et la navigation, puis vérifier une seconde activation.
- Journal préparé avec le lot local. Aucun versement distant.
