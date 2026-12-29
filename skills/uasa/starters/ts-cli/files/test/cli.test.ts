import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { run } from '../src/cli.ts';
import { JsonFileStore } from '../src/store/json-file-store.ts';

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'cli-'));
});
afterEach(() => rm(folder, { recursive: true }));

async function call(...args: string[]) {
  const out: string[] = [];
  const error: string[] = [];
  const code = await run(args, {
    store: new JsonFileStore(join(folder, 'tasks.json')),
    now: () => new Date('2026-01-02T00:00:00Z'),
    io: { out: (line) => out.push(line), error: (line) => error.push(line) },
  });
  return { code, out: out.join('\n'), error: error.join('\n') };
}

it('adds, completes and lists tasks across runs', async () => {
  expect(await call('add', 'Write', 'tests')).toEqual({ code: 0, out: '[ ] 1  Write tests', error: '' });
  expect((await call('done', '1')).code).toBe(0);
  expect((await call('list')).out).toBe('[x] 1  Write tests');
  expect(JSON.parse((await call('list', '--json')).out)).toHaveLength(1);
  expect(await readdir(folder)).toEqual(['tasks.json']);
});

it('tells failures of the user (1) from wrong use (2)', async () => {
  expect(await call('done', '7')).toMatchObject({ code: 1, out: '', error: 'There is no task 7.' });
  expect((await call('done', 'x')).code).toBe(1);
  expect(await call('list', '--nope')).toMatchObject({ code: 2, out: '' });
  expect((await call('constructor')).code).toBe(2);
});

it('shows the help', async () => {
  expect((await call()).out).toContain('add <title>');
});

it('does not overwrite a damaged file', async () => {
  await writeFile(join(folder, 'tasks.json'), '{');
  expect(await call('add', 'x')).toMatchObject({
    code: 1,
    error: expect.stringContaining('damaged') as string,
  });
});
