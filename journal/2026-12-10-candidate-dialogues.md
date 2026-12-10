# Candidate de recette des dialogues · 10 décembre 2026

Le manifeste du laboratoire reste en 0.6.23. Cette candidate part de la PR nº 3 (c0722b4e535efec4f0e45cb3baf00c5ba59a63e1) et reprend des contrôles de la PR nº 2 (8352f8a6832000ebcdde241caddf94e0eeec1775). Le travail porte sur les associations locales et la navigation. Les deux branches divergent sur les mêmes modules. Les cas complémentaires ont été exécutés contre la nº 3 avant d’intégrer les corrections ciblées.

## Résultats

La référence nº 3 a passé ses 150 tests avec Node 24.22.3. Sur les neuf scénarios supplémentaires du panneau issus de la nº 2, trois ont échoué sur cette référence. La migration pouvait reprendre une fiche malgré un refus de conservation. Deux sondes pouvaient lire la page avant de détecter un changement d’adresse. La reconnaissance de la première consigne laissait le suivi actif avant l’association volontaire.

La migration respecte désormais le refus pour la route concernée, y compris si plusieurs idées ont le même texte. Les sondes vérifient la route dans la page avant lecture. Le suivi s’arrête au premier dialogue reconnu et indique la commande d’association. Les contrôles des adresses avant et après lecture et la séparation des rôles sont conservés.

La suite consolidée compte 161 tests réussis sur Node 24.22.3, aucun échec ni test sauté. Elle inclut les régressions du panneau, les balises terminales et un scénario avec trois allers-retours entre deux conversations fictives, fermeture des onglets et réouverture des adresses enregistrées. Vérifications de syntaxe des scripts et parité des bundles réussies.

## Prochaine preuve

Dans Firefox avec deux conversations synthétiques sur ChatGPT, vérifier trois allers-retours, fermer le panneau et les onglets, puis retrouver chaque conversation par son rôle. Noter le premier écart avec la version de Firefox, le système et le SHA. Les contrôles sur le DOM simulé ne qualifient pas le site réel. Les six contrôles hors ligne précédemment consignés portent sur le parent de la candidate. La qualification des permissions et de la reprise après redémarrage avec une installation persistante reste ouverte.
