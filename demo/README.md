# Une idée, un fil commun

La démo illustre le concept du Bridge en quatre écrans. Une conversation pose l’idée d’un carnet de balades, le visiteur choisit un premier essai, puis le journal présente la décision et la prochaine action. Le Bridge prépare la consigne de reprise pour une seconde conversation à partir de cette entrée. Les deux choix produisent des consignes différentes.

Ouvrir `demo/index.html` dans un navigateur. Pour utiliser le bouton de copie via un serveur local, lancer depuis la racine du dépôt :

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory demo
```

Ouvrir ensuite `http://localhost:3000/`. Le visiteur peut revenir au choix et sélectionner l’autre piste. Le contenu est fictif et reste dans la page. L’extension Firefox, les fournisseurs de chat et le journal Git interviennent dans le produit, tandis que cet exemple illustre la préparation locale de la reprise.
