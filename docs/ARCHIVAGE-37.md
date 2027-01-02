# Archivage des essais sans suite · #37

Le 2 janvier 2027, les neuf têtes correspondent aux douze caractères relevés dans [l’inventaire](HYGIENE-BRANCHES.md) après fusion de #36 à `d4458d4319c3`. Contrôle par `git ls-remote --heads` avant et après publication. Les neuf tags annotés, datés et motivés ont été publiés ensemble. Leurs identifiants et les commits pointés correspondent à `git ls-remote origin 'refs/tags/archive/*'`.

**Les branches restent en place.** Toute suppression relève du propriétaire après nouvelle comparaison des têtes. Aucun arbitrage de #29.

| Lot | Branche | Commit | Tag | Objet tag |
|---|---|---|---|---|
| 1 | `delivery/lab-0623-f5e1391` | `8c6b3ead9c7c9086719933222e9b1fd2fc9fd820` | `archive/delivery/lab-0623-f5e1391` | `54f4429f90b51b71c30b8893cc483df7a23ab9f1` |
| 2 | `design/arche-015` | `14e1a6c8a24e4511c7ad41e7133519b4094919f7` | `archive/design/arche-015` | `6a2b3e9c33c3831ece4d8430c7687895df0a8b19` |
| 2 | `docs/a00-doctrine-bridge` | `97d64c7c2f867e79a1dab3e92cc06340ddb89ca4` | `archive/docs/a00-doctrine-bridge` | `aae551e8137f351381d843203101e9eec9a03b26` |
| 2 | `fix/0.6.23-recette-dialogues-consolidee` | `941308ddad91f4bb26dc9b1b78f216358d41df11` | `archive/fix/0.6.23-recette-dialogues-consolidee` | `ecaa343679940893fa2f4dca1ed08a31f6698da3` |
| 1 | `lab-0.6.11` | `094021e0a7c9d989b21187c199c224435ba9d5a4` | `archive/lab-0.6.11` | `cee6565191198dd06639fcd2c360bb216276ff2c` |
| 1 | `lab-0.6.12` | `b3e2a9282838b73aff8de40f7edb9537f477f77e` | `archive/lab-0.6.12` | `4bf8e5d709090b260b1764ba02ca48d7ee8f6dfd` |
| 1 | `lab-0.6.13` | `46242ebde1baddbee6418b1b692838f4bb173c16` | `archive/lab-0.6.13` | `4d177d5032ad28c687f018dfceb5f221f64668c7` |
| 1 | `lab-sparkie-facettes` | `20fd439d603d550906ece793bc0117cfc1c9764f` | `archive/lab-sparkie-facettes` | `076c901ad2bdfecf8b6740d21d788391519e2785` |
| 2 | `recette/carte-invite` | `c8aae2d17220a2780cda621c289dcedf075a95d4` | `archive/recette/carte-invite` | `03ad736abe008fbb87988d9a904681ef58eb0b02` |

## Contrôles préalables

- **Labs 0.6.11, 0.6.12 et 0.6.13.** Chaque tête est le seul commit propre de sa branche. Aucun des trois commits n’est ancêtre des candidates 0.6.12, 0.6.13 ou 0.6.14 selon `git merge-base --is-ancestor`. Les trois diffs contre le parent changent uniquement le nom, l’identifiant Firefox et le titre par défaut dans `extension/manifest.json` pour isoler le laboratoire.
- **Facettes.** #32 renvoie à la démo historique. Faute de branche cible désignée, transfert conservatoire dans un bundle autonome avant création du tag. Les 13 commits de `eb9dbd0859d0..20fd439d603d` restent exploitables avec leur ascendance. Restauration séparée et contrôle par `git fsck --full` et `git rev-list --count`. Aucune intégration produit. Pour maintenir le lien après une éventuelle suppression, utiliser le [README figé](https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/20fd439d603d550906ece793bc0117cfc1c9764f/lab/sparkie-facettes/README.md).
- **Livraison.** Le commit de livraison a pour parent `f5e13910fa02`. Le fichier `downloads/BAW-Journal-Bridge-0.6.23-laboratoire-f5e13910fa02.zip` (385 579 octets) passe `unzip -t`. SHA-256 recalculé conforme au fichier compagnon, `7c5e5cbd1e5ed1efc99d353856908a811419b95649dbf9190dd6fe33837ea8d8`. Référence du laboratoire uniquement.
- **Lot 2.** Respectivement 5, 22, 2 et 3 commits propres dans l’ordre du tableau, comptés en excluant toutes les autres têtes avant archivage. Les mandats restent à identifier.

## Conservation et restauration

Deux bundles autonomes conservés hors dépôt dans `/workspace/archive37/` de la session Cloud. Le premier contient les neuf branches et les neuf tags. Le second permet de reprendre la démo séparément. Prévoir une copie durable sous contrôle du propriétaire avant tout retrait.

```text
d245e6561c654cf7f09cc4e548cf745d6b1bef0c87ecf7d03542b5c21ff594f2  archives-37.bundle
bcc2a96cd03575d0cc0a079e1b12d55e85b4fdbcf27ca5f1a2187b2e17f31f5e  transfert-facettes.bundle
```

Depuis le dossier des bundles, restaurer dans un répertoire neuf et vide. La vérification effectuée a retrouvé les 18 références à l’identique, sans prérequis. Comparer les deux colonnes de SHA du tableau à la sortie de la dernière commande.

```sh
sha256sum -c SHA256SUMS &&
git init --bare restauration.git &&
git -C restauration.git bundle verify ../archives-37.bundle &&
git -C restauration.git fetch ../archives-37.bundle 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*' &&
git -C restauration.git fsck --full &&
git -C restauration.git show-ref -d
```
