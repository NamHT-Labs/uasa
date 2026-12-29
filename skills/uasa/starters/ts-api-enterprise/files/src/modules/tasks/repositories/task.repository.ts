import type { Task } from '../entities/task.entity.ts';

/** What the module needs from a store. */
export interface TaskRepository {
  save(task: Task): Promise<void>;
  findById(id: string): Promise<Task | null>;
  /** Oldest first. */
  list(): Promise<Task[]>;
}
