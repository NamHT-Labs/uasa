import type { FastifyPluginCallback } from 'fastify';
import type { Identify } from '../../../shared/http/identify.ts';
import { parseInput } from '../../../shared/http/parse-input.ts';
import { AssistantService, type AssistantDependencies } from '../application/assistant-service.ts';
import { questionBody, type AnswerResponse } from './assistant.schemas.ts';

export type AssistantModuleOptions = AssistantDependencies & { identify: Identify };

export function assistantModule({
  identify,
  ...dependencies
}: AssistantModuleOptions): FastifyPluginCallback {
  const service = new AssistantService(dependencies);

  return (app, _options, done) => {
    app.post('/', { bodyLimit: 10_000 }, async (request): Promise<AnswerResponse> => {
      const user = identify(request);
      const { question } = parseInput(questionBody, request.body);
      const answer = await service.ask(user, question);
      return answer.kind === 'answer' ? { ...answer, quotes: [...answer.quotes] } : answer;
    });

    done();
  };
}
