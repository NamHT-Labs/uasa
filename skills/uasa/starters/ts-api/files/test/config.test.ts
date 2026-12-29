import { expect, it } from 'vitest';
import { readConfig } from '../src/config/config.ts';

it('has defaults, converts numbers and names a wrong variable', () => {
  expect(readConfig({}).PORT).toBe(3000);
  expect(readConfig({ PORT: '8080' }).PORT).toBe(8080);
  expect(() => readConfig({ PORT: 'abc' })).toThrow(/PORT/);
});
