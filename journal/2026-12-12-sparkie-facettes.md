# 2026-12-12 — Capitalisation de la démo des facettes de Sparkie

- **Base** — PR nº 12, commit `eb9dbd0859d0684a8bb35bd5d9bf03666d47c34e`. Versement sur une branche laboratoire dédiée.
- **Périmètre** — Maquette statique autonome, [comparaison d’icônes](../lab/sparkie-facettes/icone.html) et [inventaire des animations](../docs/SPARKIE-ANIMATIONS.md). L’intégration au panneau Firefox relève d’une étape ultérieure. Aucun changement de version.
- **Icône proposée** — Le pont-tuteur est retenu pour la démo après comparaison avec le pont simple. Une pousse s’appuie sur l’arche. La planche montre les silhouettes aux tailles 16, 24 et 32 px. L’aplat monochrome est une variante à examiner avec les fonds natifs de Firefox. Les variantes d’énergie restent dans la démo.
- **Décisions** — Un seul Sparkie, cinq facettes. Le compagnon bleu explique le Bridge et ses repères. La Flammèche transmet les mécanismes techniques à la demande. Le Phare garde l’idée, Le Guide aide à choisir comment l’accomplir, La Pousse prépare les moyens de travail. Cette dernière garde la silhouette filante du feu follet, avec une feuille dans la traîne et une liane lors de l’ouverture.
- **Preuves** — 180 tests Node du dépôt, syntaxe de la démo et parité des bundles réussis. Chromium en mode automatisé, dont vue mobile 375 px et mouvement réduit : images chargées et largeurs mesurées aux trois tailles, cinq traitements de logo, accueil, idée partagée, orientation, aide IA/Git à la demande et plan avec jalons. Comparaison aussi inspectée visuellement en 900 px. Un premier contrôle d’animation avait mesuré le volet pendant sa fermeture. La mesure a été reprise à volet replié avant de vérifier l’ouverture des cinq scènes.
- **Limites et suite** — Choix final de l’icône dans la barre Firefox à confirmer, son à écouter sur le poste, prototype hors extension. Priorité suivante après validation : prototyper le passage entre les facettes et les réactions liées aux événements listés, puis effectuer une recette Firefox dédiée.

## Cheminement et infrastructures autour de l’idée

Suite sur la même branche. Sparkie bleu devient l’icône d’ouverture du laboratoire. Le pont-tuteur se déploie dans la frise. La carte permet de revenir vers Le Phare, Le Guide ou La Pousse. Une déclaration explicite de sauvegarde sur un seul appareil pour un travail important produit un bout de pont ébréché. Le passage à une copie séparée déclarée ferme cette alerte. La démo ne vérifie pas les sauvegardes réelles.

Vérifié en Chromium : vue 375 px, carte et frise synchronisées, passage entre les volets, appui manquant, alerte de sauvegarde conditionnelle, disparition à la correction, vol des fragments et mode mouvement réduit. Icône comparée sur fonds clair et sombre. Aucun changement de l’extension ni de sa version.

La démo inclut une visite guidée de quatre bulles, chacune réouvrable à son ancrage. La dernière montre un exemple de travée ébréchée même avant la saisie des informations de sauvegarde. Testée au clavier, en 320 px et en mouvement réduit.

### Recette du Guide et de la visite

Le Guide donne accès aux deux approches dès l’ouverture. Une action affiche une explication, une seconde confirme l’approche et pose sa travée. Le pont miniature devient un bouton vers la carte. La visite éclaire l’élément qu’elle décrit et essaie de placer sa bulle à côté, puis au-dessus ou au-dessous selon l’espace disponible. Le sélecteur d’icônes a été retiré de la démo. Le candidat Firefox et la démo emploient Sparkie bleu. Les anciennes pistes restent visibles sur la planche comparative.

Vérifié en Chromium à 320 et 960 px : ouvrir la carte depuis la frise au clavier, lire les deux approches avant confirmation, remettre le choix en attente après changement de l’idée, quatre surbrillances et bulles sans recouvrement sur les vues testées. 180 tests Node et 19 contrôles Firefox 140.0 Linux hors ligne réussis avec l’icône dans le candidat. Une carte géographique de l’environnement de projet est différée.

### Guide réversible et en-tête stable

Le Guide présente deux pistes au départ. Leur lecture et leur confirmation restent distinctes. Après confirmation d’une piste, le bouton « Explorer l’autre piste » ouvre ses détails sans modifier l’approche retenue. La combinaison devient visible après exploration du second chemin. L’icône Sparkie et la commande du son restent à des places fixes dans l’en-tête. Le déplacement signalé n’a pas été reproduit pendant la recette de cette version.

Contrôles Chromium à 320 et 960 px : absence de combinaison initiale, exploration sans remplacement du choix, confirmation de la combinaison, stabilité de l’icône après quatre allers-retours entre les vues, conservation des quatre surbrillances et bulles sans recouvrement sur les vues testées.

### Atelier d’écoute et rapport de recette

