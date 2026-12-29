import type { TaskDto } from '../dto/task.dto.ts';
import type { Task } from '../types/task.types.ts';

export const toTask = ({ id, title, completed_at }: TaskDto): Task => ({
  id,
  title,
  completed: completed_at !== null,
});
