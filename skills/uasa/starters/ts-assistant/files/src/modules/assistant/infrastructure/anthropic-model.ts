import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { AppError } from '../../../shared/app-error.ts';
import type { LanguageModel, Reply } from '../application/ports.ts';
import type { Passage } from '../domain/answer.ts';
import { ANSWER_PROMPT } from '../prompts/answer.ts';

const draftSchema = z.object({
  found: z.boolean(),
  answer: z.string(),
  quotes: z.array(z.object({ source: z.string(), text: z.string() })),
});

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

  async draft(question: string, passages: readonly Passage[]): Promise<Reply> {
    try {
      const response = await this.#client.beta.messages.parse({
        model: this.#model,
        max_tokens: 8000,
        system: ANSWER_PROMPT.text,
        // As JSON, so that no text in a passage can pretend to be the end of the passages.
        messages: [{ role: 'user', content: JSON.stringify({ passages, question }) }],
        output_config: { effort: 'medium', format: betaZodOutputFormat(draftSchema) },
        // If a safety filter declines a harmless question, another model answers in the same call.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      const { usage, stop_reason: reason, parsed_output: draft } = response;
      const read =
        usage.input_tokens + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
      // Refused, cut off, or never in the right form: a reply that did not end by itself is not used.
      return { draft: reason === 'end_turn' ? draft : null, tokens: read + usage.output_tokens };
    } catch (error) {
      if (error instanceof Anthropic.APIError || error instanceof Anthropic.CredentialsError) {
        throw new AppError('unavailable', 'assistant_unavailable', 'The assistant is not available.', {
          cause: error,
        });
      }
      if (error instanceof Anthropic.AnthropicError) return { draft: null, tokens: 0 }; // the JSON was cut off
      throw error;
    }
  }
}