Parcours autonome de cinq essais. Avis relevé en contexte, rapport généré automatiquement. Le profil Ambiance seule emploie la version clairsemée du motif. L’atelier partage une coupure générale pour la musique et les signaux. La cadence soutenue est simulée et ne repose sur aucune observation d’un chat.

Scénario Chromium à 320 px : cinq essais, avis progressifs, reprise après rechargement, variations du thème, retour au calme, coupure, téléchargement et transfert d’un exemple synthétique vers un stockage isolé. Le brouillon d’exemple reste hors Git. L’écoute de dix minutes, les préférences et la qualité musicale relèvent de la recette utilisateur.

Vérification complémentaire : coupure et reprise du volume général mesurées pendant une écoute, retour à un avis déjà consigné, retour au même essai après rechargement et brouillon révisé distinct du premier. Les fichiers d’essai synthétiques sont hors dépôt.

### Reprise du son et de la navigation

Ajout d’un test de deux notes dès l’en-tête, séparé du premier exercice silencieux. Le test et la réactivation partent d’un clic. Le gain du profil léger a été relevé, et l’atelier invite à réactiver le son lorsqu’une action en dépend. Les commandes de navigation restent sur la même ligne à 320 px après passage à une grille à deux colonnes.

Chromium avec interaction requise pour le démarrage audio : signal mesuré à la sortie du mixage, coupure, reprise et retour à la question précédente. Le contrôle initial de disposition a échoué à 320 px. Après correction, les vérifications passent de 320 à 1120 px sur six largeurs. Le parcours complet et le transfert synthétique ont été vérifiés en stockage isolé. L’audibilité sur l’appareil de recette reste à confirmer.

### Appuis instrumentaux et repères d’action

Sur le thème complet, une corde pincée marque le début des mesures et renforce les contretemps lorsque le tempo monte. Une voix grave synthétisée évoque le violoncelle. Sa durée suit le tempo et une note supplémentaire peut ponctuer le milieu de la mesure. L’ambiance légère garde son orchestration clairsemée.

L’atelier associe des motifs brefs à quatre gestes : deux notes montantes pour explorer, trois notes rapprochées pour un tournant, deux notes graves descendantes pour un appui fragile et trois notes descendantes espacées pour le retour au calme. Le profil Alertes importantes garde son signal dédupliqué. Leur reconnaissance à l’oreille reste à confirmer.

Le mix du thème complet a été relevé. Quatre notes ascendantes et resserrées annoncent le passage au tempo soutenu. La commande de retour au calme a sa propre résolution. Les niveaux du profil léger restent ceux évalués lors de la première recette.

Vérification : le parcours Chromium des cinq essais passe avec les nouveaux motifs. La coupure, la reprise et le signal audio restent mesurables. Un contrôle de la partition confirme que la voix grave raccourcit et se densifie au tempo soutenu. La validation de la lisibilité à l’oreille reste ouverte.

### Les interactions modifient l’arrangement

Dans l’atelier, le thème conserve sa mélodie et sa position dans la mesure quand on change de variation. La piste interrogative décale les accents des cordes pincées. La péripétie densifie leur arpège. L’appui fragile prolonge le violoncelle et assombrit l’harmonie. Le retour au calme fait décroître ces changements sur plusieurs temps. La variation dure jusqu’au prochain choix ou à la sortie de l’essai. Le violoncelle reçoit un vibrato progressif et le thème complet partage une réverbération courte. Le profil Alertes importantes garde un signal autonome pour son exercice sans musique.

Le thème complet se déploie sur seize mesures. La musique poursuit la phrase à faible densité sans interaction, y compris au retour d’une cadence soutenue. Des frappes de bois de synthèse prennent place sur la pulsation lorsque l’arrangement se densifie. La basse, les cordes pincées, la mélodie et les percussions suivent le même compteur.

Vérifié en Chromium : les cinq essais, le contrôle du son et le transfert du rapport de test. Vérifié sur le moteur : conservation d’une variation pendant plus d’un cycle complet, fondu de sortie et continuité sur 71 temps. La reconnaissance des états et le caractère organique du rendu restent à évaluer à l’écoute.

### La musique du projet

Le volet de simulation s’ouvre sur un projet naissant avec de grands espaces dans le thème. Les jalons densifient l’arrangement. GitHub, ChatGPT et les collaborateurs ont chacun une voix dans la même mesure : corde pincée, flûte et chœur synthétique. Le chœur devient plus présent entre le petit groupe et dix collaborateurs. Une sauvegarde Git simulée fait ressortir les cordes pendant quatre temps. Les actions dans l’atelier nourrissent le tempo, puis le thème retrouve sa pulsation calme quand l’activité cesse.

La simulation utilise uniquement les commandes de l’atelier. Vérifié en Chromium à 320 px : départ clairsemé, entrée des voix, montée et retour du tempo, accent Git temporaire, progression des jalons et continuité de la pulsation. Le parcours des cinq essais et le rapport de test passent. L’identité sonore des voix reste à valider à l’écoute.
