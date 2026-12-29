# Starters

A starter is a tested project skeleton for one type of software and one language: a small example through all layers, tests, automatic checks of the module borders, documentation, CI, and skills, roles and hooks for the agents that will work in it.

| Starter | Type, language | Pattern | Borders are checked by |
|---|---|---|---|
| `java-api-enterprise`, `ts-api-enterprise`, `py-api-enterprise` | the same kinds of API with classic folders: controller, service, repository, entity, DTO, mapper, validator, constant | feature modules, layer folders | ArchUnit, ESLint, import-linter |
| `ts-web-enterprise` | web, TypeScript (Next.js) with components, hooks, services, DTOs, mappers, validators, types | feature folders, layer folders | ESLint |
| `ts-api` | API, TypeScript (Fastify, Zod) | feature modules, ports and adapters | ESLint |
| `ts-web` | web, TypeScript (Next.js, React) | feature folders, data loaded on the server | ESLint |
| `ts-fullstack` | API, web and contracts, TypeScript | contract-first monorepo, composed of the two above | ESLint |
| `ts-cli` | command line, TypeScript | functional core, imperative shell | ESLint |
| `py-api` | API, Python (FastAPI) | feature modules, ports and adapters | import-linter |
| `java-api` | API, Java (Spring Boot) | feature modules, ports and adapters | ArchUnit |
| `rails-api` | API, Ruby (Rails) | Rails conventions with service objects | a test that reads the code |
| `go-api` | API, Go (standard library) | feature packages, interfaces at the consumer | `go test` |
| `ts-mcp` | tools for assistants, TypeScript (Model Context Protocol) | feature modules, tools at the edge, the user from the token | ESLint |
| `ts-assistant` | answers from documents with a language model, TypeScript (Anthropic SDK, Fastify) | feature modules, the model behind a port, evals | ESLint |

How they are used: [workflows/scaffolding.md](../workflows/scaffolding.md). This page is for writing one.

## Parts

```text
starters/<id>/
  starter.json            description, commands, hooks, and files that break the rules on purpose
  partials/rules.md       "Rules of the code" in the AGENTS.md of the project
  partials/add-module.md  the steps of its skill /add-module
  files/                  the project
```

Folders that begin with `_` are shared: `_shared` by all, `_hexagonal` adds the skill `/add-adapter`.

| Token | For the name `my-shop` |
|---|---|
| `{{name}}` `{{nameSnake}}` `{{nameFlat}}` `{{namePascal}}` `{{nameTitle}}` | `my-shop` `my_shop` `myshop` `MyShop` `My Shop` |
| `{{packageName}}` | the name, or `@my-shop/api` in a composed starter |
| `{{description}}` `{{date}}` `{{pattern}}` `{{stack}}` `{{cmd.check}}` | from the call and `starter.json` |
| `{{decisions}}` | `docs/decisions`, or the folder of the blueprint |
| `{{> rules}}` | a partial, alone on its line |

- In file names, `__nameSnake__` is a token; a value with dots becomes folders (Java packages). `dot_gitignore` becomes `.gitignore`.
- `SKILL.md`, `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` are written as `SKILL.tmpl.md` and so on. Some agents search folders for these names and would take a template for the real thing.
- `${{ ... }}` of GitHub Actions stays as it is. An unknown token is an error.
- Never put `{{description}}` into code: it can be long or contain an apostrophe.

| Field of `starter.json` | Meaning |
|---|---|
| `title` `type` `language` `stack` `pattern` | shown when choosing |
| `whenToUse` `whenNotToUse` | the reason to choose it, and the reason to advise against it |
| `requires` | programs that must be installed |
| `bases` `compose` | shared folders; other starters to put together, with `into`, `exclude`, `tokens`, `merge` |
| `options` `derived` | values for `--set`; tokens made from other tokens |
| `generator` | the official command that runs first, such as `rails new` |
| `commands` | `setup` `dev` `test` `arch` `check`, and `build` if there is one |
| `source` | which files the hooks look at |
| `hooks` | `ready` (installed?), `onEdit` (fast; `{file}` is the file, passed as an argument, so do not put quotes around it), `onStop` (default: `check`) |
| `protected` | files nobody edits by hand: `pattern`, `reason`, `onlyCommitted` |
| `probes` | files that break one rule each: `path`, `content`, `expect` (words in the error message) |

## Adding one

1. Work in the repository of UASA, not in an installed copy: an update replaces that.
2. Read the closest starter completely.
3. Choose the pattern by the customs of that ecosystem, not by the other starters. What would an experienced developer there expect? Say it with the reason, and get a yes first.
4. Look up current versions in the package registry.
5. Build a real project first, with the `tasks` example: list, create, complete; a title of 1 to 200 characters; completing twice is refused; the same error codes as elsewhere. Formatter, linter, types and tests are green.
6. Check the borders with a tool of that ecosystem, and write a probe for every line of "who may import whom". A document must not promise what no machine checks.
7. Turn it into a starter, and prove it:

```sh
npm test
node tools/scaffold.mjs verify <id>
node tools/scaffold.mjs verify <id> --name an-extremely-long-project-name-for-tests
```

`verify` creates the project in a temporary folder, installs, checks and builds it, then adds each probe and demands that the check fails *and names the rule*. The long name shows lines that would break the formatter. Without the toolchain on your machine, use a container, or say that the starter is unverified; then it is not finished.

8. Add it to the table above, and remove the stack from [stack-selection.md](../knowledge/stack-selection.md).
