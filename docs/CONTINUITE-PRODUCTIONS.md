# Continuité et pérennité des productions

Le Bridge doit permettre de reprendre un projet à partir de ses ressources conservées, y compris si la conversation d’origine ou le fournisseur d’IA devient indisponible. Git est facultatif. La portabilité des acquis est une exigence.

## Trois niveaux dans le Bridge

| Niveau | Exigence |
|---|---|
| Consigne IA | À chaque cadrage ou reprise, rappeler l’objectif et le référentiel validé. Vérifier les capacités réelles de production, de lecture et de sauvegarde. Rappeler la portée de l’autorisation d’écriture Git. Demander des productions effectives et identifier les éléments qui manquent. |
| Interface Bridge | Rendre visibles les productions, décisions, acquis, sources et fichiers modifiables. Donner accès à leur dernière sauvegarde vérifiée et indiquer les éléments restés en brouillon ou dont la sauvegarde est incertaine. Permettre l’export et la reprise locale sans compte GitHub ni abonnement ChatGPT. |
| Contrôle technique | Lorsque les capacités le permettent, vérifier l’existence et le contenu du fichier produit, l’intégrité du ZIP et la présence du commit sur la branche distante autorisée. Enregistrer les références utiles avec le résultat. Si un contrôle est indisponible, laisser l’état non vérifié. |

Ces trois niveaux constituent une exigence de produit. Le premier incrément livre l’export et le réimport du parcours local. Le suivi des productions et les contrôles de sauvegarde dans l’interface restent à concevoir et à vérifier.

## Sauvegarder à chaque lot

- Conserver les productions effectives, les fichiers sources modifiables, les décisions et les références vérifiées. Une annonce, un texte dans un chat ou une mémoire IA ne constituent pas une preuve de sauvegarde.
- Verser le lot sur Git quand l’accès est disponible et que l’utilisateur a autorisé l’écriture sur le dépôt et la branche concernés. Vérifier la référence distante après le versement.
- Produire un ZIP autonome à chaque jalon significatif et dès qu’un versement Git échoue. Contrôler le contenu de l’archive, son ouverture et sa somme de contrôle. Préciser les prérequis d’exécution et signaler les éléments manquants.
- Pour chaque reprise, conserver un point de départ exploitable : objectif, référentiel, dernière production vérifiée, décision à reprendre et prochaine action.

## Retour d’expérience lorsque ChatGPT répond mal ou est indisponible

Une réponse absente, interrompue ou affichée tardivement ne permet pas de savoir si le traitement ou une sauvegarde externe a abouti. Avant de relancer, consulter l’état vérifiable du lot. Si un versement a pu partir, vérifier la branche distante avant de répéter l’opération. Si aucune vérification externe n’est possible, conserver le brouillon local et noter que l’action reste à confirmer.

Dans l’extension, la suite sans chat permet de garder un cadrage relu dans la bibliothèque de la session et de télécharger un fichier Markdown de parcours avant de quitter. Dans un Bridge vide, le réimport restaure le contenu local et l’état de la quête. L’autorisation et l’association au fournisseur restent des actions explicites.

**Preuve du premier jalon.** L’essai a été réalisé dans Firefox 140 hors ligne, avec un projet de test et sans compte. Il démontre la continuité locale en l’absence de réseau. Le comportement serveur pendant une surcharge réelle et la synchronisation après reconnexion restent à qualifier.
