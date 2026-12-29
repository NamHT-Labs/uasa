import { parseArgs } from 'node:util';
import { addTask, formatTask } from '../core/tasks.ts';
import type { Command } from './command.ts';

export const add: Command = {
  usage: 'add <title>',
  summary: 'Add a task',
  async run(args, { store, now, io }) {
    const { positionals } = parseArgs({ args, allowPositionals: true });
    const tasks = addTask(await store.load(), positionals.join(' '), now());
    await store.save(tasks);
    io.out(tasks.slice(-1).map(formatTask).join('\n'));
  },
};
