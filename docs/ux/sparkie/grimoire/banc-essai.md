# Banc d'essai sémantique v0.1

18 exemples synthétiques, lecture humaine proposée. Ne constituent ni un test d'exécution métier ni une preuve de sécurité. Les lacunes sont conservées.

| ID | Formule | Lecture / réserve |
|---|---|---|
| T01 | INTENSIFIER(AVANT,2) | Il y a longtemps, sans durée chiffrée. |
| T02 | REPETER(APPELER,3) | Trois appels, pas une intensification. |
| T03 | NON(ET(AUTORISATION,VERIFICATION)) | Au moins une des deux conditions manque ; ne signifie pas que les deux manquent. |
| T04 | MAIS(OUI,LIMITE) | Accord sous réserve ; portée à préciser. |
| T05 | XOR(ICI,AILLEURS) | Une seule localisation parmi les deux. |
| T06 | ALTERNANCE(ICI,AILLEURS) | Alternance des localisations ; pas XOR. |
| T07 | APPROX(RESSOURCE,5,UNITE) | Environ cinq unités ; tolérance non définie. |
| T08 | INCONNU(RESSOURCE) | Quantité inconnue, pas zéro. |
| T09 | INTERDICTION(TRANSMETTRE(INFORMATION,HORS_DE(ICI))) | Interdiction de transmettre hors du périmètre local. |
| T10 | SEULEMENT_SI(TRANSMETTRE(INFORMATION,AILLEURS),AUTORISATION) | Autorisation nécessaire, non suffisante. |
| T11 | PROPOSITION(RELIER(ICI,AILLEURS)) | Proposition de liaison, aucun résultat réel. |
| T12 | RESULTAT(VERIFIE(CONSERVER(INFORMATION))) | Déclaration de résultat vérifié ; preuve externe encore nécessaire. |
| T13 | QUESTION(COMPRENDRE(LOI)) | Demande d'explication d'une règle. |
| T14 | ET(CONSERVER(INFORMATION),PROTECTION(INFORMATION)) | Mémoire protégée : candidat à la lexicalisation. |
| T15 | EQUIVALENT(OUTIL,OUTIL,CRITERE) | Équivalence selon critère, pas identité. |
| T16 | DEPUIS(AVANT,MAINTENANT) | Intervalle relatif ; origine exacte inconnue. |
| T17 | DUREE(3,JOUR) | Durée de trois jours ; préciser calendrier si conversion. |
| T18 | MAIS(POSSIBLE(APPELER),NON_VERIFIE(CAPACITE)) | Appel envisagé, capacité non vérifiée. |

## Lacunes identifiées
Tolérance d'approximation, référence temporelle, identité des acteurs/outils, portée des réserves, provenance des preuves, unité de quantité. Introduire des rôles et références typés avant de prétendre à une grammaire complète. Le banc exécutable contrôle uniquement structure et vocabulaire.
