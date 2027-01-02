# Licences, sources et crédits / Licenses, sources and credits

## Code / Software
BAW Journal Bridge — Broken Arms Workshop, 2026. Code sous [licence MIT](LICENSE). Les ressources externes conservent leurs licences propres ; la licence MIT du code ne relicencie pas ces ressources.

## Créations graphiques du Bridge

**Créations graphiques originales de Broken Arms Workshop pour le Bridge — générées par IA.** Origine confirmée par le responsable du projet le 28 décembre 2026. Les ressources tierces et leurs adaptations sont attribuées dans l’inventaire ci-dessous.

| Visuel | Trace de production connue |
|---|---|
| [Sparkie bleu](docs/assets/sparkie-blue.png) | PNG repris à l’identique du laboratoire. [Journal de publication](journal/2026-12-12-logo-public-sparkie.md). |
| Couverture du livret V0.5 et planches des pages 35 et 36 | Illustrations intégrées au PDF transmis par le responsable du projet. Les empreintes identifient les éditions PDF et Markdown. [Fiche du livret](docs/LIVRET-REFERENCE.md). |
| Illustrations de recherche de la démo des facettes | Le [README du laboratoire](https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/lab-sparkie-facettes/lab/sparkie-facettes/README.md) documente la génération des visuels pour la maquette et leur intégration locale. |
| Captures des trois univers | La [fiche de recette](https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/feat/24-univers/docs/24/README.md) identifie `0.png`, `1.png` et `2.png` comme des captures du panneau sous Firefox Linux. La mention IA concerne les créations graphiques BAW visibles dans le panneau. |

Pour chaque création, conserver avec le fichier ou son crédit les moyens connus : outil, modèle ou version, retouches et référence de production, selon les informations disponibles. Les sources citées ici ne précisent pas le générateur des illustrations.

*Original Bridge artwork by Broken Arms Workshop is AI-generated.*

## Inventaire des ressources graphiques
| Ressource | Auteur / origine | Licence | État |
|---|---|---|---|
| Pont original monochrome, extension/icons/bridge.svg (0.6.1) | Création vectorielle interne BAW | MIT | Embarqué |
| Map bridge icon.png | Surprizi, Wikimedia Commons | CC BY-SA 4.0 | Référence retenue pour V0.6 ; non embarquée |
| Puce AI, docs/design/ai-chip.svg | Création vectorielle interne BAW | MIT | Embarquée dans popup.html en 0.6.1 |
| Cylindre base de données | Pictogramme générique interne | MIT | Embarqué en 0.6.1 |
| Logo GitHub | Marque de GitHub ; vérifier les conditions d’usage officielles avant intégration | Droits de marque / conditions du titulaire | Intégré en 0.6.8 via Lucide, ISC (voir ci-dessous) |

### Attribution du pont de référence
**Map bridge icon.png — Surprizi**, œuvre publiée le 24 juin 2016, Wikimedia Commons. 
- [Fiche source et historique](https://commons.wikimedia.org/wiki/File:Map_bridge_icon.png).
- [Creative Commons Attribution — Partage dans les mêmes conditions 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/) (CC BY-SA 4.0).
- L'original est un PNG, 800 × 797 pixels (version du 28 juin 2016).
- Adaptation prévue : version monochrome vectorielle, simplification et renforcement de la silhouette pour les petites tailles. Aucune adaptation de cette source n'est encore intégrée à la version 0.5.5.
- Lors de l'intégration, indiquer les modifications réellement effectuées, conserver l'attribution et distribuer le fichier adapté sous CC BY-SA 4.0. Ne pas laisser entendre que Surprizi soutient le projet.

## Politique de conformité
Pour chaque ressource intégrée, renseigner nom du fichier, source, auteur, licence et lien, modifications, version d'intégration et éventuelles conditions de marque. Conserver les notices de dépendances distribuées. Pas de logo externe récupéré à la volée ; préférer les ressources locales. Les logos tiers n'impliquent aucune affiliation. Les futurs crédits de l'interface renverront à cette rubrique et aux notices embarquées.

## English summary
The software is MIT-licensed. Third-party assets retain their own licenses. The planned bridge reference is *Map bridge icon.png* by Surprizi, Wikimedia Commons, CC BY-SA 4.0. It is not yet bundled; any derivative will be attributed, modifications documented, and distributed under CC BY-SA 4.0. The proposed AI chip is an original BAW SVG, MIT.

La version 0.6.1 utilise un pont original BAW distinct et un pictogramme de branche Git générique original, MIT. Aucun logo GitHub tiers ni adaptation du PNG Wikimedia n'est distribué. La référence et son attribution restent visibles dans les crédits.

## Ressources effectivement intégrées en 0.6.3
- `extension/icons/baw-mark.png` : logo officiel de Broken Arms Workshop (source d'identité BAW, droits de marque réservés). Recadrage, suppression du fond blanc, conversion en masque noir transparent, réduction et inversion d'affichage en thème sombre ; aucune modification du dessin. L'autorisation d'intégration au Bridge ne confère pas un droit d'utilisation indépendant de la marque.
- `extension/icons/bridge-mark.png` et `extension/icons/bridge-toolbar.png` : adaptés de **Map bridge icon.png**, Surprizi, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Map_bridge_icon.png), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Original du 28 juin 2016, SHA-1 `1a8ce7ea8c7b81d7af35ed6885043c9cab189b88`. Recadrage, monochrome transparent, redimensionnement, fond carré neutre pour l'icône navigateur ; inversion d'affichage en thème sombre. Ces deux fichiers dérivés sont distribués sous CC BY-SA 4.0, et non sous MIT. Aucune affiliation avec l'auteur.
- Pictogramme Git : dessin générique préexistant rétabli, MIT ; aucun logo tiers GitHub ajouté.

### Variante compacte B! (0.6.4)
`extension/icons/baw-compact.webp` : logo officiel compact fourni par Broken Arms Workshop pour intégration, identité de marque réservée. Fichier inchangé ; affichage CSS recadré pour masquer le cercle et le texte périphériques dans les panneaux étroits, inversion en thème sombre. Les autres logos et crédits sont inchangés.

### Pictogramme GitHub (0.6.8)
Source : [Lucide 0.456.0, github.svg](https://github.com/lucide-icons/lucide/blob/0.456.0/icons/github.svg). Tracés inchangés, taille et couleur adaptées par CSS ; marque GitHub, identification du service uniquement, aucune affiliation. Licence ISC :

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
