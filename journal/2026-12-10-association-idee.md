# 0.6.23.1 laboratoire · Association du dialogue d’idée
Retour Firefox sur la candidate f5ca058 : le clic sur « Associer le dialogue principal actif » est signalé sans effet et la liaison reste absente. La cause exacte sur le poste reste à confirmer. Cette correction montre immédiatement la vérification en tête de Mes dialogues, puis son résultat. Elle distingue une consigne non reconnue, un changement d’onglet et une opération déjà en cours.

La vérification examine le premier message utilisateur affiché et son bloc de texte lorsque l’interface ajoute des contrôles autour du message. Elle reconnaît le repère projet préparé malgré une variation du texte explicatif. Un autre identifiant, une consigne technique ou un changement d’adresse ne valide pas cette association. La conservation du texte reste volontaire.

163 tests Node réussis sur Node 24.22.3, dont le contrôle du message encadré par des éléments d’interface et le retour immédiat du bouton. Parité des bundles vérifiée. Essai sur le dialogue existant dans Firefox à effectuer. Le succès attendu est l’apparition de « Associé » et de « Retrouver » dans la ligne de l’idée.
