import { z } from 'zod';

export const createTaskBody = z.object({ title: z.string() });
export const taskParams = z.object({ id: z.uuid() });

export const taskResponse = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
});

export const taskListResponse = z.object({ items: z.array(taskResponse) });

export type TaskResponse = z.infer<typeof taskResponse>;
export type TaskListResponse = z.infer<typeof taskListResponse>;
