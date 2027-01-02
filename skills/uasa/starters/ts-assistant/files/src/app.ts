import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import {
  assistantModule,
  InMemoryUsageStore,
  type LanguageModel,
  type Library,
} from './modules/assistant/index.ts';
import { handleError, handleNotFound } from './shared/http/error-handler.ts';
import { byToken } from './shared/http/identify.ts';

export type AppOptions = {
  logger?: FastifyServerOptions['logger'];
  users: ReadonlyMap<string, string>;
  library: Library;
  model: LanguageModel;
  perDay: { questions: number; tokens: number };
};

/** Assembles the application. This is the only place that chooses adapters. */
export function buildApp({ logger = false, users, library, model, perDay }: AppOptions): FastifyInstance {
  const app = Fastify({ logger });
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
    assistantModule({
      identify: byToken(users),
      library,
      model,
      perDay,
      usage: new InMemoryUsageStore(),
      now: () => new Date(),
      record: (question) => app.log.info(question, 'question answered'),
    }),
    { prefix: '/questions' },
  );
  return app;
}
