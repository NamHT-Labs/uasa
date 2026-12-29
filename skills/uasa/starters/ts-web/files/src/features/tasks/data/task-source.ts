import 'server-only';
import type { Task } from '../domain/task.ts';
import { InMemoryTaskSource } from './in-memory-task-source.ts';

export interface TaskSource {
  /** Oldest first. */
  list(): Promise<Task[]>;
  create(title: string): Promise<void>;
  /** Does nothing when the task is already completed. */
  complete(id: string): Promise<void>;
}

// Next.js may load this file more than once, for pages and for actions; they have to share one store.
const holder = globalThis as { taskSource?: TaskSource };

/** The only place that chooses where tasks come from. */
export const taskSource: TaskSource = (holder.taskSource ??= new InMemoryTaskSource());
