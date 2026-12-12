# Une idée, un fil commun

La démo suit le visiteur en quatre étapes. Il saisit une idée ou charge l’exemple du carnet de balades, demande l’aide de Sparkie, choisit une piste puis relit la décision dans le journal simulé. La consigne de reprise reprend les mots du visiteur et l’action retenue. Sparkie utilise des règles locales, dont un repère pour les usages hors ligne.

Ouvrir `demo/index.html` dans un navigateur. Pour utiliser le bouton de copie via un serveur local, lancer depuis la racine du dépôt :

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory demo
```

Ouvrir ensuite `http://localhost:3000/`. Le visiteur peut revenir au choix et sélectionner l’autre piste. La saisie reste en mémoire dans la page, jusqu’à son rechargement. L’extension Firefox, les fournisseurs de chat et le journal Git interviennent dans le produit, tandis que cet exemple illustre la préparation locale de la reprise.
