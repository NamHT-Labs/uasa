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
