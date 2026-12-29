import type { FastifyPluginCallback } from 'fastify';
import { TaskService, type TaskServiceDependencies } from '../application/task-service.ts';
import type { Task } from '../domain/task.ts';
import { createTaskBody, taskParams, type TaskResponse } from './task.schemas.ts';

const toResponse = (task: Task): TaskResponse => ({
  id: task.id,
  title: task.title,
  createdAt: task.createdAt.toISOString(),
  completedAt: task.completedAt?.toISOString() ?? null,
});

export function tasksModule(dependencies: TaskServiceDependencies): FastifyPluginCallback {
  const service = new TaskService(dependencies);

  return (app, _options, done) => {
    app.get('/', async () => ({ items: (await service.list()).map(toResponse) }));

    app.post('/', async (request, reply) => {
      const { title } = createTaskBody.parse(request.body);
      return reply.status(201).send(toResponse(await service.create(title)));
    });

    app.post('/:id/complete', async (request) => {
      const { id } = taskParams.parse(request.params);
      return toResponse(await service.complete(id));
    });

    done();
  };
}
