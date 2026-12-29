import { z } from 'zod';

export const questionBody = z.object({ question: z.string() });

export const answerResponse = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('answer'),
    text: z.string(),
    quotes: z.array(z.object({ source: z.string(), text: z.string() })),
  }),
  z.object({
    kind: z.literal('unknown'),
    because: z.enum(['nothing_found', 'not_in_documents', 'not_supported', 'no_reply']),
  }),
]);

export type AnswerResponse = z.infer<typeof answerResponse>;
