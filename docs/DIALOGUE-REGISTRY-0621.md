# Suivi des dialogues et balises — candidat 0.6.21
Décision de recette du 9 décembre 2026. Baseline laboratoire 0.6.20, commit cbced2e5caadde5e5233ee4b92fc9bf1e1875431. Spécification, non implémentée.

## Observations et causes
- Retour vers assistance déclaré fonctionnel ; retour au dialogue principal insuffisamment visible.
- Préremplissage principal déclaré fonctionnel ; assistance non préremplie. Lecture statique de quest.mjs : prepareInTab appelle fillComposer, support-open ouvre/réutilise un onglet puis invite à envoyer la consigne copiée. Ce sont deux parcours différents, pas une preuve de défaut DOM.
- Sparkie déclaré trop formel. Les règles du prompt décrivent surtout le protocole ; distinguer personnalité, pédagogie, garde-fous et signal technique. Ne pas imposer un style ludique si présence désactivée.
- Habillage des balises déjà signalé en régression dans la recette 0.6.17 ; comportement actuel à qualifier. quest-core.mjs décore un nœud terminal exact ; quest.mjs pilote observation et restauration. La cause exacte de la régression visuelle n'est pas établie.

## Lot P0 — registre et navigation
- Registre local extensible : identifiant stable, rôle (idée, assistance, coordination, agent), titre local, projet facultatif, route validée locale, état association et initialisation distincts, portée session/persistante explicitement choisie. Ne pas rendre les routes ou contenus publics. Ne pas ajouter de télémétrie.
- Adapter les données existantes (brouillon, liaison assistance, routes de l'ancien espace) sans suppression ni conversion automatique des brouillons de session en stockage persistant. Refuser les conflits et préserver le rôle. Assistance transversale, pas un agent du projet.
- Affichage compact : dialogue actif, retour nommé au projet, accès assistance. Liste dynamique et regroupement par projet seulement quand les associations existent. Gestion des associations et diagnostics repliés ; distinguer suivi actif et navigation. Agents et chef d'orchestre non créés prématurément.
- Réutiliser la destination existante ; si nouvel onglet nécessaire, mutualiser la préparation du message par rôle sur page vide, permission sollicitée au clic, vérification de la fenêtre/route et du champ, jamais d'envoi automatique. Réutiliser l'onglet en attente, ne pas réinjecter dans un chat existant ; alternative copie manuelle. Associer après preuve appropriée et action/consentement selon le parcours. Le texte technique ne contient ni idée ni balise.
- Réintégrer Sparkie comme interlocuteur naturel ; préférence de présence respectée. Une question utile à la fois, sans rapport systématique.

## Lot P0 — réimplémentation et stabilisation des balises
- Séparer grammaire stricte, extraction du message assistant final, validation de la route/rôle autorisés, déduplication et rendu réversible. Conserver le contrat actuel des trois signaux du parcours idée ; préserver BJB/1 et ne pas fusionner leurs grammaires. Préparer l'extension par registre de rôles sans activer de protocole agent prématurément.
- Ignorer messages utilisateur, citations, blocs de code, signaux multiples/ambigus, réponses en cours non stabilisées, dialogues non associés et assistance. Dédupliquer par dialogue et tour, non uniquement par type de signal ; même signal légitime au tour suivant autorisé.
- Badge discret, lisible, déployable au clavier ; restituer exactement la ligne originale ; pas de doublon après mutation/rechargement. Nettoyage à l'arrêt, à la révocation ou au changement de périmètre, vérifier les limitations réelles du navigateur. Les signaux proposent, ne déclenchent jamais seuls une action. Aucune permission supplémentaire.
- Diagnostic minimal : code d'état détection/validation/rendu, aucun texte brut ni URL. Séparer lecture de la balise, présentation et action explicitement choisie.

## Recette
NAV : créer idée, ouvrir assistance, vérifier préremplissage sans envoi et séparation, associer, effectuer trois allers-retours, fermer onglet et retrouver le chat, recharger panneau, tester liaison conflictuelle, permission refusée, page non vide, fenêtre privée, conservation selon choix. Vérifier extension du registre avec fixtures agents et deux projets sans créer de vrais agents.
SIG : trois signaux valides, répétés sur tours différents ; même tour non dupliqué ; faux positifs user/citation/code/multiples ; signal dans assistance ignoré ; streaming, changement de route, mutation DOM, rechargement, désactivation et révocation ; affichage et restauration exacts, clavier, thèmes ; non-régression BJB/1.
SPK : deux idées distinctes, première rencontre chaleureuse, accompagnement naturel sur plusieurs tours, présence discrète/désactivée, aucune proposition disproportionnée.
Qualification : node --test tests/*.mjs, node --check, puis Firefox réel séparément. Pas de publication ni promotion avant recette. Tests non exécutés à ce stade : récupération complète du dépôt dans le runtime local bloquée par résolution réseau ; lecture par connecteur possible.
