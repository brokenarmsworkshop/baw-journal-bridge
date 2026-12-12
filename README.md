<h1><img src="docs/assets/sparkie-blue.png" width="48" height="48" alt=""> BAW Journal Bridge</h1>

**One journal to coordinate them all.**  
*Un journal pour les coordonner tous.*

An independent Firefox extension by [Broken Arms Workshop](https://github.com/brokenarmsworkshop), designed to connect your ChatGPT project conversations with a shared GitHub journal.

[![Status: experimental](https://img.shields.io/badge/status-experimental-orange)](ROADMAP.md) · [Français](docs/README.fr.md) · [Roadmap](ROADMAP.md) · [Contribute](CONTRIBUTING.md)

## Project status · December 12, 2026

**Available to try.** The 0.6.23 laboratory archive runs as a temporary Firefox add-on. Start with an idea and prepare a prompt to review. Associate a conversation, return to its saved address, and choose separately whether to enable reading. You submit messages yourself. The repository’s default branch carries the older 0.6.11 manifest. [Laboratory archive and checksum](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/delivery/lab-0623-f5e1391/downloads)

**In review.** REC-001 and REC-002 place the idea first, align the dialogue controls and verify reuse of saved addresses in offline Firefox. A follow-up adds Sparkie’s local welcome and help after association. The welcome has been tested offline. End-to-end testing against a live ChatGPT conversation is pending. [Navigation PR](https://github.com/brokenarmsworkshop/baw-journal-bridge/pull/12) · [Sparkie PR](https://github.com/brokenarmsworkshop/baw-journal-bridge/pull/14)

**In the lab.** The project map, bridge frieze, Sparkie facets and interactive Ogg audio are standalone research prototypes. The next extension milestone is to help users record their first reusable result after exploring an idea. [Sparkie lab](https://github.com/brokenarmsworkshop/baw-journal-bridge/tree/lab-sparkie-facettes/lab/sparkie-facettes) · [Issue #11](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues/11)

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

## Prepare your own repository

Start with the [repository setup guide](docs/SETUP-REPOSITORY.md) and [copyable template](templates/repository/). This repository itself demonstrates the structure.

## Try locally

Download and extract the [0.6.23 laboratory ZIP](https://github.com/brokenarmsworkshop/baw-journal-bridge/blob/delivery/lab-0623-f5e1391/downloads/BAW-Journal-Bridge-0.6.23-laboratoire-f5e13910fa02.zip). In Firefox, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, select the extracted `manifest.json`, then open the Bridge sidebar from its toolbar icon. The temporary installation lasts until Firefox restarts.

## Privacy and trust

Local mode stores project profiles, conversation URLs, roles and opt-in flags on your device. It sends no conversation content to an external server. Do not associate conversations containing sensitive personal or confidential material. The observer stops when the exact authorized route changes or authorization is withdrawn. See [Privacy](PRIVACY.md) and [Security](SECURITY.md).

## Open development

Follow the [creation history](docs/DEVELOPMENT-HISTORY.md), [BJB/1 protocol draft](docs/PROTOCOL-BJB1.md), [versioning and naming convention](docs/VERSIONING.md), [test strategy](docs/TESTING.md), and [development process](docs/DEVELOPMENT-PROCESS.md). Failures and limitations are documented as openly as successes. The 0.5.5 notes below document earlier alpha work.

## Community

This is an experimental independent project, not affiliated with OpenAI, GitHub or Mozilla. Feedback and contributions are welcome through [Issues](https://github.com/brokenarmsworkshop/baw-journal-bridge/issues).

**Broken Arms Workshop — building tools for collaborative creation.**

## Early BJB/1 notes · 0.5.5 alpha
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
