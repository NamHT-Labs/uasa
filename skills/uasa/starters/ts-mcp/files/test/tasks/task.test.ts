import { describe, expect, it } from 'vitest';
import { completeTask, createTask, MAX_TITLE_LENGTH } from '../../src/modules/tasks/domain/task.ts';

const now = new Date('2026-01-02T03:04:05Z');
const create = (title: string) => createTask({ id: 'a', owner: 'alice', title, now });

describe('a task', () => {
  it('starts open, with a trimmed title', () => {
    expect(create('  Write tests ')).toEqual({
      id: 'a',
      owner: 'alice',
      title: 'Write tests',
      createdAt: now,
      completedAt: null,
    });
  });

  it.each(['', '   ', 'x'.repeat(MAX_TITLE_LENGTH + 1)])('rejects the title %j', (title) => {
    expect(() => create(title)).toThrow(expect.objectContaining({ code: 'task_title_invalid' }));
  });

  it('can be completed once', () => {
    const later = new Date('2026-01-03T00:00:00Z');
    const completed = completeTask(create('x'), later);
    expect(completed.completedAt).toEqual(later);
    expect(() => completeTask(completed, later)).toThrow(
      expect.objectContaining({ code: 'task_already_completed' }),
    );
  });
});
