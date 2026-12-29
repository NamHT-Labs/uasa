# Folders of a frontend or app

Read on 29 December 2026. Here too there is no single standard: [Next.js](https://nextjs.org/docs/app/getting-started/project-structure) calls itself unopinionated about where files go.

| Source | What it says |
|---|---|
| [Angular](https://angular.dev/style-guide) | organise by feature; **avoid folders named after the type of code**, and file names such as `helpers.ts` or `utils.ts` |
| [bulletproof-react](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md), a widely used community guide | `features/<name>/` with `api`, `components`, `hooks`, `stores`, `types`, `utils` as needed; imports go shared → features → app |
| [Feature-Sliced Design](https://feature-sliced.design/docs/get-started/overview) | layers `app`, `pages`, `widgets`, `features`, `entities`, `shared`; a layer imports only from layers below, slices of one layer not from each other |
| [Android](https://developer.android.com/topic/architecture) | a UI layer and a data layer, an optional domain layer |
| [Flutter](https://docs.flutter.dev/app-architecture/recommendations) | the same two layers; no logic in widgets; repositories are the source of truth |

## Web with React or Next.js

```text
src/
  app/                 routes only
  common/              components/ui, utils, constants
  features/<name>/     index.ts, <name>-board.tsx,
                       components/ hooks/ actions/ services/
                       dto/ mappers/ validators/ types/ constants/
```

This is the tested starter `ts-web-enterprise`; `ts-web` has fewer folders (`domain`, `data`, `components`). The rule that keeps either healthy: pages use a feature only through `index.ts`, features do not use each other's insides, shared code knows no feature, and a component gets its data handed to it.

**Say it honestly:** a folder for each type of code inside a feature is what Angular's guide advises against. It is a fair choice for a team that wants every feature to look the same. In Angular itself, follow Angular.

## Other frontends, not tested

```text
Angular        src/app/<feature>/{<name>.component.ts, <name>.service.ts, <name>.model.ts}   files by feature
Vue, Nuxt      src/features/<name>/{components, composables, services, types}
Flutter        lib/ui/<feature>/{views, view_models}  lib/data/{repositories, services}  lib/domain/
Android        feature/<name>/  core/<name>/  as modules of the build; inside: ui, data, domain
React Native   as the web layout, without server actions
```

## Traps

- Folders do not stop an import. Add a lint rule for the direction before the second feature.
- A barrel file (`index.ts`) that exports everything hides what a feature offers and can slow some bundlers. Export only what pages need.
- State that two features share belongs to neither: move it down into shared code, or let the page hand it over.
