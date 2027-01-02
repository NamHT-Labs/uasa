import type { z } from 'zod';

/** A request without the expected shape. This is the caller's fault: a 400. */
export class InvalidRequest extends Error {
  readonly details: { path: string; message: string }[];

  constructor(error: z.ZodError) {
    super('The request is not valid.');
    this.details = error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
  }
}

/** For what a request brought, and nothing else: a ZodError from anywhere else is our fault and stays a 500. */
export function parseInput<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (!result.success) throw new InvalidRequest(result.error);
  return result.data;
}
