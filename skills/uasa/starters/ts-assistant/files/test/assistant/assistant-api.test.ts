import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app.ts';
import { FolderLibrary, SearchOnlyModel, type LanguageModel } from '../../src/modules/assistant/index.ts';
import { answerResponse } from '../../src/modules/assistant/http/assistant.schemas.ts';
import { AppError } from '../../src/shared/app-error.ts';

const TOKEN = 'token-of-alice-for-this-test';
type Options = { token?: string; model?: LanguageModel; questions?: number };
const ask = (
  payload: object,
  { token = TOKEN, model = new SearchOnlyModel(), questions = 5 }: Options = {},
) =>
  buildApp({
    users: new Map([[TOKEN, 'alice']]),
    library: new FolderLibrary('evals/knowledge'),
    model,
    perDay: { questions, tokens: 1000 },
  }).inject({ method: 'POST', url: '/questions', payload, headers: { authorization: `Bearer ${token}` } });

describe('/questions', () => {
  it('answers with a quote and its source', async () => {
    const response = await ask({ question: 'For how many days are books lent?' });
    expect(answerResponse.parse(response.json())).toMatchObject({
      kind: 'answer',
      quotes: [{ source: 'lending.md: Loan periods' }],
    });
  });

  it('says that it does not know', async () => {
    const response = await ask({ question: 'Quantum chromodynamics?' });
    expect([response.statusCode, response.json()]).toEqual([
      200,
      { kind: 'unknown', because: 'nothing_found' },
    ]);
  });

  it.each([
    ['no question', {}, {}, 400, 'invalid_request'],
    ['an empty question', { question: ' ' }, {}, 422, 'question_invalid'],
    ['a stranger', { question: 'Why?' }, { token: 'wrong' }, 401, 'unauthenticated'],
    ['one question too many', { question: 'Why?' }, { questions: 0 }, 429, 'daily_limit_reached'],
  ])('answers %s with a stable error code', async (_case, payload, options, status, code) => {
    const response = await ask(payload, options);
    expect(response.statusCode).toBe(status);
    expect(response.json()).toMatchObject({ error: { code } });
  });

  it('stays usable when the provider is down, and does not say why', async () => {
    const cause = new Error('key sk-secret is not valid');
    const down: LanguageModel = {
      name: 'down',
      mostTokens: () => 100,
      draft: () =>
        Promise.reject(new AppError('unavailable', 'assistant_unavailable', 'Not available.', { cause })),
    };
    const response = await ask({ question: 'How long are books lent?' }, { model: down });
    expect(response.statusCode).toBe(503);
    expect(response.body).not.toContain('sk-secret');
  });
});
