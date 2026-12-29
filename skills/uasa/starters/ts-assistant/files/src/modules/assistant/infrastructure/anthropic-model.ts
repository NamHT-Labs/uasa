import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { AppError } from '../../../shared/app-error.ts';
import type { LanguageModel, Reply } from '../application/ports.ts';
import type { Draft, Passage } from '../domain/answer.ts';
import { ANSWER_PROMPT } from '../prompts/answer.ts';

const draftSchema = z.object({
  found: z.boolean(),
  answer: z.string(),
  quotes: z.array(z.object({ source: z.string(), text: z.string() })),
});

const MAX_REPLY_TOKENS = 8000;
/** As JSON, so that no text in a passage can pretend to be the end of the passages. */
const toPrompt = (question: string, passages: readonly Passage[]) => JSON.stringify({ passages, question });

export class AnthropicModel implements LanguageModel {
  readonly name: string;
  readonly #model: string;
  readonly #client: Anthropic;

  /** Without a client, the SDK finds the credentials itself: ANTHROPIC_API_KEY or the login of `ant auth login`. */
  constructor(model: string, client = new Anthropic({ timeout: 60_000, maxRetries: 1 })) {
    this.name = `${model}, prompt ${ANSWER_PROMPT.version}`;
    this.#model = model;
    this.#client = client;
  }

  /** One token for two characters is more than most languages need. */
  mostTokens(question: string, passages: readonly Passage[]): number {
    const characters = ANSWER_PROMPT.text.length + toPrompt(question, passages).length;
    return Math.ceil(characters / 2) + MAX_REPLY_TOKENS;
  }

  async draft(question: string, passages: readonly Passage[]): Promise<Reply> {
    try {
      const response = await this.#client.beta.messages.create({
        model: this.#model,
        max_tokens: MAX_REPLY_TOKENS,
        system: ANSWER_PROMPT.text,
        messages: [{ role: 'user', content: toPrompt(question, passages) }],
        output_config: { effort: 'medium', format: betaZodOutputFormat(draftSchema) },
        // If a safety filter declines a harmless question, another model answers in the same call.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      const { usage, stop_reason: reason, content } = response;
      const read =
        usage.input_tokens + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
      const text = content.findLast((block) => block.type === 'text')?.text ?? '';
      // Refused, cut off, or never in the right form: a reply that did not end by itself is not used, but it is counted.
      return { draft: reason === 'end_turn' ? parseDraft(text) : null, tokens: read + usage.output_tokens };
    } catch (error) {
      // Nobody knows what was used before the time was up, so it counts as much as it can have been.
      if (error instanceof Anthropic.APIConnectionTimeoutError) {
        return { draft: null, tokens: this.mostTokens(question, passages) };
      }
      if (error instanceof Anthropic.APIError || error instanceof Anthropic.CredentialsError) {
        throw new AppError('unavailable', 'assistant_unavailable', 'The assistant is not available.', {
          cause: error,
        });
      }
      throw error;
    }
  }
}

function parseDraft(text: string): Draft | null {
  try {
    return draftSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
}
