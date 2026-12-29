import type { FastifyPluginCallback } from 'fastify';
import { createTaskDto, taskParamsDto } from '../dto/create-task.dto.ts';
import { toTaskResponse } from '../mappers/task.mapper.ts';
import type { TaskService } from '../services/task.service.ts';

export function taskController(service: TaskService): FastifyPluginCallback {
  return (app, _options, done) => {
    app.get('/', async () => ({ items: (await service.list()).map(toTaskResponse) }));

    app.post('/', async (request, reply) => {
      const { title } = createTaskDto.parse(request.body);
      return reply.status(201).send(toTaskResponse(await service.create(title)));
    });

    app.post('/:id/complete', async (request) => {
      const { id } = taskParamsDto.parse(request.params);
      return toTaskResponse(await service.complete(id));
    });

    done();
  };
}
