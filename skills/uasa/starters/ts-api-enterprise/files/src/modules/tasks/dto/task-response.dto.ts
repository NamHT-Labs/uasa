import { z } from 'zod';

export const taskResponseDto = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
});

export type TaskResponseDto = z.infer<typeof taskResponseDto>;
