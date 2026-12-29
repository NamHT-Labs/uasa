# Example: appointment booking for clinics

A realistic brief with contradictions, a fashionable wish, and gaps, and the blueprint that came out of it.

| Read | To see |
|---|---|
| [brief.md](brief.md) | what the client wrote |
| [project-blueprint/README.md](project-blueprint/README.md) | the page for the person who decides |
| [project-blueprint/data.md](project-blueprint/data.md) | the case walk for "never two patients at the same time" |
| [project-blueprint/decisions/](project-blueprint/decisions/0001-modular-monolith-not-microservices.md) | how a wish for microservices is judged fairly and left to its owner |
| [diagrams/](diagrams/architecture.svg) | one of each type, with its description: [architecture](diagrams/architecture.json), [workflow](diagrams/booking-workflow.json), [data flow](diagrams/personal-data.json), [sequence](diagrams/same-time.json), [states](diagrams/appointment-states.json), [tables](diagrams/data.json), [timeline](diagrams/plan.json) |
| [contracts/](contracts/openapi.yaml) | the design as OpenAPI, as a [migration](contracts/migrations/0001_create_booking.up.sql), and [every critical case](contracts/case-walk.output.txt) executed on a real MySQL |
| [project-blueprint/reports/2026-12-29-blueprint.md](project-blueprint/reports/2026-12-29-blueprint.md) | what a second pair of eyes still found |

Linden Clinics does not exist.

**How it was made:** Claude Sonnet wrote it with UASA in one run, without help. Another agent then reviewed it against the brief, and the faults in the report were corrected. The first version contained a serious one, and two requirements that hinder each other had been overlooked. That is why the review is a step of its own. Turning the design into contracts then showed three more gaps.
