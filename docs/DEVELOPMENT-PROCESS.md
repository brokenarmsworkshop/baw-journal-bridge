# Processus de développement ouvert
La documentation est un livrable du même niveau que le code. Le dépôt public explique le pourquoi, pas seulement le résultat.

1. Lire HEAD, journal, roadmap, constitution et mandat ; relever la baseline.
2. Créer une entrée de travail ou issue avec l'identifiant de la nomenclature, objectif, contexte anonymisé, hypothèses, critères.
3. Décrire les choix et alternatives ; noter ce qui est écarté et pourquoi.
4. Implémenter sans élargir les permissions ou le périmètre à l'aveugle. Tester cas positif, négatif, régression.
5. Consigner ce qui a réellement été testé, nombre de tests, commande, version des outils si connue, résultat, limites. Les recettes utilisateur et tests automatisés sont séparés.
6. Préparer commit/PR, mettre à jour documentation, journal, index, roadmap dans le même lot. Vérifier SHA après versement. Aucun faux résultat ni prétendue recette.
7. Si la recette échoue, conserver l'échec et le diagnostic expurgé ; ne pas réécrire l'histoire, ouvrir une correction. Ne pas publier de détails sensibles.
8. En publication, préciser version, statut alpha/bêta/stable, changements, problèmes connus, mise à niveau et retour arrière. Les changements de sécurité sont traités prioritairement.

Les informations internes BAW, identifiants personnels, URLs de conversation, dossiers réels et secrets restent hors du dépôt public. L'ouverture du processus n'est pas l'ouverture des données. 

Les règles de sauvegarde et de reprise, ainsi que la conduite à tenir en cas d’indisponibilité du fournisseur, sont décrites dans [Continuité et pérennité des productions](CONTINUITE-PRODUCTIONS.md).
