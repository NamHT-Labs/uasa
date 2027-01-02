import { expect, it } from 'vitest';
import { z } from 'zod';
import { buildApp, type AppOptions } from '../src/app.ts';
import { FolderLibrary, SearchOnlyModel } from '../src/modules/assistant/index.ts';

const build = (logger: NonNullable<AppOptions['logger']> = false) =>
  buildApp({
    logger,
    users: new Map(),
    library: new FolderLibrary('evals/knowledge'),
    model: new SearchOnlyModel(),
    perDay: { questions: 1, tokens: 1 },
  });

const vendor = () => {
  throw Object.assign(new Error('key sk-secret is not valid'), { statusCode: 401 });
};
const stored = () => z.object({ secretColumn: z.string() }).parse({});

it.each([
  ['a library that has a status of its own', vendor],
  ['stored data that does not fit its schema', stored],
])('answers %s with 500, logs it and tells nothing', async (_case, fail) => {
  const lines: string[] = [];
  const app = build({ stream: { write: (line: string) => void lines.push(line) } });
  app.get('/fails', fail);
  const response = await app.inject('/fails');
  expect(response.statusCode).toBe(500);
  expect(response.json()).toEqual({ error: { code: 'internal_error', message: 'Something went wrong.' } });
  expect(lines.join('')).toContain('unexpected error');
});

it('keeps the status of what Fastify itself refuses', async () => {
  const response = await build().inject({
    method: 'POST',
    url: '/questions',
    payload: '{',
    headers: { 'content-type': 'application/json' },
  });
  expect(response.statusCode).toBe(400);
  expect(response.json()).toMatchObject({ error: { code: 'invalid_request' } });
});

it.each(['/health', '/nothing'])('sends the security headers with %s', async (url) => {
  expect((await build().inject(url)).headers).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'content-security-policy': "frame-ancestors 'none'",
    'referrer-policy': 'no-referrer',
  });
});
