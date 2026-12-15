# Le Bridge en quatre diagrammes

15 décembre 2026 — Cartographie de conception, non inventaire de fonctionnalités livrées. [Sommaire](README.md) · [Contribuer](../../community/README.md)

## 1. Où en sommes-nous ?

```mermaid
flowchart LR
 subgraph A["POSÉ — documentation et recherche"]
 A1["Vision, pactes et trois univers"]
 A2["Encyclopédie et Relais public"]
 A3["Maquettes et laboratoire historique"]
 end
 subgraph B["PROCHAINS JALONS — à qualifier"]
 B1["J0 · Prologue et trois univers"]
 B2["Validation utilisateur"]
 B3["J1 · Première boucle et export"]
 B1 --> B2 --> B3
 end
 subgraph C["HORIZONS — non livrés"]
 C1["J2 · Reprise et capitalisation"]
 C2["J3 · Arbitrages et bifurcations"]
 C3["J4 · Communauté intégrée"]
 C1 --> C2 --> C3
 end
 A --> B --> C
```

Pas de calendrier ferme. L'ancien laboratoire n'est pas une qualification de la refonte.

## 2. Le Bridge et son écosystème

```mermaid
flowchart TD
 U["Aventurier · libre arbitre"] --> B["Bridge · parcours de l'idée"]
 S["Sparkie · compagnon et débuggeur arcanique"] --- B
 B --- P["Pactes · décisions et conséquences"]
 B --- L["Bibliothèque · savoirs et méthodes"]
 B --- I["Inventaire · artefacts et poinçons"]
 B --- A["Aqueduc · infrastructures et flux"]
 B --- T["Atlas · territoires et réseaux"]
 B --- C["Relais · coopération humaine"]
 I --- R["Outils existants, locaux ou distants"]
 L --- R
 C --- H["Personnes, ateliers et organismes"]
 T --- H
```

Ces liens représentent des intentions d'architecture, pas des intégrations disponibles. Sparkie ne constitue pas un fournisseur IA indépendant. Courant, Aventurier et Technique partagent les mêmes commandes, données et permissions.

## 3. La boucle de l'aventure

```mermaid
flowchart TD
 A["Idée"] --> B["Clarifier le besoin"]
 B --> C["Observer les solutions existantes"]
 C --> D["Comparer les pistes, coûts, limites et pactes"]
 D --> E{"Choix éclairé"}
 E --> F["Action volontaire"]
 E --> G["Reporter, refuser ou bifurquer"]
 F --> H["Observer les résultats"]
 H --> I["Capitaliser les acquis et conséquences"]
 I --> J{"Poursuivre ?"}
 J --> B
 J --> K["Clôturer et exporter"]
 G --> B
 G --> K
```

La boucle est un objectif de conception. J1 couvre une première boucle limitée ; les arbitrages approfondis relèvent de J3. La valeur peut être sociale, culturelle, artistique, environnementale, pédagogique ou économique. Aucune quête obligatoire.

## 4. Ouvrir progressivement le projet

```mermaid
flowchart TD
 C0["C0 · Relais documentaire sur GitHub — posé"]
 C1["C1 · Bibliothèque et fiches sourcées"]
 C2["C2 · Atlas et coopération territoriale"]
 C3["C3 · Entraide volontaire et gouvernance"]
 C4["C4 · Mutualisation et échanges éventuels"]
 C0 --> C1 --> C2 --> C3 --> C4
 C0 --- G["Lozère → Occitanie → France → Europe → monde"]
 C3 --- P["Consentement, modération, visibilité et retrait"]
 C4 --- Q["Étude des modèles existants et qualification juridique"]
```

Toute bonne volonté est bienvenue dès maintenant, sans restriction géographique. C0 existe sous forme de documents et formulaire GitHub ; les étapes suivantes sont proposées, non livrées. Aucun profil personnel public, crédit d'échange ou partenariat présumé.

## Pour participer

[Relais des aventuriers](../../community/README.md) · [Charte](../../community/CHARTE.md) · [Proposer une ressource](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/new/choose) · [Feuille de route](../ROADMAP-BOUCLES-CAPITALISATION.md)

Une carte ne construit pas le pont. Elle peut toutefois éviter de le construire dans le mauvais sens.

## Où en sommes-nous ?

| Posé | Prochainement | Horizons |
|---|---|---|
| Quatre diagrammes de conception | Vérifier le rendu et actualiser les états lors des livraisons | Cartographie interactive liée aux preuves et aux ressources |
