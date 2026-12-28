# Issue nº 6 · Consolidation avant recette 0.6.23

Base exclusive `8d5993d18f9b50858b040313aabec486109e54fa`, SHA de tête vérifié de la PR nº 5. La branche corrective en dérive directement et cible `fix/issue-4-dialogue-registry`. Version du manifeste 0.6.23. A00 arbitre la qualification après la recette. [Issue nº 6](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/6) · [PR nº 5](https://github.com/brokenarmsworkshop/baw-journal-bridge/pull/5)

## Cas reproduits et décisions

| Cas | Observation à la référence | Correctif et protection |
| --- | --- | --- |
| Deux saisies sur une fiche | A écrit, puis B soumet son brouillon de l’ancienne révision. La fiche de A est protégée mais B lit un message annonçant la conservation de sa saisie. | Avertissement de conflit dans le panneau, valeur de B conservée en session et affichée au rechargement. Comparaison de révision sous verrou. Le rapprochement du texte reste une décision utilisateur. |
| Titre et ancien panneau | A renomme le dialogue. Un enregistrement ordinaire dans B restaure l’ancien nom. | Seule la saisie dans le champ du nom peut écrire le titre. Une modification explicite compare le titre lu par le panneau au titre durable sous verrou. |
| Consentement rapide | Sans liaison, cocher puis décocher avant la première écriture peut conserver une copie. Avec liaison, décocher puis recocher peut laisser une fiche durable et une case décochée. | Le retrait sans liaison lit le jeton du panneau dans le verrou. Seul le dernier geste met à jour la case après l’opération. |
| Q-000 historique | Un bloc de code dans l’idée fait rejeter toute l’ouverture. | La sonde vérifie que l’ouverture et le début de l’idée précèdent les éléments cités. Le code inclus dans le texte de l’idée devient compatible. |
| DOM hétérogène | Un repère contradictoire porté par une autre variante d’attribut de rôle utilisateur échappe au premier sélecteur compatible. | Une seule sélection DOM réunit les variantes. Seuls les messages utilisateur visibles sont examinés. Le repère tardif reste subordonné à une identité attendue, à un tour utilisateur précédent visible et à l’absence de contradiction. |

Les tests supplémentaires confirment deux comportements déjà présents sur la référence. Une écriture suspendue avant le retrait de liaison ne modifie pas une nouvelle association de même adresse. Un registre authentiquement ancien, sans champs de révision, retrouve sa fiche et respecte un retrait lors de la reprise. La migration existante a été éprouvée avec ses données historiques prises en charge. La correction ne change ni son format ni sa politique d’acceptation.

## Preuves

| Contrôle | Résultat |
| --- | --- |
| Tests ciblés sur une extraction `git archive` du SHA de la PR nº 5, avec le fichier de scénarios actuel, `node --test tests/dialogue-sidebar-integration.test.mjs` | 43 tests, 37 réussites et 6 échecs attendus. Les deux contrôles supplémentaires déjà conformes restent verts. |
| Suite corrigée, `node --test tests/*.mjs`, Node 24.22.3 | 169 tests réussis, aucune assertion existante affaiblie. |
| Syntaxe `node --check` sur les scripts et modules, `node scripts/build-bjb.mjs --check`, `git diff --check` | Contrôles réussis, parité des quatre bundles. |
| `python3 tests/firefox-dialogue-smoke.py --driver http://127.0.0.1:4447 --firefox <binaire> --archive <ZIP>` | 11 contrôles Firefox 162.0 Linux hors ligne, geckodriver 0.36.0. Le banc couvre en plus l’ouverture historique avec code, les rôles hétérogènes et la conservation du brouillon en conflit entre deux fenêtres. Profil Cloud jetable, mêmes contraintes de sandbox du banc que dans le journal de l’issue nº 4. La procédure utilisateur garde les protections Firefox actives. |
| `python3 scripts/package-lab.py <SHA_COMPLET> <dossier>` | Deux générations comparées octet pour octet, contrôle SHA256 et intégrité ZIP, manifeste laboratoire 0.6.23. Le workflow du push de la branche fournit le ZIP et le checksum du SHA effectivement testé. Le script lit uniquement les fichiers suivis de l’extension au commit indiqué. |

Le ZIP porte son SHA source dans son commentaire et utilise des entrées triées, une date et des attributs fixes. La procédure décrit le chargement temporaire et permet de régénérer l’archive après l’expiration de l’artefact. [Procédure Firefox Linux](../docs/RECETTE-FIREFOX-LINUX-0623.md)

Restent à vérifier avec Philippe les parcours sur le vrai ChatGPT, les permissions interactives, une installation persistante signée, le redémarrage complet et Windows. La CI et le banc hors ligne servent de preuves techniques avant la décision A00.
