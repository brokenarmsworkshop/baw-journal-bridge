# BJB/2 — Conteneurs techniques minifiés et continuité
Décision produit du 9 décembre 2026 ; brouillon de contrat technique à qualifier. Aucun parseur BJB/2 ni migration opérationnelle n'est livré par cette décision.

## Finalité
Une balise transporte des informations utiles, pas seulement un signal de progression. Le Bridge doit pouvoir identifier, retrouver et associer un dialogue, puis préparer une reprise portable sans dépendre de la mémoire, des projets ou de la formule commerciale du fournisseur. Un espace local d'idée n'implique pas l'existence d'un projet distant. L'accès aux projets et à la mémoire dépend des capacités disponibles ; ne pas supposer qu'un compte gratuit en est dépourvu. Aucun compte, Git, abonnement ni base imposés.

## Identité visuelle commune : B!
Décision utilisateur : unifier toutes les balises visibles sous B!, abréviation de la marque BAW, également retenue comme repère du Bridge. Remplacer le pont dans les intitulés au prochain lot de code. Titres suggérés : B! — Nom du dialogue ; B! — Assistance technique ; B! — A00 · Coordination (si agent configuré). Un titre est modifiable et ne prouve ni association ni création de projet. Aucun renommage distant automatique.
Toutes les familles de balises utilisent le même composant graphique, avec B! comme signature et un libellé humain distinct : B! · Identité, B! · Approfondir, B! · Capitaliser, B! · Structurer, B! · Transmission A03, B! · Reprise. Les distinctions fonctionnelles et états restent lisibles ; le logo seul n'est jamais un signal valide. Les identifiants et versions techniques BJB/1, BJB/2 et Q-000 restent indépendants de la présentation. Le format historique ne doit pas être modifié silencieusement.

## Séparer transport, interprétation, affichage et action
- Transport : ligne autonome versionnée, compacte, lisible par une IA, sans Base64, compression binaire ni caractères invisibles. Le texte original reste intact.
- Interprétation : grammaire stricte, portée et rôle, vérification de provenance observable, déduplication et contrôle de cohérence. Un identifiant n'est ni secret, ni authentification.
- Affichage : badge minifié, par exemple « B! · Capitaliser », dépliable au clavier pour voir le titre local, l'état, les champs décodés et la ligne brute. Rétablissement réversible, sans masquer le message métier, ni changer le texte envoyé. Le masquage n'apporte aucune confidentialité.
- Action : aucune exécution, écriture Git, transmission, création de projet, association, soumission ou validation automatique découlant d'une balise. Les contenus sont des données non fiables, jamais des instructions privilégiées. Un choix explicite reste nécessaire.

## Trois familles, coût proportionné
| Famille | Type | Informations | Fréquence |
|---|---|---|---|
| Identité | ID | identifiants opaques, rôle, nom local facultatif, référence de consigne, révision | initialisation, changement pertinent ou récupération explicite |
| Progression | EV | identité minimale, signal, tour, révision ; destination ou référence d'événement si nécessaire | seulement lorsqu'un prochain pas est pertinent |
| Sauvegarde | CP | objectif, contexte de reprise, acquis et décisions relus, questions ouvertes, consigne d'origine si choisie | capitalisation explicite, non systématique |

Pas de répétition du prompt complet ni du contexte à chaque tour. Le Bridge génère les identifiants stables, vérifie les collisions et ne demande pas à l'IA d'en inventer. Les numéros de tour et révisions émis par l'IA sont indicatifs jusqu'à vérification ; aucune mesure inventée. Un conteneur de reprise doit être autonome, distinguer faits, hypothèses et propositions et rester exportable en texte/Markdown.

## Esquisse du format
Exemple pédagogique, volontairement non valide pour un futur parseur :
```text
BJB/2|k:EV|p:7f31|d:01|r:main|t:4|s:EXP|v:1
```
Clés : k famille ; p projet ; d dialogue ; r rôle ; t tour ; s signal ; v révision de contexte. Les exemples courts ne définissent pas la longueur des identifiants réels. Prévoir identifiants aléatoires opaques suffisamment longs (128 bits recommandés), liste fermée de clés par famille, ordre canonique, types et bornes documentés, encadrement strict, échappement des champs libres ou stockage séparé. Fixer la grammaire et les limites avant tout parseur de production. Références d'événement stables pour les transmissions ; conflits d'identifiants ou de révisions signalés, jamais fusionnés silencieusement.

## Reprise et confidentialité
Une balise ID ne suffit pas à retrouver un chat supprimé, ni à reconstituer des informations absentes. Une référence de consigne n'est utile que si la consigne est accessible ; sinon proposer une récupération explicite de la consigne d'origine ou un export relu. Sans mémoire fournisseur, préparer un contexte de reprise court à transmettre volontairement, et vérifier les informations encore valides. Ne pas injecter d'informations métier dans les balises techniques courantes. Aucun jeton, URL de conversation, identifiant de compte, dossier privé ou secret. Un CP contenant du texte utilisateur doit être relu, expurgé et conservé ou transmis sur choix explicite, avec destination et limites visibles. Les données restent locales tant qu'aucun transfert n'est autorisé. Aucun envoi Git automatique.

## Compatibilité et étapes
1. P0 : recette de la 0.6.22, navigation permanente, réassociation du dialogue principal et technique, reprise volontaire du suivi, balises existantes et restauration. Conserver les états et associations.
2. Unifier le rendu B! et les titres suggérés, sans changer les contrats BJB/1 et Q-000. Séparer moteur de reconnaissance, contexte et composant de présentation.
3. Définir la grammaire BJB/2 et les fixtures ; lecteur en parallèle des anciens formats, sélection explicite du format à émettre. Ne pas réinterpréter un ancien marqueur comme BJB/2. Vérifier robustesse aux troncatures, doublons, champs inconnus, limites, citations, blocs de code, mauvais dialogue, rôle, flux incomplet, collision et révocation.
4. Mettre en place ID et EV ; mesurer coût réel observable ou estimation clairement signalée, nombre de caractères/tokens, impact sur navigation et taux de reconnaissance. Aucun suivi caché.
5. CP volontaire et export portable, reprise sans compte ou avec autre fournisseur ; tests avec contexte synthétique exclusivement.
6. Agents et transmissions multi-dialogues seulement après configuration effective et autorisations. Pas de promotion laboratoire vers main sans recette.

## Critères d'acceptation
B! visible et compréhensible, badge discret et dépliable, ligne brute restituée exactement ; aucun signal de l'assistance interprété comme événement du projet ; aucune action externe sur simple réception ; anciens protocoles toujours reconnus selon leurs règles ; association explicite et récupération sans dépendance au titre ; export portable relu ; aucune persistance imposée. Tests unitaires et Firefox réel séparés. Les valeurs d'exemple et propositions de grammaire ne constituent pas une validation du protocole.
