# Recette P0 · nº 20

**Recette Windows en échec (REC-P0-003). Le ZIP aec88842787d est archivé. Le correctif ci-dessous attend une nouvelle recette.** Voir [audit du parcours](AUDIT-REC-P0-003.md).

**Firefox laboratoire 0.6.23** · Source unique `86af7ac9fee36e64c7aa0fc2168d5a7963a8d363`. [ZIP](../downloads/BAW-Journal-Bridge-0.6.23-laboratoire-86af7ac9fee3.zip) · [SHA-256](../downloads/BAW-Journal-Bridge-0.6.23-laboratoire-86af7ac9fee3.zip.sha256) · [Matrice et arbitrages](../journal/2026-12-13-p0.md).

Empreinte `b015a524ddfcec0b72d67dc7f259de544f127fcbe0cd8ca004d08225997a1ed1`. Plusieurs anciens ZIP portent le même numéro. Identifier celui-ci par son suffixe 86af7ac9fee3. Version 0.6.24 proposée à A00 après recette, manifeste inchangé par rapport à #18. Cette branche propose le manifeste laboratoire à la revue. Ne pas remplacer le canal public par une installation temporaire sans arbitrage.

## Installation et retour arrière

1. Avant tout changement, exporter le parcours de chaque fenêtre avec un travail utile, vérifier la présence du bloc bjb-parcours-v1 et garder une copie du profil fermé. Un export de cadrage seul ne suffit pas. Le fichier est en clair. Les liens de chat et autorisations restent hors fichier.
2. Télécharger le ZIP et son empreinte dans un dossier vide. Sous Linux, exécuter `sha256sum -c *.zip.sha256`. Sous Windows, comparer le résultat de `Get-FileHash *.zip -Algorithm SHA256` à l’empreinte ci-dessus. Arrêter en cas de divergence.
3. Créer un profil de test dans about:profiles. Extraire le ZIP. Dans about:debugging#/runtime/this-firefox, charger un module temporaire et choisir manifest.json. Ouvrir le panneau Bridge. Firefox 128 minimum déclaré, essai effectué sur 153 sous Linux. Recharger le module après redémarrage de Firefox.
4. Pour migrer depuis #18, rouvrir une copie du fichier dans un Bridge vide. Comparer idée, décision, acquis et notes. Ne supprimer aucune sauvegarde. Les anciens formats sans bloc de reprise nécessitent une reprise manuelle. L’ID laboratoire est partagé entre candidats. Éviter les installations concurrentes dans un profil.
5. Pour revenir en arrière, exporter les modifications, retirer le module de test et revenir au profil original intact et à son archive précédente. Une réinstallation seule ne garantit pas la récupération du stockage. Ne jamais compter sur le brouillon de session après fermeture.

## Contrôles sur le ZIP livré

Linux, Node 24.22.3, Firefox 153.0 et geckodriver 0.36.0. Syntaxe JS/MJS, build-bjb --check et 191 tests Node réussis. Deux constructions identiques, intégrité ZIP et 43 fichiers comparés aux sources. Deux profils temporaires, installation réelle, panneau natif ouvert puis commandes pilotées dans la page de l’extension. Site hors ligne, données fictives. Les deux scénarios partagent sept contrôles initiaux, dont une insertion dans un éditeur contenteditable synthétique.

| Scénario | Résultat et limites |
|---|---|
| Dialogues, 20 contrôles | OK. Migration synthétique, navigation exacte, absence de doublon lors du refus, retrait, conflits et rechargement. Signal sur DOM simulé uniquement. |
| Sans compte, 10 contrôles | OK. Idée, accueil Sparkie, connexion demandée déclarée, aide locale, trame intacte et collage synthétique trop long refusés, décision rédigée puis validée, téléchargement Markdown réel, refus d’écraser un parcours, vidage session, réimport, modification, rechargement et deuxième export. Une seule validation et copie initiale intacte. Aucune permission facultative ChatGPT ou tabs requise. |
| Site réel et migration de profil utilisateur | Non qualifiés. Pas d’accès à une session fournisseur autorisée pour ce test. Aucun compte utilisé. |

Depuis le dépôt, avec le pilote local lancé selon [TESTING](TESTING.md), exécuter les commandes suivantes. Utiliser un environnement qui autorise les processus enfants de Firefox et préciser --firefox si nécessaire.

```sh
node --test tests/*.mjs
node scripts/build-bjb.mjs --check
python3 scripts/package-lab.py 86af7ac9fee36e64c7aa0fc2168d5a7963a8d363 rebuilt
cmp downloads/*86af7ac9fee3.zip rebuilt/*86af7ac9fee3.zip
python3 tests/firefox-dialogue-smoke.py --archive downloads/*86af7ac9fee3.zip
python3 tests/firefox-dialogue-smoke.py --archive downloads/*86af7ac9fee3.zip --guest
```

## REC-P0-003 · test prioritaire Firefox Windows

Sur une idée fictive dans un profil de test, vérifier le libellé « Copier le message et préparer ChatGPT ». Le clic remplace le presse-papiers après autorisation. Ne pas utiliser de données privées.

1. Accepter l’accès si souhaité. Vérifier si le champ contient déjà le message entier. En cas d’échec, noter le code affiché à côté du bouton. Ne coller avec Ctrl+V que dans un champ vide. Distinguer insertion automatique et collage de secours.
2. Envoyer soi-même. Attendre une adresse de conversation permanente dans ce même onglet et cliquer sur « Connecter ce chat ». Vérifier le retour au-dessus de la liste, la mention Associé et la lecture désactivée. Si seule la navigation est disponible, le repère reste à qualifier.
3. Changer d’onglet puis rouvrir le dialogue depuis sa carte. Vérifier l’absence de doublon et la conservation après rechargement du panneau.

En cas d’échec, relever uniquement la version Firefox, l’autorisation accordée ou refusée, champ vide ou rempli, bouton grisé ou cliquable, adresse de type accueil ou conversation, et message générique du Bridge. Aucun identifiant, texte de chat, URL ou capture privée. Un collage de secours réussi ne valide pas le préremplissage.

## Recette humaine à effectuer avant validation

- **Sans compte.** Préparer une idée vague. Reporter l’aide puis ouvrir « Avancer sans compte ». Déclarer ce que le site propose réellement. En cas de limite ou de refus, compléter le cadrage local. Noter une question, deux pistes, une décision et un signe de réussite. Conserver l’acquis relu, exporter le parcours, réouvrir dans un autre profil vide puis ajouter une suite et réexporter. Vérifier la copie initiale et le nouveau cadrage.
- **Dialogue volontaire.** Utiliser une idée fictive dans un chat de test. Vérifier la destination avant envoi manuel. Associer explicitement, refuser la lecture et vérifier que l’association reste disponible sans suivi. Changer d’onglet puis retrouver deux fois le dialogue sans doublon. Si souhaité, autoriser et arrêter la lecture, révoquer et recharger. Vérifier la présence du texte original du signal et l’absence d’action automatique. En cas de signal absent, poursuivre manuellement.
- **Changement d’avis.** Distinguer une difficulté produit d’une question métier. Reporter une proposition, reprendre et retirer la validation. Vérifier la conservation de la copie avant toute nouvelle validation. L’assistance technique reste facultative.
- Pour chaque essai noter version, SHA, navigateur, système, permissions, contexte anonymisé, attendu, observé, solution ou alternative, décision et preuve expurgée. Arrêter en cas de perte, doublon ou lecture non consentie. Consigner le défaut dans #20 avant une correction ciblée. Ne pas partager les exports personnels.
