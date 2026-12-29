# API: {{project}}

**Style:** {{...}}. **Login:** {{...}}. **Errors:** `{ "error": { "code", "message", "fields" } }`. **Lists:** at most {{...}}.

## {{Area}}

| Call | Who may, for which object | Input and limits | Result | Errors | The same call twice |
|---|---|---|---|---|---|
| `POST /{{...}}` | {{...}} | {{...}} | 201 {{...}} | `{{slot_taken}}` 409 | {{...}} |

### Example: {{the most important call}}

```json
{{request and answer}}
```

## Error codes

| Code | Status | Means | The user sees |
|---|---|---|---|
| {{...}} | {{...}} | {{...}} | {{...}} |

## Outside systems

| System | For | When it is slow or down | Sent twice, never arrived | Limits, cost |
|---|---|---|---|---|
| {{...}} | {{...}} | {{timeout, and what the user sees}} | {{...}} | {{...}} |

## Changes

{{How the API changes without breaking its callers.}}
