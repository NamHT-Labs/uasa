import type { FastifyPluginCallback } from 'fastify';
import { parseInput } from '../../../shared/http/parse-input.ts';
import { TaskService, type TaskServiceDependencies } from '../application/task-service.ts';
import type { Task } from '../domain/task.ts';
import { createTaskBody, taskParams, type TaskListResponse, type TaskResponse } from './task.schemas.ts';

const toResponse = (task: Task): TaskResponse => ({
  id: task.id,
  title: task.title,
  createdAt: task.createdAt.toISOString(),
  completedAt: task.completedAt?.toISOString() ?? null,
});

export function tasksModule(dependencies: TaskServiceDependencies): FastifyPluginCallback {
  const service = new TaskService(dependencies);

  return (app, _options, done) => {
    // Nobody is asked who they are. With a login, check here what this person may do, before the service is called.
    app.get('/', async (): Promise<TaskListResponse> => ({ items: (await service.list()).map(toResponse) }));

    app.post('/', async (request, reply) => {
      const { title } = parseInput(createTaskBody, request.body);
      return reply.status(201).send(toResponse(await service.create(title)));
    });

    app.post('/:id/complete', async (request) => {
      const { id } = parseInput(taskParams, request.params);
      return toResponse(await service.complete(id));
    });

    done();
  };
}
