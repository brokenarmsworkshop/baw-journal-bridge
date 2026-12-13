# 2026-12-11 — Issue nº 11, lot A — Navigation REC-001/REC-002

Base vérifiée : PR nº 7, `f5e13910fa024fb13afccfa3a4bcb6e190d2f34e`, candidat laboratoire 0.6.23. Le SHA installé lors du retour utilisateur reste inconnu.

- REC-001 : les cartes associées présentent Retrouver, puis Gérer l’association avec Retirer la liaison au même emplacement. Les actions propres à la fiche principale ou à l’assistance restent disponibles. Depuis l’assistance active, un raccourci renvoie au dialogue de l’idée par la navigation existante. Les états associé, actif et suivi sont visibles séparément.
- Firefox peut masquer les adresses des onglets en l’absence de permission. Quand le Bridge ne peut pas exclure un doublon, Retrouver indique comment poursuivre sans ouvrir un deuxième onglet. Aucun nouveau droit demandé.
- REC-002 : l’idée et son aperçu précèdent Mes dialogues, puis le panneau de suivi. L’ordre visuel suit le DOM.
- L’arbitrage A00 place l’accueil de Sparkie déclenché par création locale, puis l’aide après association confirmée, au lot B. Le lot A permet la préparation locale sans IA ni listener et ne relie ces actions à aucune nouvelle balise. Aucun changement de registre, de consentement ou de version. Les commandes de navigation ne préremplissent et n’envoient aucun message.
- Preuves : 169 tests Node sur la base. Les quatre nouveaux scénarios échouent sur la base et passent sur le correctif. 173 tests Node, contrôle de parité du bundle et `git diff --check` réussis. La fixture exerce la préparation locale, les associations, la navigation sans doublon et l’arrêt de la lecture après retrait de permission ou changement d’adresse. Les tests précédents gardent la couverture du détachement, de la réassociation et du rechargement.

## Reproduire

- `node --test tests/*.mjs`, puis `node scripts/build-bjb.mjs --check`.
- Télécharger l’artefact **BAW-Journal-Bridge-laboratoire** du workflow **Bridge QA** du push de la branche. Vérifier le fichier SHA256 avec `sha256sum -c *.zip.sha256`. Alternative depuis le commit exact de la PR : `python3 scripts/package-lab.py "$(git rev-parse HEAD)" lab-artifact`.
- Dans un profil Firefox de test, ouvrir `about:debugging#/runtime/this-firefox`, choisir **Charger un module complémentaire temporaire** et sélectionner le ZIP. Pour le banc Firefox hors ligne, suivre [la procédure existante](../docs/TESTING.md#banc-firefox-hors-ligne-du-registre--bjb-fix-0001) et passer le ZIP avec `python3 tests/firefox-dialogue-smoke.py --archive chemin/du.zip`.
- En recette fournisseur avec des dialogues fictifs, préparer une idée, associer le principal puis l’assistance, retrouver chacun sans nouveau chat, revenir au principal, retirer puis réassocier volontairement l’assistance, recharger le panneau, reprendre le suivi volontairement et vérifier son arrêt après révocation ou navigation hors du dialogue autorisé.

Le banc Firefox 140.0 Linux hors ligne a passé 14 contrôles, dont l’ordre visuel, la disposition des commandes, le retour vers l’adresse exacte et l’absence de doublon après masquage des adresses. Le DOM ChatGPT réel, le dialogue interactif de permission, Windows et l’installation persistante signée restent à qualifier. Prochaine étape : recette fournisseur et décision A00 avant promotion. Lot B à part.

## Reprise après le retour de recette

Sur le premier ZIP du lot A (`f75655b`), le panneau indiquait `Q0_FILLED`, `no-user` et « Aucun dialogue associé actif ». Le préremplissage était confirmé et le listener ne voyait aucun message utilisateur. Ces codes seuls ne permettent pas de savoir si le texte a été envoyé. L’association principale refusait jusque-là tout dialogue sans repère Q-000 reconnu.

Dans **Mes dialogues**, sélectionner **Associer le dialogue principal actif** puis, si aucun repère n’est reconnu, **Confirmer la liaison sans suivi**. Le Bridge vérifie à nouveau l’onglet et la permission. Il conserve l’adresse et le nom local pour « Retrouver », sans message, fiche ni rattachement au suivi du brouillon. Une assistance ou un dialogue d’agent déjà réservé reste exclu. Lorsqu’une consigne est encore préremplie, son envoi reste une action manuelle distincte.

Trois régressions reproduites sur le premier ZIP au niveau de la fixture : accès au raccourci sans Q-000, confirmation invalidée par un changement d’onglet ou retrait de permission, et parcours `Q0_FILLED` suivi de `no-user`. Suite du correctif : 176 tests Node. La recette sur le dialogue fournisseur n’a pas été effectuée.

## Harmonisation du panneau après recette

Le retour montrait simultanément un dialogue actif associé, une carte d’association vide et une confirmation devenue inutile. Le panneau affiche désormais l’état actif sur la carte concernée. Lorsqu’une confirmation est nécessaire, elle remplace l’action d’association et disparaît si l’onglet change. La vérification volontaire d’un repère de suivi se trouve dans la gestion du dialogue déjà associé.

La préparation expose l’action principale et le retour à l’idée. Les commandes de secours se déplient à la demande. L’état du suivi reste visible et ses réglages et diagnostics sont dans un seul volet. Les messages d’action sont annoncés une seule fois.

### Premier lancement

L’audit du panneau a identifié trois points de friction : plusieurs commandes pour le même chat, une lecture et une assistance proposées en même temps que l’idée, et un en-tête fixe qui réduisait l’espace utile. Le parcours commence maintenant par « Commencer par mon idée ». Les chats arrivent après la préparation, puis l’assistance facultative et le volet de lecture. Connecter un chat ne démarre pas la lecture. La durée reste facultative dans les réglages de lecture. Une quête existante apparaît après l’idée. Sparkie se montre uniquement à la demande.

Le nouvel emblème du Bridge ouvre trois niveaux d’aide : présentation, fonctionnement et liens vers le guide, le dépôt et la confidentialité. L’aide est repliée au départ. Le précédent candidat intermédiaire `3b51d28` est remplacé par ce parcours.

L’ouverture du volet d’aide lance une animation courte, désactivée en mouvement réduit. Le son reste sous le contrôle du réglage « Sons de Sparkie ». Le premier écran a été vérifié à une largeur de panneau étroite dans Firefox.
