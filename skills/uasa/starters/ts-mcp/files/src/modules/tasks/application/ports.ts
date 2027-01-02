import type { Task } from '../domain/task.ts';

/** What the module needs from a store. Adapters are in ../infrastructure. Every search names the owner. */
export interface TaskRepository {
  save(task: Task): Promise<void>;
  /**
   * Replaces a task with what `change` makes of it, in one step, so that two calls at the same moment cannot both
   * change the old one. A database does this in a transaction that locks the row. Null if there is no such task;
   * nothing is written if `change` throws.
   */
  update(owner: string, id: string, change: (task: Task) => Task): Promise<Task | null>;
  /** Oldest first. */
  list(owner: string, limit: number): Promise<Task[]>;
}

export type Clock = () => Date;
export type IdGenerator = () => string;
