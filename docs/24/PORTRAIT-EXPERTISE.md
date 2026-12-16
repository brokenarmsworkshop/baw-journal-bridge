# Relire le portrait à partir du besoin

Une experte judiciaire veut appliquer un guide dans son travail quotidien et protéger ses dossiers sur son appareil. Elle envisage une assistance pour réduire les manipulations manuelles.

| Question de contrôle | Classement proposé | Erreur à éviter |
|---|---|---|
| Dans quel secteur intervient-elle ? | Justice | Un nom de rubrique comme « Métiers » ne décrit aucun secteur. |
| Qui travaille et à quelle activité ? | Une experte judiciaire pratique l’expertise judiciaire. | Déduire une qualification de juriste. |
| Qu’est-ce qui change ? | Amélioration d’une pratique dans un environnement numérique local. | Imposer le développement d’une application. |
| Quel résultat observer ? | Une règle du guide devient une procédure reproductible. | Confondre le résultat avec un prototype ou une technologie. |
| Quand ? | Fréquence inconnue. | Lire une saison dans « le guide a été transmis ». |
| Que faut-il confirmer ? | Catégories de données, règles exactes du guide, utilité d’un LLM local. | Déduire des données de santé du seul domaine de la justice. |

Pour la recette, proposer trois étoiles à la protection des données et à l’application du guide, deux à la réduction du travail manuel. Les notes appartiennent à la personne. Le fonctionnement local reste une contrainte, même sans étoile. Aucun compromis implicite.

## Vérification en sens inverse

À partir de la fiche seule, peut-on choisir un essai sans installer de modèle ? Sélectionner une règle du guide, la reformuler en action et résultat attendu, puis essayer un dossier entièrement fictif conforme et un second qui enfreint la règle. Relever ce qui permet de les distinguer. Le contenu du guide reste à examiner. Ce test ne certifie aucune conformité.

Pour reproduire la fiche, lancer `python tests/portrait24.py exemple.pdf` depuis la racine avec Playwright et Chromium. Le jeu de réponses est fictif. La première hypothèse à vérifier est que l’experte est bien l’utilisatrice directe.
