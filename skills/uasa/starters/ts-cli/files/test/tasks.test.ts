import { describe, expect, it } from 'vitest';
import { addTask, completeTask, formatTask } from '../src/core/tasks.ts';

const now = new Date('2026-01-02T00:00:00Z');

describe('tasks', () => {
  it('numbers tasks after the highest number, not after the count', () => {
    const [, second] = addTask(addTask([], ' a ', now), 'b', now);
    expect(second).toMatchObject({ id: 2, title: 'b', completedAt: null });
    expect(addTask(second ? [second] : [], 'c', now).at(-1)?.id).toBe(3);
  });

  it('rejects an empty title', () => {
    expect(() => addTask([], '  ', now)).toThrow('needs a title');
  });

  it('completes a task once and leaves the others alone', () => {
    const tasks = addTask(addTask([], 'a', now), 'b', now);
    const completed = completeTask(tasks, 1, now);
    expect(completed.map(formatTask)).toEqual(['[x] 1  a', '[ ] 2  b']);
    expect(() => completeTask(completed, 1, now)).toThrow('already done');
    expect(() => completeTask(tasks, 9, now)).toThrow('no task 9');
  });
});
