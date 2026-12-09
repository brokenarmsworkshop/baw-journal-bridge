# Charte graphique V0.6 — proposition validée, intégration différée
Priorité fonctionnelle : terminer la recette de navigation 0.5.5, puis PostgreSQL/Supabase, authentification et synchronisation multiposte. La charte est intégrée à ce lot, sans nouvelle version uniquement esthétique.

- Identité générale : noir et blanc, pont stylisé, pas de dégradés.
- Git : logo GitHub sous réserve des conditions d'utilisation ; IA : puce générique avec AI ; base : cylindre générique.
- Taille optique équivalente, environ 32 px ; traits épais 2,5–3 px, marge intérieure nette, notamment autour du I. Le dessin du [pictogramme AI](design/ai-chip.svg) garde ses lettres centrées et une marge de 2 px minimum jusqu'au cadre intérieur.
- Vert opérationnel vérifié ; orange attente/dégradé ; rouge erreur ; gris désactivé/non configuré. Noir/blanc pour les éléments neutres selon le thème. Pas de vert pour une connexion non vérifiée.
- La couleur s'applique à l'icône ; état écrit et nom accessible, infobulle du fournisseur réel, texte de secours si rendu impossible. Clic vers diagnostic ou administration pertinente.
- Ressources embarquées, sans dépendance de rendu distante. Rubrique « Licences et crédits » dans le futur panneau À propos; [attributions et licences](../CREDITS.md).
- Les prototypes graphiques dans docs/design ne sont pas inclus dans le manifest de l'extension 0.5.5.

## Intégration 0.6.1
Pont original monochrome, icônes Git générique, AI et base de données intégrées; état sur l'icône et texte, crédits dans Paramètres. Le logo officiel GitHub et la dérivation Wikimedia restent non embarqués. La base distante reste non configurée.

## Intégration 0.6.3
Le bandeau et la navigation partagent la palette claire ou sombre; CSS `prefers-color-scheme` suit l'environnement exposé par Firefox, avec choix local automatique/clair/sombre. Le titre assemble le logo officiel BAW, Journal Bridge et le pont de Surprizi (CC BY-SA 4.0). Les deux marques sont des ressources locales monochromes, adaptées à la largeur et inversées en sombre. Le titre natif de Firefox reste sous contrôle du navigateur. Le pictogramme Git d'avant 0.6.1 est rétabli. Raccourci Paramètres visible dans le bandeau.

0.6.4 : sous 280 px, le B! officiel fourni remplace automatiquement le logo BAW complet. Le cercle et la petite inscription périphérique sont masqués uniquement à l'affichage; le fichier original est préservé.

## Décision validée le 9 décembre 2026
Navigation verticale inspirée des panneaux Leaflet/sidebar-v2, projet actif permanent, panneaux rétractables, GitHub/IA/base indépendants, accueil, agents, transmissions, bibliothèque, paramètres. Priorité au parcours fonctionnel avant refonte. Thème automatique selon préférence exposée par Firefox, clair forcé ou sombre forcé, effets réglables séparément. Couleur de l'icône entière : gris facultatif inactif, orange action requise, vert vérifié, rouge erreur ; état textuel et info-bulle utile. Halo stable, pulse/beam temporaires, sparkles de succès, shimmer de chargement, spotlight au survol, transitions et verre léger. Respect du clavier, contraste, focus, reduced-motion ; pas de décoration permanente distrayante. Aide contextuelle et comparative désactivable, sans pression commerciale. CSS/JS natifs d'abord ; Vue/Reka/Motion/Inspira/Dockview à étudier, pas de dépendance adoptée. Licences gratuites autorisant usage commercial et redistribution, notices/attributions, dépendances transitives et droits de marque vérifiés ; ressources locales, aucun CDN imposé.
