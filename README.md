# BAW Journal Bridge

**One journal to coordinate them all.**  
*Un journal pour les coordonner tous.*

An independent Firefox extension by [Broken Arms Workshop](https://github.com/brokenarmsworkshop), designed to connect your ChatGPT project conversations with a shared GitHub journal.

[![Status: experimental](https://img.shields.io/badge/status-experimental-orange)](ROADMAP.md) · [Français](docs/README.fr.md) · [Roadmap](ROADMAP.md) · [Contribute](CONTRIBUTING.md)

## Sparkie and the bridge that supports your idea

The Bridge aims to make developing an idea playful and welcoming. As the project grows, its bridge takes shape around the idea. Each support represents something that helps the project move forward, such as a clarified decision, a first experiment, or a journal entry that makes the work easy to pick up.

Sparkie welcomes you and offers guidance when invited. The goal is to introduce tools when they can help, and explain what each option offers, what access or data it needs, its limits, and other ways to proceed. You choose which tools to enable and when. Sparkie’s guided experience is experimental. [Sparkie lab](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/lab-sparkie-facettes/lab/sparkie-facettes)

## Why?

When a project spans multiple AI conversations, decisions and handoffs can get lost. Keep a single source of truth in Git, associate each conversation with a role, and move between agents without losing context.

## How it works

```mermaid
flowchart LR
  A[ChatGPT conversation A] --> B[Firefox Bridge]
  B --> C[ChatGPT conversation B]
  B --> D[GitHub project journal]
  C --> D
```

The Bridge prepares a journal-reading prompt for you to review and submit. It does not submit prompts or execute instructions automatically. The ChatGPT GitHub connector, if available and authorized, performs actual repository reads.

## Experimental alpha 0.5.5

- Native docked Firefox sidebar, responsive and theme-aware; click the toolbar icon to open or close it.
- Configurable GitHub project profiles and local conversation-role associations.
- Opt-in native Firefox listener; detects explicit handoff markers in the latest assistant message.
- Click to locate or open the recipient conversation.
- Listener status and manual diagnostic; local timestamped event codes, copy/clear on demand.
- No account, external server or paid AI API required for local mode.

**Not yet published on Firefox Add-ons.** The listener relies on ChatGPT's changing DOM; browser-level validation is pending. No synchronization or account management is implemented yet.

## Prepare your own repository

Start with the [repository setup guide](docs/SETUP-REPOSITORY.md) and [copyable template](templates/repository/). This repository itself demonstrates the structure.

## Try locally

1. Download this repository via **Code → Download ZIP** and extract it.
2. Open Firefox 128+ and navigate to `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on**, then select `extension/manifest.json`.
4. Open an existing ChatGPT conversation. Click the Bridge icon to open the Firefox sidebar. In the Bridge, add a project or select the example, enter an agent code (e.g. A01), and associate the conversation.
5. Explicitly enable the listener if you want automatic monitoring of that conversation. Firefox asks for optional access to chatgpt.com. Temporary installations disappear on browser restart.
6. Ask the assistant to use a standalone line such as **Transmission à A02** or **Handoff to A02** once the journal handoff has been prepared. The Bridge only recognizes a marker, not a verified Git write.

## Privacy and trust

Local mode stores project profiles, conversation URLs, roles and opt-in flags on your device. It sends no conversation content to an external server. Do not associate conversations containing sensitive personal or confidential material. The observer stops when the exact authorized route changes or authorization is withdrawn. See [Privacy](PRIVACY.md) and [Security](SECURITY.md).

## Open development

Follow the [creation history](docs/DEVELOPMENT-HISTORY.md), [BJB/1 protocol draft](docs/PROTOCOL-BJB1.md), [versioning and naming convention](docs/VERSIONING.md), [test strategy](docs/TESTING.md), and [development process](docs/DEVELOPMENT-PROCESS.md). Failures and limitations are documented as openly as successes. The 0.5.5 listener remains unqualified on the real Firefox test environment.

## Community

This is an experimental independent project, not affiliated with OpenAI, GitHub or Mozilla. Feedback and contributions are welcome through [Issues](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues).

**Broken Arms Workshop — building tools for collaborative creation.**

## BJB/1 · 0.5.5 alpha
Create an issued marker, copy the test instruction, submit manually and explicitly scan the associated active chat. Results are unverified proposals, never automatic actions. Real Firefox acceptance pending.
[Protocol / Protocole](docs/PROTOCOL-BJB1.md)

Status dashboard: active associated project/agent, Git (not verified), ChatGPT association and readable local browser storage; separate listener status.

Compact BJB/1 badges: explicitly compact exact issued standalone lines, expand to inspect the full marker, restore original display. Browser acceptance pending.

Automatic BJB/1: separately opt in on the associated chat; detect and compact issued markers, stop to restore. No automatic navigation or Git action.

0.5.5 fixes Firefox user-gesture permission activation. Automatic acceptance pending.

Expanded badges provide click-only navigation to registered same-project recipient and project journal. No Git verification.

## Licenses and credits
[Software license](LICENSE) · [Asset credits and sources](CREDITS.md) · [Visual design](docs/DESIGN.md).

## Related projects and shared learning

The [Broken Arms Workshop portfolio](https://github.com/brokenarmsworkshop) connects the workshop's public projects. [Expertise Locale](https://github.com/brokenarmsworkshop/expertise-locale-public) is a separate experimental R&D case: a local document assistant for forensic psychological assessment. Its public development journal shares milestones, limitations and decisions without exposing private development or judicial data. General lessons from this project inform the Bridge; the Bridge's methods in turn improve project coordination and the creator's skills. The Bridge remains the main place for methodological feedback and contributions. Never share confidential material in Issues or associated conversations.
