# APIs

## Which kind?

| Kind | Fits | Price |
|---|---|---|
| **HTTP with resources (REST)** | the default: public, simple, understood everywhere | several calls for complicated screens |
| **RPC** (gRPC and similar) | services among themselves, strict types, streams | tools in the browser; harder to look at |
| **GraphQL** | many different clients that each need other fields | limits on cost, caching and access per field are your job |
| **Messages** | the sender must not wait | no answer; order; duplicates |
| **Webhooks** | telling others about events | signatures, repeats, receivers that are down |
| **Files** | large amounts at night, old systems | late; half files; formats |

## Conventions that save discussions

- **Names:** nouns in the plural, `/clinics/{id}/doctors`. Actions that are no simple change get a verb: `POST /appointments/{id}/cancel`.
- **Status:** 200, 201, 202 (accepted, not finished), 204; 400 malformed, 401 not logged in, 403 not allowed, 404 not there (also instead of 403, if its existence is a secret), 409 conflict with the present state, 422 understood but against a rule, 429 too many, 5xx our fault.
- **Errors:** one form everywhere: a stable `code` for programs, a `message` for people, the affected fields, an identifier for support. Never a stack trace or SQL. `application/problem+json` is a good standard form.
- **Lists:** always limited, with a maximum. Cursors for data that changes, page numbers for small stable lists. State the order.
- **Filters:** a fixed list of allowed fields, not a query language by accident.
- **Dates:** ISO 8601 with offset. **Amounts:** with currency. **Unknown fields:** ignored by readers.

## Repeated calls

Networks repeat. For everything that creates or costs something, accept an **idempotency key** from the caller, store it with the result in the same transaction, and answer a repeat with the first result. `PUT` and `DELETE` are repeatable by design.

## Changes and versions

Adding is allowed: optional fields, new endpoints, new values only if readers were told to expect unknown ones. Not allowed: removing, renaming, making required, changing a meaning. If it must be: a new version next to the old one, an end date, and a look at who still calls the old. One version number in the path is enough for most.

## Access

- *Who are you* and *may you do this to this object* are two checks. The second one is forgotten most often: `GET /appointments/123` by the wrong doctor.
- People: a session, or OpenID Connect with an existing provider. Programs: keys that can be limited, exchanged and withdrawn; OAuth client credentials between organisations.
- Limits per caller, stricter for login, codes and everything that sends messages or costs money.

## Contract first

Write the contract, let both sides agree, generate or check against it. Test the real answers against the contract in the build; otherwise it is a wish. Outside systems get an adapter, and a test that runs now and then against the real thing.

## Retiring and reporting

Announce with the headers `Deprecation` ([RFC 9745](https://www.rfc-editor.org/rfc/rfc9745.html)) and `Sunset` ([RFC 8594](https://www.rfc-editor.org/rfc/rfc8594.html)), then watch who still calls. A common form for errors exists, `application/problem+json` ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)); where an API already has its own, keep one.
