# Storyboard comportemental — complément P0

Chaque scène est facultative hors opérations nécessaires. Les ordres et durées sont des hypothèses de maquettage. L'interface reste immédiatement utilisable, y compris sans animation.

| Scène | Situation | Chorégraphie | Action réelle | Garde-fou |
|---|---|---|---|---|
| S01 | Accueil | Lueur dans le logo → Sparkie se condense | Présenter / commencer / accès direct | Aucune observation facultative |
| S02 | Transparence | Invoque le volet Mes données | Continuer avec l'essentiel / choisir | Options réelles uniquement, décochées |
| S03 | Idée | Fait émerger la zone de saisie | Créer et retrouver une idée | Texte original préservé |
| S04 | Barre latérale | Fusion logo, mains lumineuses, poussée | Ouverture autorisée par clic | Chrome natif non animé librement |
| S05 | Volet | Pousse bordure, jet ou onde | Déployer / étendre / replier | Même commande canonique |
| S06 | Fiche | Se fond dans une carte | Ouvrir détail puis retour | Saisie et focus conservés |
| S07 | Imprégnation | Lueur sur une touche, attente, réapparition | Clic ou demande d'aide | Aucun accord implicite |
| S08 | Maîtrise | Mains → jet → onde → scintillement | Même opération réelle | Script fixe ou adaptation consentie |
| S09 | Redécouverte | Animation expressive après interruption | Proposer rappel facultatif | Récence uniquement si autorisée |
| S10 | Secrets | Flammèche explique le geste | Pourquoi ? Rejouer / arrêter | Ne modifie pas les habitudes |
| S11 | Préférences | Sparkie s'efface ou réapparaît | Intensité, aide, adaptation séparées | Retrait et effacement effectifs |
| S12 | Registre | Invoque les données connues | Consulter / corriger / retirer | Inconnues et limites affichées |

## Automate conceptuel

```mermaid
stateDiagram-v2
  [*] --> Diffus
  Diffus --> Condensation: aide demandée ou contexte autorisé
  Condensation --> Deplacement
  Deplacement --> Facette
  Facette --> Invocation: commande autorisée
  Invocation --> Impregnation: résultat disponible
  Invocation --> Diffus: erreur expliquée ou interruption
  Impregnation --> Condensation: clic ou demande
  Impregnation --> Diffus: fin ou contexte changé
```

L'état visuel ne constitue pas un état métier. Le résultat réel est la seule source de vérité. Les choix explicites de préférences peuvent être conservés pour fournir le réglage choisi ; aucune trace comportementale facultative sans accord. Si adaptation refusée, script fixe ou démonstration temporaire déclenchée volontairement. Pas de niveau de compétence déduit.
