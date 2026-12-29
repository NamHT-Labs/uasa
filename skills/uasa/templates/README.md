# Templates

Copy the ones the size needs, replace every `{{...}}`, and delete headings that have nothing to say here. Text in *italics* explains and does not stay in the result.

| Template | Becomes | Size |
|---|---|---|
| [status.yaml](status.yaml) | `<output>/status.yaml` | all |
| [traceability.yaml](traceability.yaml) | `<output>/traceability.yaml` | all |
| [fast-lane.md](fast-lane.md) | `<output>/blueprint.md` | small, and the fast lane |
| [requirements.md](requirements.md) | `requirements.md` | standard, full |
| [domain.md](domain.md) | `domain.md` | standard, full |
| [architecture.md](architecture.md) | `architecture.md` | standard, full |
| [adr.md](adr.md) | `decisions/0001-short-title.md` | all, when something is expensive to reverse |
| [data.md](data.md) | `data.md` | standard, full |
| [api.md](api.md) | `api.md` | standard, full |
| [security.md](security.md) | `security.md` | standard, full |
| [testing.md](testing.md) | `testing.md` | standard, full |
| [plan.md](plan.md) | `plan.md` | standard, full |
| [blueprint-readme.md](blueprint-readme.md) | `README.md` | standard, full |
| [integrations.md](integrations.md), [operations.md](operations.md) | the same | full, or when that part is large |
| [system-map.md](system-map.md) | `docs/system-map.md` | an existing system |
| [review-report.md](review-report.md) | `reports/2026-01-31-security.md` | phase 8 |
| [change-note.md](change-note.md) | text for the pull request | a finished change |
| [incident.md](incident.md) | `reports/2026-01-31-incident.md` | after an outage |
| [slo.md](slo.md) | `docs/slo.md` | objectives of a service |
| [uasa.yaml](uasa.yaml) | `uasa.yaml` in the project | only to change defaults |
