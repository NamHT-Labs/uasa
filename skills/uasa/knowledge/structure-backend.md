# Folders of a backend

What the official documents say, read on 29 December 2026, and what follows from it. **There is no single standard of the large companies.** The documents agree on less than people think:

- cut the code by **feature** first, so that what changes together lies together;
- let imports go **one way**, towards the rules;
- have a **tool** check both, because a folder stops nobody.

Folders such as `dto`, `entity` or `util` are agreements of teams. No language or framework read here demands them.

| Source | What it says |
|---|---|
| [Spring Boot](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html) | no required layout; the example has a package per domain. [Spring Modulith](https://docs.spring.io/spring-modulith/reference/fundamentals.html) checks that other modules use only a module's top package |
| [Go](https://go.dev/doc/modules/layout), [package names](https://go.dev/blog/package-names) | `cmd/` and `internal/`; packages named `util` or `common` grow without end and say nothing |
| [.NET](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures) | application core, infrastructure, user interface as separate projects; dependencies point inwards |
| [Laravel](https://laravel.com/docs/12.x/structure) | almost no restriction on where a class lies |

## Two ways inside a feature

| | By layer of the design | Classic enterprise folders |
|---|---|---|
| Looks like | `domain`, `application`, `infrastructure`, `web` | `controller`, `service`, `repository`, `entity`, `dto`, `mapper`, `validator`, `constant` |
| Good | the rules stay free of everything; few files | familiar at once; each kind of thing has a place |
| Price | people look for "the DTO folder" | more files and mapping; rules tend to leak into services |
| Choose it when | the rules are the hard part | the team expects these folders, or has a rule that names them |

Tested starters exist for both: `java-api` or `java-api-enterprise`, `ts-api` or `ts-api-enterprise`, `py-api` or `py-api-enterprise`. The rule of the team comes before this table. In an existing project, its own habit comes before both.

## Where each thing goes

| Thing | Java | TypeScript | Python | Go | Rails |
|---|---|---|---|---|---|
| Endpoint | `controller/` | `controllers/` | `controllers/` | `httpapi/` | `app/controllers` |
| Request, response | `dto/request`, `dto/response` | `dto/` | `dto/` | types in `httpapi/` | `app/serializers` |
| Use case | `service/` | `services/` | `services/` | `service.go` in the feature | `app/services` |
| Store | `repository/` | `repositories/` | `repositories/` | `memory/`, `postgres/` | Active Record |
| Entity | `entity/` | `entities/` | `entities/` | `<feature>.go` | `app/models` |
| Input rule | `validator/` | `validators/` | `validators/` | with the type | model validations |
| Constant | `constant/` | `constants/` | `constants.py` | next to its use | next to its use |
| Shared | `common/` | `common/` | `common/` | `internal/platform/`, named by what it does | `lib/` |

Go has no `dto` or `util` packages in `go-api` on purpose, and Rails is organised by its own conventions. A team that wants the classic folders there as well is asking for something unusual in that language: say so once, then do as they decide.

## Stacks without a starter

Not tested. Check the current documentation, and add a check of the import rules before the second feature.

```text
NestJS            src/<feature>/{<feature>.module.ts, controllers, services, repositories, entities, dto}   src/common/
ASP.NET Core      Api/  Application/<Feature>/{Dtos,Services,Validators}  Domain/  Infrastructure/
Laravel           app/Http/{Controllers,Requests,Resources}  app/Models  app/Services  app/Repositories
```

## Traps

- An empty folder is not kept by Git and teaches nothing. Create a folder with its first file.
- `util` without an owner becomes the drawer of everything. Allow only what has no business in it.
- One interface with one `Impl` for each service is a habit, not a requirement.
- Entities that are also the database rows save mapping and tie the rules to the database. Decide, and record it.
