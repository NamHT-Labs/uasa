## Rules of the code

- `src/core` decides, the rest does. Core functions take values and return values; they never read files, the clock or the environment.
- A command reads its arguments, loads, calls the core, saves and prints. It writes through `io`, never with `console`.
- Results go to standard output, everything else to standard error, so that the tool works in a pipe.
- Exit codes: 0 worked, 1 failed for a reason the user can fix, 2 wrong use. Expected failures are `UserError` and print one line without a stack.
- Files are written completely or not at all: write next to the target, then rename.
- Relative imports end in `.ts`. No enums and no constructor shortcuts: Node.js runs the source directly.
