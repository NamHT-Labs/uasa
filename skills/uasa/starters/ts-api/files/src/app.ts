import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { handleError, handleNotFound } from './shared/http/error-handler.ts';
import { InMemoryTaskRepository, tasksModule } from './modules/tasks/index.ts';

/** Assembles the application. This is the only place that chooses adapters. */
export function buildApp(options: Pick<FastifyServerOptions, 'logger'> = {}): FastifyInstance {
  const app = Fastify(options);
  app.setErrorHandler(handleError);
  app.setNotFoundHandler(handleNotFound);
  // An answer is data: no browser may guess another type for it, put it in a frame or pass its address on.
  app.addHook('onRequest', (_request, reply, done) => {
    reply.headers({
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'content-security-policy': "frame-ancestors 'none'",
      'referrer-policy': 'no-referrer',
    });
    done();
  });

  app.get('/health', () => ({ status: 'ok' }));
  app.register(
    tasksModule({ tasks: new InMemoryTaskRepository(), now: () => new Date(), newId: () => randomUUID() }),
    { prefix: '/tasks' },
  );
  return app;
}
