import { parseArgs } from 'node:util';
import { formatTask } from '../core/tasks.ts';
import type { Command } from './command.ts';

export const list: Command = {
  usage: 'list [--json]',
  summary: 'Show all tasks',
  async run(args, { store, io }) {
    const { values } = parseArgs({ args, options: { json: { type: 'boolean' } } });
    const tasks = await store.load();
    if (values.json) io.out(JSON.stringify(tasks, null, 2));
    else if (tasks.length === 0) io.error('No tasks yet.');
    else io.out(tasks.map(formatTask).join('\n'));
  },
};
