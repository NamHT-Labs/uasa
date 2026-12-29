# Profiles

A profile says what to look at and what is usually enough. It never decides: the requirements do. Choose one base profile and any overlays. If a line contradicts the sources, the sources win.

| Profile | Kind | For |
|---|---|---|
| [universal](universal.yaml) | base, default | first versions, web, mobile, backend, SaaS, ordinary applications |
| [enterprise](enterprise.yaml) | base | complex business, several teams, strict rules, high cost of failure |
| [web](web.yaml), [mobile](mobile.yaml), [backend](backend.yaml), [ai](ai.yaml) | overlay | what is special about that kind of software |

The form is described in [schemas/profile.schema.json](../schemas/profile.schema.json). An organisation can add its own file, for example with its hosting, its login provider and its rules.
