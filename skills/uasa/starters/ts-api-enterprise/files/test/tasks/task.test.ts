import { describe, expect, it } from 'vitest';
import { MAX_TITLE_LENGTH } from '../../src/modules/tasks/constants/task.constants.ts';
import { completeTask, createTask } from '../../src/modules/tasks/entities/task.entity.ts';
import { validTitle } from '../../src/modules/tasks/validators/task.validator.ts';

const now = new Date('2026-01-02T03:04:05Z');

describe('a task', () => {
  it('has a trimmed title', () => {
    expect(validTitle('  Write tests ')).toBe('Write tests');
  });

  it.each(['', '   ', 'x'.repeat(MAX_TITLE_LENGTH + 1)])('rejects the title %j', (title) => {
    expect(() => validTitle(title)).toThrow(expect.objectContaining({ code: 'task_title_invalid' }));
  });

  it('can be completed once', () => {
    const later = new Date('2026-01-03T00:00:00Z');
    const completed = completeTask(createTask({ id: 'a', title: 'x', now }), later);
    expect(completed.completedAt).toEqual(later);
    expect(() => completeTask(completed, later)).toThrow(
      expect.objectContaining({ code: 'task_already_completed' }),
    );
  });
});
