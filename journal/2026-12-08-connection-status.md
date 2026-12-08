# 0.6.6 — BJB-UX-0014

- Baseline 0.6.5, working tree based on 55d9fd7. The requested scope covers GitHub token setup and ChatGPT session identification.
- Added a repository-based token name, a copyable description and a 30-day recommendation. Opening or copying the GitHub form and pasting the generated secret are distinct actions with feedback in the account panel.
- Show the authenticated GitHub login, last validation result and API-provided expiration if available. A rejected recheck disables listing until the account validates again. The saved token remains masked and session-only.
- Show a user-chosen ChatGPT label, the presence of a regular ChatGPT tab and the user's confirmation. Automatic account identity would require another authentication flow. Session labels stay in Firefox session storage.
- Node v24.22.3: 79 tests passed. The simulated onboarding covers token verification, expiry display, rejection and retry, and ChatGPT label, tab closure and confirmation removal. Updated two static version assertions after the patch bump. Bundle parity, script syntax and Git whitespace checks passed.
- Real Firefox and live GitHub checks remain pending. Verify opening and copying the form, successful and rejected tokens, and confirming a labeled ChatGPT session.
- Project follow-up: list accessible repositories automatically after GitHub connection. Existing Bridge projects and GitHub repositories appear before creation. Direct import reads the repository name and default branch from GitHub and verifies the four standard files before local registration. Manual settings cover nonstandard file paths and repositories entered by hand. The current repository template has no separate settings manifest.
- Runtime coverage now verifies automatic listing and direct import without a manual configuration step.
