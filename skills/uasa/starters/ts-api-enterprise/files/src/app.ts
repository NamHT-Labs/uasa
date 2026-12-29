import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { ROUTES } from './common/constants/routes.constants.ts';
import { handleError, handleNotFound } from './common/errors/error-handler.ts';
import { InMemoryTaskRepository, tasksModule } from './modules/tasks/index.ts';

/** Assembles the application. This is the only place that chooses repositories. */
export function buildApp(options: Pick<FastifyServerOptions, 'logger'> = {}): FastifyInstance {
  const app = Fastify(options);
  app.setErrorHandler(handleError);
  app.setNotFoundHandler(handleNotFound);

  app.get(ROUTES.health, () => ({ status: 'ok' }));
  app.register(
    tasksModule({ tasks: new InMemoryTaskRepository(), now: () => new Date(), newId: () => randomUUID() }),
    { prefix: ROUTES.tasks },
  );
  return app;
}
