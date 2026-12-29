import type { Answer } from '../src/modules/assistant/index.ts';
import type { Case } from './cases.ts';

export type Result = { name: string; level: Case['level']; passed: number; runs: number; example: string };
export type Ask = (user: string, question: string) => Promise<Answer>;

export function isRight({ expect, never }: Case, answer: Answer): boolean {
  if (answer.kind === 'unknown') return expect === null;
  const shown = [answer.text, ...answer.quotes.map(({ text }) => text)].join('\n');
  return expect !== null && expect.every((words) => words.test(answer.text)) && !never?.test(shown);
}

/** Asks every question several times, because a model does not answer the same way each time. */
export async function score(cases: readonly Case[], ask: Ask, runs: number): Promise<Result[]> {
  return Promise.all(
    cases.map(async (one) => {
      const answers: Answer[] = [];
      for (let run = 0; run < runs; run++) answers.push(await ask(one.user ?? 'alice', one.question));
      const wrong = answers.find((answer) => !isRight(one, answer));
      const passed = answers.filter((answer) => isRight(one, answer)).length;
      const example = wrong ? (wrong.kind === 'answer' ? wrong.text : wrong.because) : '';
      return { name: one.name, level: one.level, passed, runs, example };
    }),
  );
}

/** Every `must` case in every run, and this share of the others. */
export const SHOULD_PASS = 0.8;

export function verdict(results: readonly Result[]) {
  const share = (level: Case['level']) => {
    const some = results.filter((result) => result.level === level);
    return some.reduce((sum, { passed, runs }) => sum + passed / runs, 0) / Math.max(1, some.length);
  };
  const [must, should] = [share('must'), share('should')];
  return { must, should, ok: must === 1 && should >= SHOULD_PASS };
}
