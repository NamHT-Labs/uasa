import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chmod, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

it.each(['{', '[null]', '[{"foo":1}]'])('does not overwrite a damaged file: %s', async (content) => {
  const file = join(folder, 'tasks.json');
  await writeFile(file, content);
  const damaged = { code: 1, out: '', error: expect.stringContaining('damaged') as string };
  expect(await call('add', 'x')).toMatchObject(damaged);
  expect(await call('list')).toMatchObject(damaged);
  expect(await readFile(file, 'utf8')).toBe(content);
});

// Windows has no permission bits of this kind.
it.skipIf(process.platform === 'win32')('keeps the permissions of the file', async () => {
  const file = join(folder, 'tasks.json');
  await call('add', 'a');
  await chmod(file, 0o600);
  await call('add', 'b');
  expect((await stat(file)).mode & 0o777).toBe(0o600);
});

it('stops quietly when the reader of a pipe goes away, as with `list | head -1`', async () => {
  const file = join(folder, 'tasks.json');
  const task = { title: 'x'.repeat(100), createdAt: '2026-01-02T00:00:00.000Z', completedAt: null };
  await writeFile(file, JSON.stringify(Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, ...task }))));

  const main = fileURLToPath(new URL('../src/main.ts', import.meta.url));
  const child = spawn(process.execPath, [main, 'list'], { env: { ...process.env, TASKS_FILE: file } });
  let error = '';
  child.stderr.on('data', (chunk: Buffer) => (error += chunk.toString()));
  child.stdout.once('data', () => child.stdout.destroy());
  const [code] = (await once(child, 'close')) as [number];

  expect({ code, error }).toEqual({ code: 0, error: '' });
});
