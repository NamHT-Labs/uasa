## Rules of the code

- A feature is a folder in `src/features`. Pages and other features import only its `index.ts`.
- Server components by default. `'use client'` goes on the smallest component that needs state or events.
- Data is read on the server by a service, mapped from its DTO to the type the screen uses, and handed to components as props.
- Changes go through server actions. An action is a public endpoint: it checks its input and the user's rights every time.
- `common` holds what has no business in it. `utils` is not a place for code that belongs to one feature.
- `src/app` holds routes, metadata, loading and error states. It holds no rules.
- Every control has a label, works with the keyboard, and shows its error next to it.
