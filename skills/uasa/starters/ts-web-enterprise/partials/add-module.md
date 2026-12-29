   1. `src/features/<name>/types`, `constants` and `validators`: what the screen shows and what counts as valid input. Test in `test/<name>`.
   2. `dto`, `mappers` and `services`: what the source sends, the translation, and reads and writes on the server. Import `server-only` in the service.
   3. `actions`: server actions that check input and rights, call the service, and revalidate the page.
   4. `hooks` and `components`: state in hooks, small client components that receive data and actions as props. Test them with Testing Library.
   5. `<name>-board.tsx` loads and arranges; `index.ts` exports what pages need. Add the route in `src/app`. Create only the folders that get a file.
