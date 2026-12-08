# BJB-FIX-0005 — Firefox user gesture permission (0.5.4 alpha)
Baseline: 5b08b75d68c35a69c3c9de8492c8268eff79a518.
Real acceptance 0.5.3: manual detection and compact/restore worked; automatic enable repeatedly failed. User supplied exact technical error: permissions.request may only be called from a user input handler. No raw identifiers, URLs or chat content published.
Root cause: prior activation awaited signalContext() before requesting host permission, losing Firefox user-gesture context. Fix: use synchronous sidebar snapshot; call permission request before awaiting anything; revalidate active tab and exact stored route afterwards. Stage-specific codes and safe messages distinguish permission, context, storage, injection. Rollback failed injection on same association. No new permissions or network calls.
Tests: 56 Node (52 regression + 4 activation tests). Bundle check, syntax checks. Actual automatic Firefox acceptance remains pending. Retry existing chat, click Automatiser BJB/1 directly, verify permission/injection codes, issue fresh signal, observe automatic compact, stop. Navigation from badge remains subsequent lot.

## Follow-up — 2026-12-08
User confirmed the correction works on their Firefox after the 0.5.4 update. This is a positive real-world activation report; no separate fresh-signal, stop/revoke or cross-platform result was supplied. Keep full regression open. Next lot: navigation from compact badges.
