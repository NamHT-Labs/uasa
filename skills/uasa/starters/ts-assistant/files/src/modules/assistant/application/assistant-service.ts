import { checkDraft, type Answer } from '../domain/answer.ts';
import { checkQuestion, checkUsage, type Usage } from '../domain/limits.ts';
import type { Clock, LanguageModel, Library, Recorder, UsageStore } from './ports.ts';

export type AssistantDependencies = {
  library: Library;
  model: LanguageModel;
  usage: UsageStore;
  perDay: Usage;
  now: Clock;
  record?: Recorder;
};

export class AssistantService {
  readonly #uses: AssistantDependencies;

  constructor(dependencies: AssistantDependencies) {
    this.#uses = dependencies;
  }

  async ask(user: string, text: string): Promise<Answer> {
    const { library, model, usage, perDay, now, record } = this.#uses;
    const started = now();
    const day = started.toISOString().slice(0, 10);
    const question = checkQuestion(text);
    checkUsage(await usage.add(user, day, { questions: 1, tokens: 0 }), perDay);

    const passages = await library.search(user, question);
    let answer: Answer = { kind: 'unknown', because: 'nothing_found' };
    let tokens = 0;
    if (passages.length > 0) {
      const reply = await model.draft(question, passages);
      tokens = reply.tokens;
      await usage.add(user, day, { questions: 0, tokens });
      answer = reply.draft ? checkDraft(reply.draft, passages) : { kind: 'unknown', because: 'no_reply' };
    }
    const outcome = answer.kind === 'answer' ? 'answer' : answer.because;
    record?.({ user, model: model.name, outcome, tokens, ms: now().getTime() - started.getTime() });
    return answer;
  }
}
