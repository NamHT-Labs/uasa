import type { TaskResponseDto } from '../dto/task-response.dto.ts';
import type { Task } from '../entities/task.entity.ts';

export const toTaskResponse = (task: Task): TaskResponseDto => ({
  id: task.id,
  title: task.title,
  createdAt: task.createdAt.toISOString(),
  completedAt: task.completedAt?.toISOString() ?? null,
});
