import { expect, it } from 'vitest';
import { MAX_TITLE_LENGTH, parseTitle } from '@/features/tasks/domain/task.ts';

it('trims a title', () => {
  expect(parseTitle('  Write tests ')).toEqual({ ok: true, title: 'Write tests' });
});

it.each([[''], ['  '], [null], ['x'.repeat(MAX_TITLE_LENGTH + 1)]])('rejects %j', (input) => {
  expect(parseTitle(input).ok).toBe(false);
});
