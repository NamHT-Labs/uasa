import { z } from 'zod';

/** Every failed request answers with this body. */
export const errorResponse = z.object({
  error: z.object({ code: z.string(), message: z.string(), details: z.unknown().optional() }),
});

export type ErrorResponse = z.infer<typeof errorResponse>;
