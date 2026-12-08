# BAW Journal Bridge

**Un journal pour les coordonner tous.**

Une extension Firefox indépendante, créée par Broken Arms Workshop pour retrouver le contexte de projets répartis entre plusieurs conversations ChatGPT et un dépôt GitHub.

## Essayer l'alpha 0.5.5
Télécharger le ZIP du dépôt, décompresser, ouvrir Firefox 128+ à `about:debugging#/runtime/this-firefox`, charger temporairement `extension/manifest.json`. Cliquer sur l’icône du Bridge pour ouvrir ou fermer le panneau latéral natif Firefox, redimensionnable. Autoriser l’accès à ChatGPT si nécessaire (sans activation automatique du listener). Ajouter son dépôt, sa branche et les chemins du journal, du pilotage et des instructions. Associer une conversation à un agent. Autoriser le listener si souhaité. Le badge détecte les destinataires explicites, pas la réalisation effective du travail. Cliquer pour retrouver le destinataire, préparer et copier une consigne de reprise. Le connecteur GitHub ChatGPT est nécessaire à la lecture automatique des fichiers par l'assistant ; à défaut, lecture manuelle.

Le mode local ne demande ni inscription, ni serveur ni API IA payante. Les comptes et la synchronisation sont prévus mais non réalisés. La recette Firefox réelle et la signature restent nécessaires. Le module temporaire disparaît au redémarrage.

[Mettre en place son dépôt](SETUP-REPOSITORY.md) · [Feuille de route](../ROADMAP.md) · [Contribuer](../CONTRIBUTING.md)

## BJB/1 · 0.5.5 alpha
Créer un signal, copier la consigne de test, la soumettre manuellement puis parcourir le chat actif associé. Résultat non attribué et non vérifié, aucune action automatique. Recette Firefox réelle en attente.
[Protocole](PROTOCOL-BJB1.md)

Tableau d’état : projet/agent associé actif, Git non vérifié, association ChatGPT et stockage local Firefox lisible ; voyant du listener séparé.

Badges BJB/1 : compacter explicitement les lignes autonomes émises, déplier pour voir la balise complète, rétablir l’affichage. Recette Firefox en attente.

Surveillance BJB/1 : activer séparément pour le chat associé ; détection et compactage des marqueurs émis, arrêt pour rétablir. Aucune navigation ni action Git automatique.

0.5.5 corrige l’autorisation Firefox déclenchée par clic direct. Recette automatique en attente.

Les badges dépliés permettent d’ouvrir l’agent associé du même projet et le journal Git sur clic explicite. Pas de vérification Git automatique.

## Licences et crédits
[Licence du logiciel](../LICENSE) · [Sources, attributions et licences des ressources](../CREDITS.md) · [Charte graphique](DESIGN.md).

## Configurer Git et IA (0.6.9)

1. Ouvre **GitHub**. Choisis le compte et le jeton, ou utilise le mode public. Sélectionne un projet enregistré, importe un dépôt ou indique-le manuellement.
2. Pour un projet enregistré, tu peux vérifier ses fichiers puis cliquer sur **Utiliser ce projet et continuer vers IA**. Un nouvel import vérifie déjà les fichiers et ouvre directement **IA**.
3. Dans **IA**, confirme ton compte ChatGPT. Ouvre la page d’accueil d’un projet existant ou crée le projet dans ChatGPT. Avec cette page active, clique sur **Utiliser le projet ChatGPT de l’onglet actif**.
4. Clique sur **Synchroniser les agents et préparer les chats manquants**. Le Bridge lit `agents/MANDATS.md` et ouvre un onglet dans le projet ChatGPT choisi pour chaque agent encore sans conversation ni onglet préparé.
5. Ouvre l’onglet préparé, copie la consigne dans **IA**, colle-la puis envoie-la dans ChatGPT. L’association se fait lorsque le Bridge reconnaît cette consigne. Pour réutiliser une conversation existante, ouvre-la et choisis **Associer la conversation active** dans IA.

Le compte ChatGPT est confirmé manuellement. La cible des préparations est mémorisée par espace de travail pendant la session Firefox. Les associations existantes sont conservées.

Le bouton **GitHub** ouvre les réglages. Un second clic rétablit la vue précédente. L’icône et le texte donnent le dernier état connu. Le survol prolongé ou le focus clavier affiche les détails du compte et du projet. Utilise **Revérifier le jeton** ou **Vérifier les fichiers Git** pour actualiser le contrôle.
