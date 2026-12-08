# 0.6.8 — BJB-FIX-0016 / ergonomie GitHub
- Nom de jeton modifiable, conservé pendant la session Firefox.
- Liste multicomptes, login, échéance si communiquée, valeur masquée, ajout/retrait, activation exclusive par interrupteur. Neutralisation volontaire sans réactivation automatique ; retrait local distinct de la révocation GitHub.
- Contexte du projet en tête, classement selon la liste des dépôts accessible connue (cache de cinq minutes), neutralisés et non listés en gris, état inconnu en pointillés. L’absence de la liste ne prouve pas une interdiction ; une liste tronquée ne permet pas de conclure. Aucun appel avec un jeton neutralisé pour actualiser les accès.
- Panneau GitHub repliable, choix du projet, comptes, import, vérification, puis session IA. Octocat de Lucide 0.456.0, coloration selon l’état ; crédit et licence ISC.
- 80 tests Node, dont simulation à deux jetons/deux comptes, contrôle du masquage, classement, switches et état du bandeau. Recette Firefox réelle nécessaire.
