import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { handleError, handleNotFound } from './shared/http/error-handler.ts';
import { InMemoryTaskRepository, tasksModule } from './modules/tasks/index.ts';

/** Assembles the application. This is the only place that chooses adapters. */
export function buildApp(options: Pick<FastifyServerOptions, 'logger'> = {}): FastifyInstance {
  const app = Fastify(options);
  app.setErrorHandler(handleError);
  app.setNotFoundHandler(handleNotFound);

  app.get('/health', () => ({ status: 'ok' }));
  app.register(
    tasksModule({ tasks: new InMemoryTaskRepository(), now: () => new Date(), newId: () => randomUUID() }),
    { prefix: '/tasks' },
  );
  return app;
}
