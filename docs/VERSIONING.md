# Nomenclature des versions, lots et correctifs
## Version du produit
Utiliser MAJOR.MINOR.PATCH (SemVer, adapté alpha). Exemples : 0.4.7 → 0.4.8 pour correction compatible ; 0.4.x → 0.5.0 pour étape fonctionnelle BJB/1 ; 1.0.0 après qualification et publication. Avant 1.0, les ruptures doivent être documentées. Le manifest Firefox contient la version numérique. Les qualificatifs alpha/beta/rc sont documentés dans le journal et les annonces, pas ajoutés sans vérification de leur compatibilité au manifest.
- PATCH : bug, sécurité, correctif UX compatible.
- MINOR : nouvelle capacité ou étape de développement.
- MAJOR : rupture importante après stabilisation du contrat.
Une correction sécurité ne doit pas attendre une version fonctionnelle. Séparer version du produit, version du protocole (BJB/1) et version du schéma de données.

## Référence de travail
Convention proposée : BJB-<TYPE>-<NNNN>, compteur unique au projet, attribué dans le journal ou une issue. Exemples fictifs BJB-FIX-0001, BJB-SEC-0002. Ne pas réutiliser un identifiant.
| Type | Usage |
|---|---|
| FEAT | Fonctionnalité |
| FIX | Anomalie/correctif |
| SEC | Sécurité |
| UX | Interface/accessibilité |
| QA | Test/recette |
| DOC | Documentation |
| OPS | Exploitation/publication |
| DEC | Décision architecture |
| REF | Refactor sans changement attendu |
| CHORE | Maintenance technique |

Branches de travail : type/bjb-ID-description-courte (ex. fix/bjb-fix-0001-thread-detection). Commit : type(scope): résumé [BJB-TYPE-NNNN]. Exemple fix(listener): expose guard counts [BJB-FIX-0001]. Les historiques antérieurs ne sont pas renommés. Utiliser des messages clairs même lorsque l'ID n'est pas encore attribué.

## Versions et archives
- main : développement public, archive baw-journal-bridge-main.zip conservée pour remplacer les fichiers dans le même dossier Firefox.
- v0.4.3 : branche instantané historique existante ; ne pas la déplacer. Les branches de versions ne sont pas des GitHub Releases.
- À terme, tag vX.Y.Z immuable, notes de version, archive versionnée, SHA256 et XPI signé, avec téléchargement stable de la dernière version. Ne pas annoncer une signature ou publication non réalisée.
- Hotfix sécurité : correctif PATCH sur les versions maintenues, branche dédiée si besoin, documentation publique expurgée des détails exploitables jusqu'à coordination. Ne jamais publier de secrets ni exemples d'exploitation sensibles.

## États indépendants
Proposé → en développement → tests automatiques réussis → recette réelle → revue → publié. Régression : KO / bloqué, revenir à dernier état vérifié. « Versé sur Git » ≠ « validé sur Firefox ». Préciser version, SHA, environnement, preuve, limites et prochaine action à chaque run.
