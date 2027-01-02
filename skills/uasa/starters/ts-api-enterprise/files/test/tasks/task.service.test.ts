import { expect, it } from 'vitest';
import { TaskService } from '../../src/modules/tasks/services/task.service.ts';
import { InMemoryTaskRepository } from '../../src/modules/tasks/index.ts';

// Run this against every repository you add: a database has to keep the same promise.
it('completes a task once, also when two ask at the same moment', async () => {
  const tasks = new InMemoryTaskRepository();
  const service = new TaskService({ tasks, now: () => new Date(), newId: () => 'a' });
  await service.create('x');
  expect(await Promise.allSettled([service.complete('a'), service.complete('a')])).toMatchObject([
    { status: 'fulfilled' },
    { status: 'rejected', reason: { code: 'task_already_completed' } },
  ]);
});
