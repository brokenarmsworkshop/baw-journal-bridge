# Une idée, un fil commun

La visite propose dix écrans courts avant l’essai. Le visiteur saisit son idée ou charge l’exemple du carnet de balades, demande l’aide de Sparkie, choisit une piste puis relit la décision dans le journal simulé. Il peut voir le Bridge se placer à côté d’un chat fictif au moment de la reprise. Après l’essai, il note une observation. Sparkie explique le résultat fictif et propose une vérification concrète à garder dans le journal. Sparkie utilise des règles locales et la vue latérale est simulée dans la page.

Ouvrir `demo/index.html` dans un navigateur. Pour utiliser le bouton de copie via un serveur local, lancer depuis la racine du dépôt :

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory demo
```

Ouvrir ensuite `http://localhost:3000/`. Le visiteur peut revenir au choix et sélectionner l’autre piste. La saisie reste en mémoire dans la page, jusqu’à son rechargement. L’extension Firefox, les fournisseurs de chat et le journal Git interviennent dans le produit, tandis que cet exemple illustre la préparation locale de la reprise.

Pour manipuler le carnet simulé, charger l’exemple du carnet de balades et choisir **Faire un petit essai**. À l’étape **Le résultat**, activer le mode avion simulé, ouvrir **La boucle des chênes**, ajouter le repère du lavoir et rouvrir le carnet. **Reprendre cette observation** remplit le bilan à faire relire par Sparkie.
