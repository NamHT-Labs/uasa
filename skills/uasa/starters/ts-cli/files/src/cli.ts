import { add } from './commands/add.ts';
import type { Command, Context } from './commands/command.ts';
import { done } from './commands/done.ts';
import { list } from './commands/list.ts';
import { UserError } from './core/user-error.ts';

const commands: Record<string, Command> = { add, done, list };

function help(): string {
  const lines = Object.values(commands).map(({ usage, summary }) => `  ${usage.padEnd(20)} ${summary}`);
  return ['Usage: {{name}} <command>', '', ...lines].join('\n');
}

/** parseArgs of Node.js reports wrong options with these codes. */
const isWrongUse = (error: unknown): error is Error =>
  error instanceof Error && 'code' in error && String(error.code).startsWith('ERR_PARSE_ARGS');

/** Runs one command and returns the exit code. */
export async function run(args: string[], context: Context): Promise<number> {
  const [name, ...rest] = args;
  if (name === undefined || name === '--help' || name === '-h') {
    context.io.out(help());
    return 0;
  }
  const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (!command) {
    context.io.error(`Unknown command "${name}".\n\n${help()}`);
    return 2;
  }
  try {
    await command.run(rest, context);
    return 0;
  } catch (error) {
    if (isWrongUse(error)) {
      context.io.error(`${error.message}\nUsage: {{name}} ${command.usage}`);
      return 2;
    }
    if (error instanceof UserError) {
      context.io.error(error.message);
      return 1;
    }
    throw error;
  }
}
