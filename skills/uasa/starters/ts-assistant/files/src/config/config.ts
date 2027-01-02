import { z } from 'zod';

const accessTokens = z.string().transform((text, context) => {
  const users = new Map<string, string>();
  for (const pair of text.split(',').filter((part) => part.trim() !== '')) {
    // Only the first "=" separates: a token in base64 ends with some.
    const at = pair.indexOf('=');
    const name = pair.slice(0, at).trim();
    const token = at < 0 ? '' : pair.slice(at + 1).trim();
    if (!/^[\w.@-]+$/.test(name) || token.length < 24 || users.has(token)) {
      context.addIssue({
        code: 'custom',
        message: 'write name=token, each token with 24 characters or more',
      });
      return z.NEVER;
    }
    users.set(token, name);
  }
  return users;
});

const configSchema = z.object({
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(0).max(65_535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  ACCESS_TOKENS: accessTokens,
  MODEL: z.string().min(1).default('search-only'),
  QUESTIONS_PER_DAY: z.coerce.number().int().min(1).default(50),
  /** One question reserves up to 25,000 before it is asked, and gives back what it did not use. */
  TOKENS_PER_DAY: z.coerce.number().int().min(25_000).default(300_000),
});

export type Config = z.infer<typeof configSchema>;

/** Stops the start with a readable message instead of failing later on a missing value. */
export function readConfig(environment: Record<string, string | undefined>): Config {
  const result = configSchema.safeParse(environment);
  if (!result.success) throw new Error(`Invalid configuration:\n${z.prettifyError(result.error)}`);
  return result.data;
}
