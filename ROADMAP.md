# Roadmap
| Milestone | Status | Exit criteria |
|---|---|---|
| 0.4.7 | Alpha, native sidebar; listener real test not qualified | Real Firefox Windows and Linux test, opt-in and revocation |
| 0.5.0 | Alpha, manual detection observed in Firefox | Strict BJB/1 generator/parser, route scope, explicit scan of rendered chat, unverified proposals |
| 0.5.1 | Alpha, visual dashboard; browser acceptance pending | New icon, active project and role, Git unverified, ChatGPT association, local storage read status, legacy listener state |
| 0.5.2 | Alpha, compact and expand observed in Firefox; full regression pending | Explicit local BJB/1 compact/restore, expanded raw signal, no change to original text |
| 0.5.3 | Alpha, activation failed on real Firefox (user-gesture restriction) | New signals, no duplicate badge, route and permission revocation |
| 0.5.4 | Alpha, Firefox permission activation fix; user confirmed working | Direct user-gesture permission request, stage diagnostics, same route validation |
| 0.5.5 | Alpha, badge navigation implemented; Firefox acceptance pending | Trusted click, source scope, same-project target, no automatic navigation or extra permission |
| 0.5.5 QA | P0, pending | Real badge navigation acceptance before next development cycle |
| 0.6 | P0, planned | Supabase/PostgreSQL, optional account creation, sync, tenant isolation, deletion; accessible status icons and credits |
| 0.6.x | Planned | Editable profiles, import/export, Git verification after database foundation |
| 0.7 | Planned | Selected repository GitHub App access; least privilege |
| 0.8 | Planned | Admin and community workflows |
| 0.9 | Planned | Public beta, independent security review |
| 1.0 | Planned | Signed Firefox package and documentation |
No promised dates or unlimited hosted service. Local mode must remain usable without accounts.

See [naming and versioning](docs/VERSIONING.md), [testing](docs/TESTING.md), and [creation history](docs/DEVELOPMENT-HISTORY.md). BJB/1 manual recognition and automatic detection are implemented; the user confirmed the corrected activation works; detailed automatic regression remains pending. Authentication is not implemented.

Visual design and asset attribution: [design](docs/DESIGN.md), [credits](CREDITS.md).