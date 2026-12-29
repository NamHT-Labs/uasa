import 'server-only';
import type { Task } from '../domain/task.ts';
import { ApiTaskSource } from './api-task-source.ts';

export interface TaskSource {
  /** Oldest first. */
  list(): Promise<Task[]>;
  create(title: string): Promise<void>;
  /** Does nothing when the task is already completed. */
  complete(id: string): Promise<void>;
}

/** The only place that chooses where tasks come from. */
export const taskSource: TaskSource = new ApiTaskSource(process.env.API_URL ?? 'http://127.0.0.1:4000');
