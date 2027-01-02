# Passage à Codex — complément de la PR #23

Référence de conception : livret V0.5, dossier maître V3, fiches 01–13 et nouvelle esquisse/prototype. Les artefacts sont des références UX et ne remplacent pas le code de production.

La PR #22 rapporte un candidat correctif 86af7ac9fee3, 191 tests Node et deux scénarios Firefox Linux hors ligne ; recette réelle Windows non validée. Ne pas repartir du ZIP aec88842787d refusé. Relire l'état actuel de #22 et les éventuels travaux locaux avant intégration.

Mission : cartographier les composants effectivement actifs et leurs commandes ; associer à chacun les ancrages et comportements du storyboard. Proposer le plan d'intégration dans la branche applicative existante, sans interface parallèle ni ancien gestionnaire concurrent. Corriger/qualifier l'association réelle en priorité, puis introduire les effets par tranches testables. Garder les préférences et le consentement indépendants ; ne jamais ajouter un suivi d'usage implicite.

Livrer matrice scène → composant → commande canonique → preuve → limite, et plan de migration, tests sans effets et à 320 px, vérification des erreurs, de l'annulation, du refus et de la reprise. Distinguer démo et fonctionnement réel. Aucun merge main sans arbitrage A00. Les bibliothèques candidates ne sont pas un ordre d'installation.

Commencer par les scènes 01 à 12 déjà documentées, puis le rituel d'invocation (fiche 12). L'esquisse SVG et le prototype HTML sont des démonstrateurs autonomes, non l'interface Firefox native. Réutiliser les véritables ressources Sparkie du laboratoire et les planches du livret selon leurs crédits.
