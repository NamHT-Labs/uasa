# Architecture: {{pattern}}

The code is cut by feature. Next.js decides what a route is; a feature decides everything about its subject: what is valid,
where data comes from, how it changes, and how it looks. Data is loaded on the server, so the browser gets little JavaScript and no keys.

```text
src/
  app/                   routes, layout, metadata, loading and error states
  features/<name>/
    index.ts             the only file pages and other features may import
    <name>-board.tsx     server component: loads data, hands it to the components with the actions
    actions.ts           server actions: check input and rights, change data, revalidate
    domain/              types and pure rules; may run in the browser too
    data/                where data comes from, behind an interface; server only
    components/          interface parts; data and actions arrive as props
  shared/ui/             buttons, fields, dialogs: look and behaviour, no subject
test/<name>/             tests of that feature
```

## Who may import whom

| Part | May import | Must not import |
|---|---|---|
| `domain` | nothing | React, Next.js, every other part |
| `data` | `domain`, `shared` | React, `components`, `actions.ts` |
| `components` | `domain`, `shared` | `data`, `actions.ts` |
| `actions.ts`, `*-board.tsx` | everything of the feature | |
| `app`, other features | the `index.ts` of a feature | anything deeper |
| `shared` | libraries | features, `app` |

`eslint.config.mjs` enforces this table. Change both together, with a decision record.
`server-only` makes the build fail when `data` would reach the browser.

## A change, step by step

The user submits `TaskForm` → `createTask` in `actions.ts` checks the title with `parseTitle` → `taskSource.create` saves
→ `revalidatePath` → `TaskBoard` loads the list again on the server. A problem comes back as form state and appears next to the field.

## Where does it go?

| You have | It belongs in |
|---|---|
| "A title has at most 200 characters" | `domain`, used by the action |
| Reading a database or an API | `data` |
| A click, a form, local state | a small client component in `components` |
| A page title, a redirect, a loading state | `app` |
| A button used by two features | `shared/ui` |
| A colour or a size | the theme in `app/globals.css` |

## Tests

| What | Test | Uses |
|---|---|---|
| `domain` | every rule and its limits | nothing |
| client components | what the user sees and does | Testing Library, a fake action |
| server components, actions | the running page | a browser test, for example Playwright, once there is a flow worth protecting |

## Leave out what you do not need

A feature that only shows something needs `components` and an `index.ts`. Add `domain` and `data` when they get something to do.
