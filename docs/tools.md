# Tools

Nine programs for Node.js 22 or later. They need no packages and no network. What each reads and writes: [SECURITY.md](../SECURITY.md). The agent runs them for you; this page is for the command line and CI. `<uasa>` is the folder of the skill, for example `~/.agents/skills/uasa` or `skills/uasa` in this repository.

## check-blueprint.mjs

```sh
node <uasa>/tools/check-blueprint.mjs [project folder] [--code]
```

| It reports | Example |
|---|---|
| an invented quote | `FR-07 quotes words that are not in brief.md` |
| a requirement that leads nowhere | `FR-10 (must) has no test` |
| a component, task, test, record or link that does not exist | `FR-02 names T-07, which is not in the plan` |
| a case the design does not survive | `data.md:132 the design does not hold: ...` |
| a yes with a condition (warning) | `holds only under a condition: ... (yes, assuming ...)` |
| a rule that uses a column no table has (warning) | `data.md uses clinic.cutoff_minutes, but the table clinics has no such column` |
| code without approval | `The phase is implementation, but gate G3 is "waiting"` |
| missing parts of a record, placeholders, wrong settings | `decisions/0002-login.md has no part "Options"` |

With `--code` also:

| It reports | Example |
|---|---|
| a finished requirement nobody tests | `FR-04 counts as finished, but no test file names AT-05` |
| a module nobody asked for | `src/modules/billing is in the code, but no component of the blueprint is there` |
| an unknown identifier in the code | `book.ts names FR-77, which is not in the blueprint` |
| a table, column or allowed value that nobody designed | `clinics.time_zone is in the schema, but not in data.md` |
| a call or error code that nobody designed | `The error code too_many_requests is in openapi.yaml, but not in api.md` |

What is in the design and not in the code is a warning: it may not be built yet. For the last two rows it reads

- **tables** from the `.sql` files of the project, in the order of their names, with everything that `ALTER TABLE` changed later; ways back (`*.down.sql`, `-- +goose Down`) do not count. Schemas written in another language, as in Rails or Alembic, are not read: it says so. `id`, `created_at` and `updated_at` need no mention;
- **calls** from files such as `openapi.yaml` or `openapi.json`, with the codes that the schema of the error lists. It does not read routes from code: export the contract first. Addresses for operators (`/health`, `/metrics`) need no mention.

Exit code 0: nothing to fix, warnings are possible. 1: something to fix. 2: wrong use. It cannot read quotes in PDF and DOCX and says so. It proves that the parts fit together, not that the design is good.

## scaffold.mjs

```sh
node <uasa>/tools/scaffold.mjs list [--type api] [--language python] [--json]
node <uasa>/tools/scaffold.mjs show py-api
node <uasa>/tools/scaffold.mjs new py-api ./warehouse-api --description "Stock in and out"
node <uasa>/tools/scaffold.mjs verify py-api
```

| Option of `new` | Effect |
|---|---|
| `--name` | lower case with hyphens, at most 40 characters; default: the name of the folder |
| `--description` | one sentence, for the README and the package file |
| `--set key=value` | options of the starter: `group` (Java), `module` (Go), `database` (Rails) |
| `--dry-run` | only list the files |
| `--no-git` | do not start a repository |
| `--blueprint <folder>` | use the decisions of this blueprint; found by itself in `project-blueprint/` |

`new` never overwrites: if one file is in the way, nothing is written. `verify` creates a project in a temporary folder, installs, checks and builds it, then breaks each architecture rule on purpose and demands that the check notices.

## diagram.mjs

```sh
node <uasa>/tools/diagram.mjs docs/diagrams/booking.json                 # writes booking.svg and booking.html
node <uasa>/tools/diagram.mjs docs/diagrams/booking.json --out booking.svg
node <uasa>/tools/diagram.mjs --kinds                                    # names of icons and line styles
```

Types: `architecture`, `workflow`, `dataflow`, `states`, `erd`, `sequence`, `timeline`. How to write a description: [diagrams.md](../skills/uasa/workflows/diagrams.md); one of each to copy: [examples](../examples/clinic-booking/README.md). Exit code 1: the description has to be corrected, with a sentence for each problem. 3: drawn, but something overlaps.

In the page: drag to move, wheel to zoom, click a box to see only its lines, `Esc` to end, `0` to fit.

## hotspots.mjs

```sh
node <uasa>/tools/hotspots.mjs [project folder] [--since "12 months ago"] [--limit 12] [--json]
```

Files that change often and are complicated, and files in different folders that are always changed together. The number for complexity counts branches and how deeply they are nested; it is rough and works for any language. "A test by name" only looks whether a test file has a similar name.

## change-risk.mjs

```sh
node <uasa>/tools/change-risk.mjs [project folder] [--base main] [--json]
```

Where should a reviewer look first? It compares with the main branch, including what is not committed yet, and ranks the files:

```text
Read first
  1. `src/bookings/cancel.ts` (+1 -2)
       line 2: a check was here and is gone
  2. `test/cancel.test.ts` (+0 -1)
       1 tests fewer than before
```

Signs are: rights, stored data, money and pipelines by the name of the file; removed checks and locks; fewer tests or assertions; checks that are switched off; queries put together from pieces; errors that disappear; something that looks like a secret; new addresses outside. Files written by tools are listed apart, and content that it could not examine is named. Uncommitted changes inside a submodule are not looked at. It knows no meaning: most signs turn out to be fine, and a quiet file can hold the fault.

## delivery-check.mjs

```sh
node <uasa>/tools/delivery-check.mjs [project folder] [--json]
```

What can be counted about the way to production: rights and unfixed actions in GitHub workflows, outside text in scripts; base images, root users and secrets in container files; readiness, resources and image versions in Kubernetes manifests; dependencies that nothing watches; Terraform state and `.env` files that would be committed. `fix` is what official guides say never to do, `look` is for a person to decide; exit code 1 if there is a `fix`. It reads lines, not meaning, and sees nothing of cloud permissions or branch rules.

## migration-check.mjs

```sh
node <uasa>/tools/migration-check.mjs [project folder] [--since main] [--dialect postgres|mysql] [--json]
```

Statements in `.sql` migrations that lock a busy table, lose data, or break the version that still runs: indexes built under a lock, constraints checked at once, new types, dropped and renamed columns, updates of every row, and no lock timeout. Tables made in the same file are left alone. It reads statements, not your data: on a small table a warning may not matter. `--since` reads only the new files, which is what a review needs. Migrations written in Ruby, Python or TypeScript are not read.

## slo.mjs

```sh
node <uasa>/tools/slo.mjs 99.9 [--days 30] [--per-hour 500] [--json]
```

The error budget of an objective and the limits for its alerts, with the windows of the Site Reliability Workbook. With the traffic per hour it says where an alert would fire on a handful of failures.

## radar.mjs

```sh
node <uasa>/tools/radar.mjs [project folder] [--write docs/radar.md] [--facts] [--json]
```

Proposes what is worth doing next. `--facts` shows what it saw, and where; check that first when a proposal surprises you. The proposals with their reasons and sources are in [signals.json](../skills/uasa/radar/signals.json). After 90 days without a new look at a source it says so.

## In CI

For a project with a blueprint, copy the checker into it, a single file, for example to `tools/`, and add a step:

```yaml
- run: node tools/check-blueprint.mjs . --code
```

Begin with this once it is green. A check that is always red is ignored after a week.
