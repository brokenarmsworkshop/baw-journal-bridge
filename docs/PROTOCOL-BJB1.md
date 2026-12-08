# BJB/1 — structured signal protocol (draft)
## Purpose
Separate the visual pictogram from a strict machine-readable signal. Never recognize an isolated pictogram as an instruction. Signals are proposals, not commands or proof of a Git write.

## Identifiers
- BridgeID: random installation identifier, generated locally. Not a secret and not an authentication credential. Not an exclusive receiving filter across devices.
- ProjectID: random coordination namespace, stable across devices through explicit profile transfer or future authenticated sync.
- ConversationID: random opaque route identifier bound to a project and explicitly associated conversation. No URL, personal name or account identifier in the marker.
- EventID: random event identifier, deduplication scoped to project. An event received twice is one proposal. Generation by Bridge, not guessed by the AI.
Full identifiers: 128-bit random UUIDs; validate canonical lowercase UUID syntax. Example abbreviations only for illustration.
## Syntax
One standalone plain-text line:
⇄ ⟦BJB/1|BridgeID|ProjectID|ConversationID|TX|A03|EventID⟧
Types: TX transfer, OK complete, BL blocked, VA validation, JR journal, PA pause, RE resume, SEC security. Role A00–A99, 00–99, PILOTE (for JR the destination may be GIT). Icon must match type; only exact complete grammar; no loose emoji matching. No executable fields, URLs or content.
## Acceptance
Current approved route and project must match registered IDs; sender bridge must be recognized in project or flagged unknown, never treated as authority. Deduplicate EventID. Resolve target within project. Verify event and references against canonical Git journal before confirmed state; no automatic prompt submission, execution or write. Markers in examples or quoted user messages may be false positives: no claim of authentication from syntactic match. The local UI may show unverified proposal only. No fallback broad page traversal without explicit approved conversation and safe exclusion of user content.
## Workflow
Bridge generates an event ID and a copyable marker template, assistant includes exact marker in response following human-authorized workflow. Git event record contains ID, kind, source role, destination, status and verified references. No credentials. For synchronized projects use authorized membership and server-side RLS; no actual Supabase integration yet.
## Implementation status
Draft specification only. Current v0.4.7 listener remains unqualified on user Firefox. Implement and test strict parser, project/route registration, generator, deduplication, verification and explicit opt-in listener. Keep legacy marker display separately as unverified. 
