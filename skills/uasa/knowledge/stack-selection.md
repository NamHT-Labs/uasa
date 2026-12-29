# Choosing type, language and starter

For the architecture itself see [architecture-styles.md](architecture-styles.md). This file is about the first folder.

## First: does it need a structure at all?

One script, a prototype for a week, a page without data: write the smallest thing that works. A pattern pays off when the code will be changed often, by several people or for more than a few months.

## Which pattern, and why

| Situation | Pattern | Why |
|---|---|---|
| API with rules of its own | Feature modules with ports and adapters | rules are tested alone, outside systems can change |
| API that mostly stores and shows records | The framework's own conventions (Rails, Laravel, Django) | the framework already is the architecture |
| Web interface | Feature folders, data loaded on the server | what changes together lies together |
| Command line tool, automation, data processing | Functional core, imperative shell | decisions are pure, input and output are thin |
| Web product with its own API and other clients | Contract-first monorepo | one description of the wire, checked on both sides |
| Tools for assistants such as Claude or ChatGPT (an MCP server) | Feature modules, tools at the edge | the model can be talked into anything, so rights are checked behind the tool |
| A step with a language model | The model behind a port, its reply checked by rules | the model changes monthly, and what it says is input from a stranger |
| Library | Small public surface, everything else private | what is public can never change freely again |
| Phone app | Feature folders with one-way data flow | screens are states, not scripts |

Microservices, event sourcing and similar need a present reason and a record; see [architecture-styles.md](architecture-styles.md).

## Which language, when it is open

1. What the team already runs and can maintain. This outweighs everything below.
2. What the task needs: machine learning or data work → Python. Many connections, small footprint, a single binary → Go. A web interface → TypeScript, and then often the API too. Records, forms and speed of delivery → Rails. A large, long-lived business system or an existing JVM → Java.
3. What the hosting supports.

## No starter for it?

Say plainly that this stack has no tested starter here. Offer, in this order:

1. The closest starter, if the language is really open.
2. A new starter, if more projects of this kind will follow: [starters/README.md](../starters/README.md).
3. This once, the official generator of the ecosystem plus the pattern below. Then add by hand what every starter has: `AGENTS.md` with the commands, `docs/ARCHITECTURE.md` with a table "who may import whom", an automatic check of that table, one example feature through all layers with tests, and CI.

These are starting points from general knowledge, not tested here. Check the current documentation before relying on a name or a version.

| Stack | Start with | Pattern | Check the borders with |
|---|---|---|---|
| PHP without a framework, or Symfony | `composer create-project symfony/skeleton` | as `java-api`: feature modules, ports where rules are | deptrac |
| C# / ASP.NET Core | `dotnet new webapi` | vertical slices; ports and adapters when rules grow | separate projects, NetArchTest or ArchUnitNET |
| PHP / Laravel | `laravel new` | Laravel conventions with action classes | Pest architecture tests |
| Python / Django | `django-admin startproject` | one app per capability, services for multi-step work | import-linter |
| Kotlin / Spring | start.spring.io | as `java-api` | Konsist or ArchUnit |
| Android | Android Studio template | feature modules, one-way data flow, ViewModel | Gradle modules, Konsist |
| iOS | Xcode template | feature packages, observable state | Swift packages: the compiler enforces it |
| Flutter | `flutter create` | feature folders, one state library | separate packages, custom lints |
| React Native | `create-expo-app` | feature folders, as `ts-web` without the server part | ESLint `no-restricted-imports` |
| Vue / Nuxt, SvelteKit | official create command | feature folders, as `ts-web` | ESLint `no-restricted-imports` |
| Rust | `cargo new`, a workspace | a core crate without I/O, adapters as crates | crates: the compiler enforces it |
| Library in TypeScript | `npm init` | one entry point in `exports` | the `exports` field, a test of the packed file |
