   1. `src/core/<subject>.ts`: what the command decides, as pure functions. Test them in `test/<subject>.test.ts`.
   2. `src/commands/<name>.ts`: export a `Command` with `usage`, `summary` and `run`. Parse options with `parseArgs` of `node:util`.
   3. Something new outside the program (a file, an API) gets an interface in `src/commands/command.ts` and a class in its own folder next to `store`; create it in `src/main.ts`.
   4. Register the command in `src/cli.ts`, so that it appears in the help.
   5. Test it through `run()` in `test/cli.test.ts`: output, error output and exit code.
