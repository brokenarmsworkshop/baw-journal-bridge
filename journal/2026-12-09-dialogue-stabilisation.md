# BJB-FIX-0001 — Stabilisation des dialogues

Base de travail `0ef9bd912abccad35d0c097a67e938482757c70f` (0.6.23 laboratoire). Objectif P0 : rendre les liaisons durables et distinguer préparation, association volontaire et navigation. Critères : reprise locale, isolation des rôles et des fenêtres, absence de création implicite, suite complète et vérification Firefox dans les limites du banc d'essai.

## Audit et corrections

- Le suivi d'une idée pouvait écrire une liaison durable dès la reconnaissance de la consigne. Il garde désormais la route observée en mémoire du panneau. Seule l'action **Associer** confirme la liaison après vérification de la consigne et de l'onglet actif. L'interprétation et l'habillage Q-000 commencent après association. La sonde vérifie la route de nouveau au moment de l'injection.
- L'assistance mélangeait onglet en attente et dialogue associé. **Créer** ouvre un onglet vide sur demande, **Réessayer** ne travaille que dans l'onglet technique vide et **Associer** vérifie le premier message sans préremplir. La fermeture de l'onglet en attente libère l'action de création. **Retrouver** relit la liaison durable, réutilise un onglet de la fenêtre courante à l'adresse exacte ou ouvre cette adresse. La récupération de l'onglet en attente vérifie son identité et sa route. Aucune des deux opérations n'injecte de script, ne relance le suivi ni ne change la liaison.
- La migration omettait la copie volontaire d'idée lorsque sa route était disponible uniquement en stockage local. Elle inclut cette route et les sessions accessibles. Une ancienne copie volontaire sans route n'est rapprochée par son texte que si une seule route correspond. La migration respecte les rôles déjà réservés par le registre historique et s'arrête dès qu'un registre existe. Le registre local reste la source de vérité. Les écritures sous verrou conservent l'ancienne clé technique de compatibilité et ne recréent pas une liaison retirée lors d'une sauvegarde de brouillon.
- Une actualisation asynchrone de l'onglet actif reconstruisait la liste et pouvait perdre une reformulation en cours. L'état actif se met à jour séparément des contrôles. Le panneau historique Git refuse une route réservée dans « Mes dialogues ». La préparation historique des agents référençait aussi une variable `url` hors portée. La vérification est conservée à l'étape d'association où l'adresse est connue.
- Le bundle classique de navigation BJB/1 était désynchronisé. Il a été régénéré depuis ses modules. Les assertions fonctionnelles existantes sont conservées. Les fixtures Q-000 représentent les éléments et nœuds texte parcourus par le détecteur, le test du panneau Git simule Web Locks, et le test du manifest vérifie la version effective 0.6.23.

L'identité durable reste l'adresse locale de conversation. Un identifiant d'onglet sert uniquement à l'attente ou au suivi de session. Le lot conserve la version du manifest et le périmètre des autorisations. Une association perdue avant migration et absente du stockage doit être refaite explicitement depuis la conversation.

## Preuves

| Environnement et commande | Résultat observé |
|---|---|
| Référence, Node 24.22.3, `node --test tests/*.mjs` | 134 réussis sur 140. Six échecs : bundle périmé, scénario Git interrompu, trois fixtures Q-000 sans API DOM requise et assertion de version obsolète. Le workflow de référence [48352633664](https://github.com/brokenarmsworkshop/baw-journal-bridge/actions/runs/48352633664) reproduit les six échecs. |
| Correctif, Node 22.23.5, `node --test tests/*.mjs` | 150 réussis, aucun échec ni test sauté. Dix régressions supplémentaires. Un premier passage du correctif sous Node 22 a révélé l'absence de Web Locks dans le navigateur simulé du test Git. Le banc simule désormais le verrou, comme pour le panneau Q-000. |
| Correctif, Node 22.23.5 | Vérifications `node --check` sur les scripts et modules dans `extension`, `scripts` et `tests`, conformité `node scripts/build-bjb.mjs --check` et `git diff --check` réussies. |
| Firefox 162.0 Linux headless, geckodriver 0.36.0, `tests/firefox-dialogue-smoke.py` | Six contrôles réussis avec module temporaire et fixtures hors ligne : enregistrement et ouverture du panneau natif, démarrage de la page du panneau avec les vraies API, migration du stockage local, rechargement du panneau avec stockage de session vidé, navigation à l'adresse exacte, retrait reflété dans le stockage et la vue. |

Firefox a d'abord échoué au démarrage sur le répertoire de configuration non inscriptible, puis Firefox 162.0 et 153.9 ESR ont échoué sur la création des processus de contenu dans le conteneur. Le banc hors ligne a fonctionné avec des répertoires XDG de travail et les sandboxes internes de contenu, RDD et GMP désactivées pour ce seul processus de test isolé. Le premier essai de navigation a lu `about:blank` avant la fin de la navigation. Le contrôle final attend l'adresse demandée, sans modifier l'assertion.

## Qualification restante

Recette utilisateur ouverte pour Firefox normal sur Linux et Windows, avec deux conversations synthétiques réelles : acceptation/refus/révocation des permissions, préremplissage sans envoi, association via les premiers messages rendus, allers-retours, fermeture et réouverture, persistance après redémarrage avec installation persistante, streaming et cycle de vie des balises sur le DOM de ChatGPT. Le vidage de la session sur le banc temporaire ne vaut pas redémarrage. La visibilité des URLs d'onglets dépend des permissions Firefox. Une URL existante masquée peut conduire à ouvrir une seconde fois l'adresse enregistrée dans la fenêtre courante. Revue indépendante et recette réelle nécessaires avant qualification.

Pour revenir à la référence en recette, recharger son module temporaire en conservant le profil de test. L'ancien code peut réassocier pendant le suivi. Conserver les données de test et la branche de correction pour comparer les états.
