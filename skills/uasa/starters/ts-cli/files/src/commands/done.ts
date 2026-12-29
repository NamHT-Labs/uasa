import { parseArgs } from 'node:util';
import { completeTask } from '../core/tasks.ts';
import { UserError } from '../core/user-error.ts';
import type { Command } from './command.ts';

export const done: Command = {
  usage: 'done <number>',
  summary: 'Mark a task as done',
  async run(args, { store, now, io }) {
    const { positionals } = parseArgs({ args, allowPositionals: true });
    const id = Number(positionals[0]);
    if (positionals.length !== 1 || !Number.isInteger(id)) {
      throw new UserError('Give the number of one task, as shown by "list".');
    }
    await store.save(completeTask(await store.load(), id, now()));
    io.out(`Task ${id} is done.`);
  },
};
