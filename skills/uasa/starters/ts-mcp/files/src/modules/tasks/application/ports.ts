import type { Task } from '../domain/task.ts';

/** What the module needs from a store. Adapters are in ../infrastructure. Every search names the owner. */
export interface TaskRepository {
  save(task: Task): Promise<void>;
  findById(owner: string, id: string): Promise<Task | null>;
  /** Oldest first. */
  list(owner: string, limit: number): Promise<Task[]>;
}

export type Clock = () => Date;
export type IdGenerator = () => string;
