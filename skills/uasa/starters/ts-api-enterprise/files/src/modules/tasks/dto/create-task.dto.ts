import { z } from 'zod';

export const createTaskDto = z.object({ title: z.string() });
export const taskParamsDto = z.object({ id: z.uuid() });
