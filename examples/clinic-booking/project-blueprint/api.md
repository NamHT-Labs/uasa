# API: Linden Clinics appointment booking

**Style:** REST, JSON. **Login:** staff use a session cookie (framework default) with CSRF protection; patients have no login — public endpoints are protected instead by an unguessable `booking_reference` plus a phone-or-date-of-birth check, and rate-limited. **Errors:** `{ "error": { "code", "message", "fields" } }`. **Lists:** at most 50 per page.

## Public (patient)

| Call | Who may, for which object | Input and limits | Result | Errors | The same call twice |
|---|---|---|---|---|---|
| `GET /v1/availability` | anyone | `clinic_id`, `doctor_id`, `date`; date must be within the booking window (Assumption: 60 days ahead) | 200, list of free slot starts | `not_found` 404 if clinic/doctor unknown | safe, no side effect |
| `POST /v1/appointments` | anyone, for a new appointment | `clinic_id`, `doctor_id`, `slot_start`, patient `name`/`phone`/`date_of_birth`/`reason_for_visit`, an `idempotency_token` from the client | 201, the appointment with its `booking_reference` | `slot_taken` 409, `validation_failed` 422, `outside_working_hours` 422 | same token returns the same appointment (data.md's case walk), not a second one |
| `POST /v1/appointments/{reference}/open` | the patient, if they also supply `phone` or `date_of_birth` matching the record | `verify` in the body, never in the URL (QR-03) | 200, the appointment | `not_found` 404 (also returned, not 403, when the verify value is wrong — see Error codes) | safe |
| `POST /v1/appointments/{reference}/move` | same as above, and only if `now <= slot_start - cutoff_minutes` | `verify`, new `slot_start`, in the body | 200, the updated appointment | `cutoff_passed` 409, `slot_taken` 409, `not_found` 404 | re-sending the same new `slot_start` after a success is a no-op, same result |
| `POST /v1/appointments/{reference}/cancel` | same as above, same cutoff | `verify` in the body | 200 | `cutoff_passed` 409, `not_found` 404 | cancelling an already-cancelled appointment returns 200, unchanged |

### Example: booking an appointment

```json
POST /v1/appointments
{
  "clinic_id": 2,
  "doctor_id": 14,
  "slot_start": "2026-03-20T09:30:00Z",
  "idempotency_token": "a1b2c3...",
  "patient": {
    "name": "Jane Doe",
    "phone": "+1-555-0100",
    "date_of_birth": "1990-04-02",
    "reason_for_visit": "follow-up"
  }
}

201
{
  "booking_reference": "f93a7c2e9b4d4e1a8c0f1234567890ab",
  "clinic_id": 2,
  "doctor_id": 14,
  "slot_start": "2026-03-20T09:30:00Z",
  "status": "booked"
}
```

## Staff (session-authenticated)

| Call | Who may, for which object | Input and limits | Result | Errors | The same call twice |
|---|---|---|---|---|---|
| `POST /v1/staff/appointments` | front desk, clinic manager, admin — their own clinic only | same fields as the public booking call, no cutoff | 201 | `slot_taken` 409 | same idempotency-token rule as the public call |
| `PATCH /v1/staff/appointments/{id}` | same, own clinic; no cutoff | new `slot_start`, or `status = no_show`/`completed` | 200 | `slot_taken` 409, `forbidden` 403 if the id is outside the caller's clinic | re-sending the same change is a no-op |
| `DELETE /v1/staff/appointments/{id}` | same, own clinic; no cutoff | — | 200 | `forbidden` 403 if outside the caller's clinic | cancelling twice returns 200, unchanged |
| `GET /v1/staff/doctors/me/day` | doctor role, always their own id from the session — the caller can never pass a different `doctor_id` | `date` | 200, that doctor's appointments for the day | — | safe |
| `GET /v1/staff/clinics/me/working-hours` / `PUT ...` | clinic manager, admin — their own clinic | doctor id, weekday patterns, exceptions | 200 | `forbidden` 403 outside own clinic, `validation_failed` 422 | `PUT` replaces the set, safe to repeat |
| `GET /v1/staff/clinics/me/reports/weekly` | clinic manager, admin — their own clinic | `week` | 200, counts of booked/cancelled/no-show | `forbidden` 403 outside own clinic | safe |

## Error codes

| Code | Status | Means | The user sees |
|---|---|---|---|
| `slot_taken` | 409 | someone else booked that slot first | "That time was just taken — please choose another." |
| `cutoff_passed` | 409 | a patient tried to change an appointment inside the cutoff window | "This is too close to your appointment to change online — please call the clinic." |
| `outside_working_hours` | 422 | the requested slot is not inside the doctor's current hours | "That time isn't available." |
| `not_found` | 404 | the reference, clinic or doctor doesn't exist, **or** the verify value didn't match | "We couldn't find that appointment." (deliberately the same message either way, so a guesser cannot tell a real reference from a wrong one) |
| `validation_failed` | 422 | a field is missing, too long, or badly formed | field-by-field messages |
| `forbidden` | 403 | a staff account asked for another clinic's or doctor's data | "You don't have access to that." |
| `unauthenticated` | 401 | no valid staff session | redirect to login |
| `too_many_requests` | 429 | too many attempts for one reference or from one address (security.md) | "Please wait a moment and try again." |

As files: [openapi.yaml](../contracts/openapi.yaml), checked against this page.

## Outside systems

| System | For | When it is slow or down | Sent twice, never arrived | Limits, cost |
|---|---|---|---|---|
| SMS gateway | the day-before reminder (FR-03) | the reminder job retries with backoff; if still failing when the appointment is hours away, it logs and alerts rather than retrying forever | the job checks `reminder_sent_at` before sending and only sets it after the provider accepts the message, so a retried job run does not send a second text; a message the provider accepted but that never reaches the phone is outside our control | provider and budget are Q-03; until approved, sending is switched off and the job only logs what it would have sent |

## Changes

Versioned by URL prefix (`/v1/...`). New, optional fields are added freely; anything that would break an existing caller goes in `/v2/...` instead of changing `/v1/...` underneath it.
