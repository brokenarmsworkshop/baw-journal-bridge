# 0.6.7 — BJB-FIX-0015

- Baseline 0.6.6. Repository import discarded the mandates it had read, and verification only lived in the sidebar instance. Prepared chats received a generic placeholder with no project task.
- Save the verified profile snapshot and parsed Git mandates together. Go straight to the workspace after import or selection, then offer the journal and the setup or opening of agent conversations.
- Allow an existing conversation to be associated immediately after importing the Git mandates. Prepared conversations get the project's existing resume instructions and retain the opening reference used to associate the chat.
- No new browser permission. This work reuses the Git mandate convention and the existing explicit ChatGPT send step.
- Node v24.22.3: 79 tests passed. Simulated onboarding verifies the journal URL, the Git agent roster, the prepared chat instructions, reuse and reopening of an associated conversation, and restoration from storage after reopening the sidebar. Bundle parity, script syntax and Git whitespace checks passed.
- Real Firefox and live ChatGPT acceptance remain pending, especially confirmation that posting a prepared prompt links the chat through ChatGPT's current DOM.
