import { request } from 'node:http';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { serve } from '../src/serve.ts';
import { testApp } from './support/client.ts';

let running: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  running = await serve(testApp(), { host: '127.0.0.1', port: 0, publicUrl: 'https://tasks.test/mcp' });
});
afterAll(() => running.server.close());

const status = (headers: Record<string, string>, path = '/mcp') =>
  new Promise<number | undefined>((resolve, reject) => {
    request({ port: running.port, host: '127.0.0.1', path, headers }, (response) => {
      response.resume();
      resolve(response.statusCode);
    })
      .on('error', reject)
      .end();
  });

it('answers under its own name and under no other', async () => {
  expect(await status({})).toBe(401); // let through, and then asked for a token
  expect(await status({ host: 'tasks.test' })).toBe(401);
  expect(await status({ host: 'evil.test' })).toBe(403);
  expect(await status({ origin: 'https://evil.test' })).toBe(403);
});

it('answers the health probe of a platform, which calls by the address of a machine', async () => {
  expect(await status({ host: '10.0.0.7:3000' }, '/health')).toBe(200);
  // The name in such a request chooses nothing: it is still the health check that answers.
  expect(await status({ host: 'evil.test/mcp?' }, '/health')).toBe(200);
});
