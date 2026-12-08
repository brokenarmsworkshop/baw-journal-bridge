# BJB/1 — protocole de signalisation (spécification v1, implémentation alpha partielle)
English summary: an explicit Unicode pictogram, versioned prefix and suffix, four opaque UUIDs, a strict event type and destination. Recognition is not authentication. Git remains authoritative. No automatic action.

## Pourquoi un protocole ?
Les premiers essais reposaient sur une phrase humaine (« Transmission à A03 ») et les marqueurs HTML de l'interface. L'interface a évolué et les marqueurs conventionnels n'étaient pas visibles. Un pictogramme seul peut être employé dans une réponse ordinaire. Nous distinguons donc le repère visuel, l'enveloppe technique, le contexte et l'événement. Les signaux sont des propositions, jamais des commandes.

## Identifiants
- BridgeID : installation, UUID aléatoire local ; pas un secret ni un moyen d'authentification.
- ProjectID : namespace du projet, stable entre postes après transfert explicitement autorisé ou synchronisation authentifiée.
- ConversationID : route opaque associée à un projet et un agent ; nouveau si dissociation/recréation. Pas d'URL.
- EventID : événement généré par le Bridge, unique dans le projet ; utilisé pour la déduplication.
Format : UUID v4 canonique en minuscules, 36 caractères, généré par crypto.randomUUID(). Aucun nom, identifiant de compte ni donnée métier. Le BridgeID ne doit pas interdire les autres installations autorisées du même projet.

## Enveloppe exacte
Une seule ligne de texte, pictogramme Unicode suivi d'un espace ASCII, préfixe et suffixe explicites :
```text
⇄ ⟦BJB/1|BridgeID|ProjectID|ConversationID|TX|A03|EventID|END:BJB/1⟧
```
Les noms d'identifiants ci-dessus sont des placeholders, jamais des signaux valides. Le préfixe littéral est ⟦BJB/1| ; le suffixe littéral est |END:BJB/1⟧. Les barres verticales et séparateurs sont obligatoires. Pas de champ libre, URL, commande, texte métier, saut de ligne ou caractères invisibles. Le pictogramme doit correspondre au type. Comparaison exacte, sans normalisation Unicode permissive. Lecture des lignes rendues, non du HTML brut. Les exemples ci-dessous sont synthétiques et non enregistrés.

| Pictogramme | Type | Sens |
|---|---|---|
| ⇄ | TX | Transmission |
| ✓ | OK | Travail terminé |
| ⚠ | BL | Blocage |
| ◆ | VA | Validation requise |
| ↻ | JR | Consultation Git |
| ⏸ | PA | Pause |
| ▶ | RE | Reprise |
| ⛨ | SEC | Alerte sécurité |

Destination : A00–A99, 00–99, PILOTE ; GIT uniquement pour JR. Ne pas accepter les variantes emoji ou caractères visuellement similaires. Un pictogramme isolé est décoratif. Préfixe/suffixe incorrects, champ manquant, type inconnu, UUID invalide et caractère invisible sont refusés.

## Traitement et sécurité
1. Le Bridge génère le marqueur avec le contexte et un EventID, puis donne la consigne à copier.
2. L'agent le restitue lorsqu'il a préparé une transmission ; un exemple dans un message ne vaut pas événement réel.
3. Listener activé seulement pour une conversation explicitement associée ; écarter les blocs utilisateur lorsqu'identifiables, ne jamais prétendre vérifier le rôle sur une mise en page ambiguë. Un scan de marqueur dans une structure non attribuable ne peut au mieux fournir qu'un signal non attribué, sur activation explicite distincte à définir.
4. Valider syntaxe, identifiants du projet et de la route, installation reconnue ou inconnue, destination. Dédoublonner sur ProjectID/EventID. Une collision de contenu pour le même ID est une anomalie.
5. Afficher proposition non vérifiée. Valider référence de journal et droits avant de marquer confirmé. Aucune écriture Git, exécution, ni soumission de prompt automatique.
6. Synchronisation future authentifiée ; RLS et minimisation. Pas de compte Supabase opérationnel.

Le pictogramme n'est pas une signature cryptographique ; même des UUID exacts peuvent être copiés. La validation Git et le contrôle humain restent nécessaires.

## État
V0.5.0 : générateur et parseur stricts, registre local des 100 dernières émissions, lecture manuelle explicite du chat actif associé. Les correspondances sont dédupliquées et affichées comme non attribuées et non vérifiées. La lecture se limite aux lignes rendues visibles dans une zone de conversation unique et écarte les blocs utilisateur identifiables, le composeur et les blocs de code/citation. Une ligne copiée dans une structure ambiguë reste non authentifiée. La détection automatique BJB/1, la vérification Git, l’import/export et la synchronisation restent à développer. Le moteur historique v0.4.7 reste non qualifié sur Firefox réel.

### Représentation compacte (0.5.2)
Sur action explicite, le Bridge peut masquer visuellement une ligne autonome exacte émise localement et afficher un badge dépliable. Texte original inchangé, pas de secret ni de preuve d'authenticité. Le badge reste non vérifié. Révocation via rétablissement ou rechargement ; aucune détection automatique introduite.

### Surveillance BJB/1 (0.5.3)
Activation explicite distincte par conversation, vérification routage et permission avant lecture, détection locale des marqueurs émis, compactage automatique. Aucune attribution ou action authentifiée ; aucun envoi, aucune écriture Git. Arrêter BJB/1 ou Rétablir le texte désactive cette surveillance et rétablit l'affichage. Recette automatique réelle en attente.
