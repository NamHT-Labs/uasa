import { expect, it } from 'vitest';
import { MAX_TITLE_LENGTH } from '@/features/tasks/constants/task.constants.ts';
import { toTask } from '@/features/tasks/mappers/task.mapper.ts';
import { parseTitle } from '@/features/tasks/validators/task.validator.ts';

it('trims a title', () => {
  expect(parseTitle('  Write tests ')).toEqual({ ok: true, title: 'Write tests' });
});

it.each([[''], ['  '], [null], ['x'.repeat(MAX_TITLE_LENGTH + 1)]])('rejects %j', (input) => {
  expect(parseTitle(input).ok).toBe(false);
});

it('turns what the source sends into what the screen shows', () => {
  expect(toTask({ id: '1', title: 'x', completed_at: null })).toEqual({
    id: '1',
    title: 'x',
    completed: false,
  });
  expect(toTask({ id: '1', title: 'x', completed_at: '2026-01-02T00:00:00Z' }).completed).toBe(true);
});
