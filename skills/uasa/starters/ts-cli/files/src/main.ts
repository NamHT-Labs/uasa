#!/usr/bin/env node
import { homedir } from 'node:os';
import { join } from 'node:path';
import { run } from './cli.ts';
import { JsonFileStore } from './store/json-file-store.ts';

const file = process.env.TASKS_FILE ?? join(homedir(), '.{{name}}.json');

// `list | head -1` closes the pipe before everything is written. That is no failure.
process.stdout.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code !== 'EPIPE') throw error;
  process.exit();
});

process.exitCode = await run(process.argv.slice(2), {
  store: new JsonFileStore(file),
  now: () => new Date(),
  io: {
    out: (line) => process.stdout.write(`${line}\n`),
    error: (line) => process.stderr.write(`${line}\n`),
  },
});
