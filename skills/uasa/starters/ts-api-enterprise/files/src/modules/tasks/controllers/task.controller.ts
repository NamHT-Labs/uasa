import type { FastifyPluginCallback } from 'fastify';
import { parseInput } from '../../../common/errors/parse-input.ts';
import { createTaskDto, taskParamsDto } from '../dto/create-task.dto.ts';
import { toTaskResponse } from '../mappers/task.mapper.ts';
import type { TaskService } from '../services/task.service.ts';

export function taskController(service: TaskService): FastifyPluginCallback {
  return (app, _options, done) => {
    // Nobody is asked who they are. With a login, check here what this person may do, before the service is called.
    app.get('/', async () => ({ items: (await service.list()).map(toTaskResponse) }));

    app.post('/', async (request, reply) => {
      const { title } = parseInput(createTaskDto, request.body);
      return reply.status(201).send(toTaskResponse(await service.create(title)));
    });

    app.post('/:id/complete', async (request) => {
      const { id } = parseInput(taskParamsDto, request.params);
      return toTaskResponse(await service.complete(id));
    });

    done();
  };
}
