import { expect, it } from 'vitest';
import { readConfig } from '../src/config/config.ts';

const complete = {
  PUBLIC_URL: 'https://tasks.test/mcp',
  AUTH_ISSUER: 'https://login.test/',
  AUTH_KEYS_URL: 'https://login.test/keys',
};

it('has defaults, converts numbers and names a wrong variable', () => {
  expect(readConfig(complete).PORT).toBe(3000);
  expect(readConfig({ ...complete, PORT: '8080' }).PORT).toBe(8080);
  expect(() => readConfig({ ...complete, PORT: 'abc' })).toThrow(/PORT/);
});

it('does not start without an issuer of tokens', () => {
  expect(() => readConfig({ PUBLIC_URL: 'https://tasks.test/mcp' })).toThrow(/AUTH_ISSUER/);
});
