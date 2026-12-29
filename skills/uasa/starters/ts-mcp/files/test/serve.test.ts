import { request } from 'node:http';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { serve } from '../src/serve.ts';
import { testApp } from './support/client.ts';

let running: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => {
  running = await serve(testApp(), { host: '127.0.0.1', port: 0, publicUrl: 'https://tasks.test/mcp' });
});
afterAll(() => running.server.close());

const status = (headers: Record<string, string>) =>
  new Promise<number | undefined>((resolve, reject) => {
    request({ port: running.port, host: '127.0.0.1', path: '/health', headers }, (response) => {
      response.resume();
      resolve(response.statusCode);
    })
      .on('error', reject)
      .end();
  });

it('answers under its own name and under no other', async () => {
  expect(await status({})).toBe(200);
  expect(await status({ host: 'tasks.test' })).toBe(200);
  expect(await status({ host: 'evil.test' })).toBe(403);
  expect(await status({ origin: 'https://evil.test' })).toBe(403);
});
