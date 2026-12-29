   1. `src/features/<name>/domain`: types and pure rules, such as what counts as valid input. Test in `test/<name>`.
   2. `data/`: reads and writes on the server, behind an interface. Import `server-only`.
   3. `actions.ts`: server actions that check input and rights, call `data/`, and revalidate the page.
   4. `components/`: a server component that loads and arranges, and small client components that receive data and actions as props. Test the client ones with Testing Library.
   5. `index.ts`: export what pages need. Add the route in `src/app` with its metadata, and check it on a phone-sized screen.
