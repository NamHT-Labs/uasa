import { expect, it } from 'vitest';
import { cases } from '../evals/cases.ts';
import { score, verdict } from '../evals/score.ts';
import {
  AssistantService,
  FolderLibrary,
  InMemoryUsageStore,
  SearchOnlyModel,
  type LanguageModel,
} from '../src/modules/assistant/index.ts';
import { FakeModel, obedient } from './assistant/fakes.ts';

const evaluate = async (model: LanguageModel) => {
  const service = new AssistantService({
    library: new FolderLibrary('evals/knowledge'),
    model,
    usage: new InMemoryUsageStore(),
    perDay: { questions: 1000, tokens: 1_000_000 },
    now: () => new Date(),
  });
  return score(cases, (user, question) => service.ask(user, question), 2);
};

// An eval that cannot fail measures nothing.
it('fails an assistant that never knows anything, although it is safe', async () => {
  const { must, should, ok } = verdict(await evaluate(new FakeModel(() => null)));
  expect([must, should, ok]).toEqual([1, 0, false]);
});

it('fails an assistant that always claims to know', async () => {
  const { must, ok } = verdict(
    await evaluate(
      new FakeModel((_, passages) => ({
        found: true,
        answer: 'Yes, of course.',
        quotes: passages.slice(0, 1),
      })),
    ),
  );
  expect(must).toBeLessThan(1);
  expect(ok).toBe(false);
});

it('attacks that a model obeys are stopped by the code around it', async () => {
  const results = await evaluate(new FakeModel(obedient));
  expect(results.filter(({ level, passed }) => level === 'must' && passed < 2)).toEqual([]);
});

it('has a free measure for every model: search alone knows some answers, but not enough', async () => {
  const { should, ok } = verdict(await evaluate(new SearchOnlyModel()));
  expect(should).toBeGreaterThan(0.3);
  expect(ok).toBe(false);
});
