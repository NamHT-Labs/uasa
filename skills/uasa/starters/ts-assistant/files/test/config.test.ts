import { expect, it } from 'vitest';
import { readConfig } from '../src/config/config.ts';

const TOKEN = 'a'.repeat(24);

it('has defaults, and answers without a model until one is named', () => {
  const config = readConfig({ ACCESS_TOKENS: `alice=${TOKEN}, bob=${'b'.repeat(24)}` });
  expect(config).toMatchObject({ PORT: 3000, MODEL: 'search-only' });
  expect(config.ACCESS_TOKENS.get(TOKEN)).toBe('alice');
});

it.each([['alice'], ['alice=short'], [`=${TOKEN}`], [`alice=${TOKEN},bob=${TOKEN}`]])(
  'refuses the access tokens %j',
  (text) => expect(() => readConfig({ ACCESS_TOKENS: text })).toThrow(/ACCESS_TOKENS/),
);

it('refuses a limit that no question could keep', () => {
  expect(() => readConfig({ ACCESS_TOKENS: `alice=${TOKEN}`, TOKENS_PER_DAY: '100' })).toThrow(
    /TOKENS_PER_DAY/,
  );
});

it('does not start when nobody is named who may ask', () => {
  expect(() => readConfig({})).toThrow(/ACCESS_TOKENS/);
});
