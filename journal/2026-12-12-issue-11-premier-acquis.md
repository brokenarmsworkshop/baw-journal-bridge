# Issue nº 11 · premier acquis et reprise par fichier

L’extension permet de poursuivre après la préparation locale avec « Continuer sans chat ». La proposition Capitaliser réutilise l’acceptation, le report, la validation après relecture et la bibliothèque existants. La bibliothèque peut produire une consigne de reprise à copier. Une validation retirée conserve l’export de la copie et retire l’action de reprise.

Le fichier Markdown de parcours contient l’idée, le cadrage, l’acquis relu et les étapes locales et notes du journal. Un bloc JSON versionné permet l’import dans un panneau sans brouillon en cours. Les modifications à la partie de lecture du Markdown ne modifient pas le bloc importé. La restauration n’apporte ni adresse de dialogue, ni repère original, ni permission, ni état d’observation. Le choix du format privilégie une lecture humaine et la fidélité des structures imbriquées. Le fichier est en clair.

Vérifications : 183 tests Node. Firefox 140 Linux avec extension temporaire et réseau hors ligne : préparation, poursuite sans chat, report puis acceptation, relecture, bibliothèque, téléchargement Markdown et réimport dans un panneau vide. La confirmation de connexion et la reprise avec un vrai dialogue relèvent de la recette fournisseur séparée. Le scénario ne demande ni compte ni connexion Git.

## Continuité et livraison

Le [référentiel de continuité](../docs/CONTINUITE-PRODUCTIONS.md) traduit la demande en trois niveaux : consigne IA, interface et contrôle technique. Le lot est versé sur la branche de recette de la PR #17. Le ZIP laboratoire provient du commit `59bbbb85e703` et la somme SHA-256 est fournie à côté de l’archive. Vérifications : archive ouvrable, somme concordante et parcours hors ligne passé avec le ZIP exact. Le banc a d’abord échoué à repérer l’onglet de bibliothèque, puis a observé un fichier avant que le téléchargement soit terminé. Le contrôle final attend l’onglet et le contenu du fichier avant de réimporter. L’essai hors ligne qualifie le fonctionnement local, pas une surcharge réelle chez un fournisseur.
