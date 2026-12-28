# P0 · Audit A et arbitrages B · 13 décembre

**Décision proposée : suspendre la promotion.** Deux points indépendants restent ouverts. R06 exige un essai sur une conversation autorisée sous Windows. R13 échoue sur le ZIP corrigé sous Firefox Linux. Pour préserver un acquis utile, garder son export séparé avant toute nouvelle validation.

## A · Mesures sur l’extension

Source 86af7ac9fee36e64c7aa0fc2168d5a7963a8d363, livraison 1d90cdb, SHA-256 b015a524ddfcec0b72d67dc7f259de544f127fcbe0cd8ca004d08225997a1ed1. La référence aec88842787d du dossier est antérieure. Seuls quest.html et quest.mjs diffèrent dans extension. Le dossier comporte 78 empreintes conformes.

[Inventaire des 239 éléments](inventaire.csv) · [Cartes dynamiques](cartes.csv) · [Chaînes de traitement et stockage](../AUDIT-REC-P0-003.md) · [Procédure Firefox](../RECETTE-P0.md).

Les 182 champs et boutons du premier audit deviennent 239 en incluant les liens et résumés. Le relevé rattache les contrôles par page, ordre, type et identifiant quand disponible. Les références JS indiquent où vérifier le traitement, sans garantir que chaque effet a été exécuté. Les douze champs indirects de popup sont lus ou mis à jour par d’autres actions. Les cellules vides signifient « non observé dans ces états ». Une commande affichée peut demander de défiler. Les deux vues historiques ont été ouvertes directement hors ligne, sans compte ni projet. Les opérations Git distantes restent non testées.

| État Firefox 153 Linux | Contrôles dans le DOM | Affichés, y compris désactivés |
|---|---:|---:|
| Accueil vierge |125|2|
| Consigne prête |125|15|
| Premier acquis |125|29|
| Reprise modifiée puis rechargée |125|25|
| Migration avec deux dialogues fictifs |132|11|
| Bibliothèque |4|4|
| Espace Git |113|25|
| Espace IA |113|18|

Rejouer les deux commandes Firefox de la procédure avec l’option supplémentaire `--audit relevé.jsonl`, dans un profil temporaire synthétique uniquement. Le banc ouvre le panneau natif puis pilote la page de l’extension. Le premier relevé surestimait la visibilité sous les détails repliés. Le second exclut ces descendants. Les 22 occurrences dynamiques incluent des répétitions et ne s’ajoutent pas comme 22 fonctions distinctes. Les résultats d’audit sont diagnostiques, un code de sortie nul ne valide pas R13.

### R13 · preuve de perte de contenu

Deux exécutions. Préparer une idée fictive, valider A, télécharger, vider la session, importer, modifier le cadrage sans revalider. Le deuxième export conserve A et le brouillon. Retirer la validation, remplacer le cadrage par B, valider et télécharger le troisième fichier. Le texte A est absent de ce fichier et B présent. Le premier export reste intact. Le test utilise les gestionnaires DOM, sans prétendre reproduire un parcours visuel complet. Dans quest-state.mjs, transition remplace artifact et history garde les événements sans les textes. Le fichier portable sérialise cette copie unique. Un retrait suivi d’une révision n’est pas un ajout indépendant. Aucune commande distincte d’ajout en bibliothèque n’a été démontrée.

### Écarts et responsabilités

| Recette et scènes | Observation et limite | Action suivante |
|---|---|---|
| R00–03 · S01–04, S16 | Deux entrées initiales, hublot masqué. Identité durable et retour de fiche non démontrés. | A00 arbitre le parcours, développement vérifie la continuité d’identité. |
| R04–06 · S05–07 | Commande active après préparation. Le fournisseur et le résultat du clic Windows restent inconnus. | Recette humaine R06, puis diagnostic ciblé. |
| R07–10, R24, R26 · S06–07, S12 | Navigation et registre synthétiques. Pas de preuve sur site ni de retrait interactif Windows. | Tester refus, révocation, changement d’onglet, deux retours et assistance distincte. |
| R11–16, R21, R25 · S08–12 | Reprise locale d’un acquis observée. Deux acquis non récupérables par ce chemin. | Développement après arbitrage, bloquer la perte et comparer A et B après import vierge. |
| R17 · toutes | Bibliothèque affichée en 0.6.19 pour manifeste 0.6.23. Autres chaînes 0.6.19 et 0.6.14 dans popup.html. | Lire la version du manifeste. Vérifier les commandes indirectes et l’ancien espace avant retrait. |
| R18–20, R22 · S03, S13–16 | Quatre modes, clavier, retours, thèmes, arrêt des effets et dimensions non qualifiés. | Captures de la vraie extension à 320, 390, 540 et 760 px. |
| R23 · S11 | Migration synthétique seulement. | Profil copié, sauvegarde fermée et retour arrière comparé avant retrait de tout adaptateur. |

## B · Décisions soumises à A00

| Élément | Proposition et raison | Effort / risque | Migration et test de sortie |
|---|---|---|---|
| Association | Conserver le registre. Isoler permission, cible, repère et résultat dans un adaptateur. | Moyen / élevé | Conserver les liens existants et distinguer navigation et lecture. Aucun mauvais rattachement ni doublon après deux retours. |
| Bibliothèque | Séparer « Ajouter un acquis » de « Réviser ». Donner une identité à chaque acquis et conserver la version antérieure. | Élevé / élevé | Lire les anciens fichiers à un acquis sans les modifier. Refuser toute conversion destructive. Tester A, B, révision, retrait, import vide et réexport. |
| Journal et export | Unifier les vues autour des mêmes données. Conserver les notes indépendantes. | Moyen / élevé | Préserver le bloc bjb-parcours-v1 en lecture. Arbitrer le format enrichi avant écriture. Ne jamais rétablir les permissions. |
| Accès directs et Sparkie | Un registre fermé de commandes locales pour les deux entrées. Un volet par couple idée et fonction. | Moyen / moyen | Replié, déplié, étendu, fiche autonome. Tester ancrage et saisie sans animation, invocation inconnue rejetée. |
| Ancien espace | Conserver popup et routes pendant la transition. Retirer ensuite seulement les doublons prouvés, archiver les démos dans Git. | Élevé / élevé | Vérifier les projets, conflits avec le registre et permissions sans écriture sur le profil original. |
| Version affichée et effets | Unifier la version, différer les effets jusqu’à validation de l’état métier. | Faible / faible pour la version | Comparer les trois écrans au manifeste. Interrompre les effets sans modifier les données. |

Tranche de référence proposée sur la branche existante : accueil → idée → choix local ou consigne → retour → deux acquis → export et reprise. Aucun prototype concurrent. État de volet séparé du brouillon. Un signal suggère une action, seule une décision explicite peut enregistrer, partager ou lire. Aucun module retiré, aucune migration utilisateur exécutée, aucune refonte engagée. La validation Windows et les choix de sémantique de conservation restent ouverts.
