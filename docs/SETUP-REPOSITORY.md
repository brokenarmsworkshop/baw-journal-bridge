# Préparer un dépôt compatible / Prepare a compatible repository

Le Bridge fonctionne avec un dépôt GitHub existant ou neuf, public ou privé. Le dépôt est la source de vérité ; le navigateur est un outil d'orientation, pas une preuve d'exécution.

## Arborescence recommandée
Copier le contenu de [templates/repository](../templates/repository/) dans son dépôt (sans écraser les fichiers existants).
```
README.md
AGENTS.md                  # constitution et règles d'accès
ROADMAP.md                 # lots, responsables, états, blocages
agents/MANDATS.md           # rôles stables et limites
journal/README.md          # point d'entrée indexé
journal/MODELE-ENTREE.md    # compte rendu et transmission
```

1. Choisir la branche canonique (main ou branche de travail).
2. Ajouter un profil dans le Bridge : nom, propriétaire/dépôt, branche, trois chemins ci-dessus.
3. Associer chaque conversation au projet et à un code (A00–A99, 00–99, PILOTE).
4. Activer explicitement le listener sur les conversations de développement non sensibles.
5. Le destinataire consulte le HEAD Git courant et les fichiers au même SHA. Si accès manquant, signaler le blocage.
6. Écrire une entrée datée et mettre à jour index et pilotage ; confirmer le versement avant de déclarer une transmission réalisée. Écrire sur une ligne séparée : `Transmission à A02` ou `Handoff to A02`.
7. Le Bridge détecte le code, puis l'utilisateur bascule vers la conversation, prépare et vérifie la consigne. Aucune soumission automatique.

## Public / privé
Un projet privé ne nécessite pas de transmettre ses fichiers au Bridge : le connecteur GitHub autorisé reste responsable de la lecture. Ne jamais copier secrets, données personnelles sensibles ou logs bruts dans le journal. Prévoir des droits minimaux, branches de travail, revue avant fusion. Les exemples de ce dépôt sont synthétiques.

## Test de recette
Deux conversations fictives A01 et A02, une entrée de journal avec référence de commit, détection et bascule ; rechargement, retrait de permission et navigation vers conversation non associée ; vérifier que la reprise relit le HEAD et que les écritures restent explicites. Tester Windows et Linux et noter version Firefox, résultat et anomalies, sans données personnelles.

English: use the same tree, configure your repository and branch in the extension, assign conversation roles, and use the exact handoff marker. Never assume that a detected marker proves a Git write. Review and submit prompts yourself.
