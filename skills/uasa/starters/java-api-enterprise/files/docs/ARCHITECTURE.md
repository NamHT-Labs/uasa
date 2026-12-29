# Architecture: {{pattern}}

The code is cut by feature first. Inside a feature, the folders are those of a classic enterprise Spring project, and
dependencies go one way. `ArchitectureTest` checks it.

```text
{{package}}
  Application
  common/             what belongs to no feature
    config/  constant/  controller/  exception/  util/
  <module>/
    controller/       endpoints; one service call each
    dto/request/      what comes in
    dto/response/     what goes out
    validator/        rules about input that the business sets
    service/          use cases
    repository/       the interface to the store, and its implementations
    entity/           records with their rules
    mapper/           entity to DTO and back
    constant/         limits and error codes
```

## Who may use whom

| Folder | May use | Must not use |
|---|---|---|
| `controller` | `service`, `dto`, `mapper`, entities only to hand them to a mapper | `repository`, `validator` |
| `service` | `repository`, `entity`, `validator`, `constant` | `controller`, `dto`, `mapper`, HTTP and database types |
| `validator` | `constant`, `common` | every other folder, HTTP |
| `repository` | `entity`, Spring Data, clients | `service`, `controller`, `dto` |
| `entity` | `constant`, `common`, the JDK | Spring, Jackson, JPA |
| `mapper` | `entity`, `dto` | `service`, `repository` |
| another module | `service`, `dto`, `entity` | the rest |
| `common` | libraries | the modules |

## A request, step by step

`POST /tasks` → `CreateTaskRequest` is checked for its shape → `TaskController` → `TaskService.create` → `TaskValidator`
checks the title → the repository saves the `Task` → `TaskMapper` makes the `TaskResponse`.

## Choices you may want to change

- Folders are created when they get a file. Do not add empty ones.
- A JPA entity goes next to the repository implementation and is mapped to the record, so that rules stay plain Java. A team
  that wants one class for both records that decision and relaxes the rule "Entities are plain Java".
- An interface `TaskService` with `TaskServiceImpl` adds nothing while there is one implementation.
