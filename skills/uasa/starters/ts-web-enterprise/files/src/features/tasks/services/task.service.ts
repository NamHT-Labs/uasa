import 'server-only';
import type { TaskDto } from '../dto/task.dto.ts';
import { InMemoryTaskService } from './in-memory-task.service.ts';

export interface TaskService {
  /** Oldest first. */
  list(): Promise<TaskDto[]>;
  create(title: string): Promise<void>;
  /** Does nothing when the task is already completed. */
  complete(id: string): Promise<void>;
}

// Next.js may load this file more than once, for pages and for actions; they have to share one store.
const holder = globalThis as { taskService?: TaskService };

/** The only place that chooses where tasks come from. */
export const taskService: TaskService = (holder.taskService ??= new InMemoryTaskService());
