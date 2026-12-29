# Configuration

Nothing here is necessary. UASA works without any file, with the defaults in the first table.

## uasa.yaml

In the root of your project. [Schema](../skills/uasa/schemas/uasa.schema.json)

| Key | Values | Default | Effect |
|---|---|---|---|
| `version` | `1` | | required |
| `profile` | `universal`, `enterprise`, or your own | `universal` | what the agent asks about and starts with |
| `overlays` | `web`, `mobile`, `backend`, `ai` | none | adds what is special about that kind of software |
| `policy` | `strict`, `balanced`, `autonomous` | `balanced` | where the agent stops, see [gates](workflow.md#gates) |
| `output` | a folder inside the project | `project-blueprint` | where the documents go |
| `language` | such as `en`, `vi` | the language you write in | language of the documents |

A profile is advice. If it contradicts your requirements, the requirements win.

## Own profiles

Copy [enterprise.yaml](../skills/uasa/profiles/enterprise.yaml), give it another `name`, and write down what always holds in your organisation: hosting, login, languages, who approves what. Put it into `skills/uasa/profiles/` of your copy, and name it in `uasa.yaml`. [Schema](../skills/uasa/schemas/profile.schema.json)

## status.yaml

Written by the agent, readable for you. Any agent can continue from it, also another one next week. [Template](../skills/uasa/templates/status.yaml)

```yaml
version: 1
size: standard
profile: universal
policy: balanced
phase: planning
sources:
  - { file: brief.md, read: full }
  - { file: contract.pdf, read: partly, note: "pages 40 to 52 are scans" }
gates:
  G3: { state: approved, by: "Hanna", date: "2026-01-31", note: "without text messages at first" }
```

A gate is `pending`, `waiting`, `approved`, `rejected`, `waived` or `not-required`. `approved`, `rejected` and `waived` need a name and a date, `waived` also the words of the person. If the phase is `implementation` while G3 is neither approved nor waived, the checker reports an error.

## traceability.yaml

Links each requirement to its evidence, components, decisions, tasks and tests. [Rules](../skills/uasa/governance/traceability.md), [template](../skills/uasa/templates/traceability.yaml)

```yaml
requirements:
  - id: FR-02
    title: "A doctor never has two patients at the same time"
    kind: functional
    priority: must
    label: confirmed
    source: { file: brief.md, quote: "A doctor can never have two patients at the same time." }
    components: [Booking]
    tasks: [T-05]
    tests: [AT-01, AT-02]
places:                       # as soon as there is code
  Booking: src/modules/booking
```

| Label | Needs |
|---|---|
| `confirmed` | `source` with file and exact quote; `...` may leave something out |
| `inferred` | `follows_from` |
| `assumption` | `if_wrong` |
| `open` | `questions` |

Name the identifiers in your tests (`"AT-01 refuses the second booking"`), and `--code` finds what was promised and never tested.
