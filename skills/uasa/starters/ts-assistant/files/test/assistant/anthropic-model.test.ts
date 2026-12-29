import Anthropic from '@anthropic-ai/sdk';
import { expect, it } from 'vitest';
import { AnthropicModel } from '../../src/modules/assistant/index.ts';

const passages = [{ source: 'a.md: A', text: 'Books are lent for 28 days.' }];
const draft = { found: true, answer: '28 days', quotes: [{ source: 'a.md: A', text: 'lent for 28 days' }] };

/** The real SDK, with an answer from here instead of the network. */
async function ask(status: number, body: object) {
  const requests: Record<string, unknown>[] = [];
  const client = new Anthropic({
    apiKey: 'test',
    maxRetries: 0,
    fetch: (_url, init) => {
      requests.push(JSON.parse(init?.body as string) as Record<string, unknown>);
      return Promise.resolve(Response.json(body, { status }));
    },
  });
  const reply = await new AnthropicModel('some-model', client).draft('How long?', passages);
  return { reply, request: requests[0] };
}
const message = (stop_reason: string, text: string) => ({
  id: 'msg_1',
  type: 'message',
  role: 'assistant',
  model: 'some-model',
  content: text ? [{ type: 'text', text }] : [],
  stop_reason,
  usage: { input_tokens: 10, cache_read_input_tokens: 5, cache_creation_input_tokens: 0, output_tokens: 20 },
});

it('sends passages and question as data, and asks for a fixed form', async () => {
  const { reply, request } = await ask(200, message('end_turn', JSON.stringify(draft)));
  expect(reply).toEqual({ draft, tokens: 35 });
  expect(request).toMatchObject({
    model: 'some-model',
    messages: [{ role: 'user', content: JSON.stringify({ passages, question: 'How long?' }) }],
    output_config: { format: { type: 'json_schema' } },
  });
  expect(request?.system).not.toContain('Books are lent');
});

it.each([
  ['refused', message('refusal', '')],
  ['never in the right form', message('schema_enforcement_failed', '')],
  ['complete, but it did not end by itself', message('max_tokens', JSON.stringify(draft))],
])('does not use a reply that was %s', async (_, body) => {
  expect((await ask(200, body)).reply).toEqual({ draft: null, tokens: 35 });
});

it.each([
  ['cut off in the middle', message('max_tokens', '{"found": tr')],
  ['no JSON', message('end_turn', 'Hello!')],
  ['of another form', message('end_turn', '{"answer": 1}')],
])('counts a reply that is %s, and does not use it', async (_, body) => {
  expect((await ask(200, body)).reply).toEqual({ draft: null, tokens: 35 });
});

it('counts the most it can have been if the time was up', async () => {
  const client = new Anthropic({
    apiKey: 'test',
    maxRetries: 0,
    timeout: 20,
    fetch: (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      }),
  });
  const model = new AnthropicModel('some-model', client);
  const reply = await model.draft('How long?', passages);
  expect(reply).toEqual({ draft: null, tokens: model.mostTokens('How long?', passages) });
  expect(reply.tokens).toBeGreaterThan(8000);
});

it.each([401, 429, 500, 529])('says that the assistant is not available after status %i', async (status) => {
  const failure = ask(status, { type: 'error', error: { type: 'x', message: 'internal detail' } });
  await expect(failure).rejects.toMatchObject({
    code: 'assistant_unavailable',
    message: 'The assistant is not available.',
  });
});
